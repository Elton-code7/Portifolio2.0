// Servidor opcional Node 22+: protege admin e valida credenciais só no servidor.
// Configuração: copie .env.example para .env. Nunca publique .env.
import http from 'node:http';
import {networkInterfaces} from 'node:os';
import vm from 'node:vm';
import {readFile,realpath,writeFile,rename,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,timingSafeEqual,randomBytes} from 'node:crypto';
import {resource,sources} from './scripts/resources.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
const patcher=vm.runInNewContext((await resource('admin-patch.js'))+';ContentPatch');
let writing=false;
const home='Portfólio ES.html';
const user=process.env.ADMIN_USER,p1=process.env.ADMIN_PASSWORD_1,p2=process.env.ADMIN_PASSWORD_2;
if(!user||!p1||!p2||p1===p2||p1.length<12||p2.length<12)throw Error('Configure ADMIN_USER e duas senhas diferentes com pelo menos 12 caracteres.');
let origin=new URL(process.env.PUBLIC_ORIGIN||'http://localhost:3000').origin;
const secure=origin.startsWith('https:');
if(!secure&&!['localhost','127.0.0.1'].includes(new URL(origin).hostname))throw Error('Use HTTPS em produção.');
// Em desenvolvimento, aceita o IP real deste computador na rede local.
// Mantém a verificação de Origin/Host e não confia em hosts arbitrários.
const localDev=!secure&&['localhost','127.0.0.1'].includes(new URL(origin).hostname);
function permittedOrigin(req){
 if(req.headers.origin===origin)return true;
 if(!localDev)return false;
 try{const u=new URL(req.headers.origin);const ips=Object.values(networkInterfaces()).flat().filter(Boolean).map(i=>i.address);
 return u.protocol==='http:'&&ips.includes(u.hostname)&&u.port===(new URL(origin).port||'80')&&req.headers.host===u.host;
 }catch{return false}
}
const sessions=new Map(),attempts=new Map();
const hash=s=>createHash('sha256').update(String(s||'')).digest();
const same=(a,b)=>timingSafeEqual(hash(a),hash(b));
const token=req=>/\bes_session=([a-f0-9]{64})\b/.exec(req.headers.cookie||'')?.[1];
const authorized=req=>(sessions.get(token(req))||0)>Date.now();
const cookie=(v,age)=>`es_session=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure?'; Secure':''}`;
const publicFiles=new Set([home,'main.js','projeto.html','projeto.js','portfolio.css','conteudo.js','login.html','login.js','admin-ui.css','preferences.js','i18n.js','i18n-en.js','admin-effects.js']);
const privateFiles=new Set(['image-converter.mjs','magick.mjs','magick.wasm','admin.html','admin.js','admin-draft.js','admin-patch.js']);
const mime={'.mjs':'text/javascript','.wasm':'application/wasm','.pdf':'application/pdf','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif'};
setInterval(()=>{const now=Date.now();for(const [k,v] of sessions)if(v<now)sessions.delete(k);for(const [k,v] of attempts)if(v.until<now)attempts.delete(k)},60000).unref();
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 try{
 const path=decodeURIComponent(new URL(req.url,origin).pathname).slice(1)||home;
 if(path.startsWith('api/')){
 if(path==='api/session'&&req.method==='GET')return send(authorized(req)?200:401,{authenticated:authorized(req)});
 if(req.method!=='POST'||!permittedOrigin(req))return send(403,{error:'Origem não permitida.'});
 // Escrita local autenticada. Não recebe caminhos de código arbitrários.
 if(path==='api/content'){
 if(!authorized(req))return send(401,{error:'Sua sessão expirou. Entre novamente.'});
 if(writing)return send(409,{error:'Outro salvamento está em andamento. Tente novamente.'});
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>24*1024*1024)return send(413,{error:'Envie menos imagens por vez (limite de 24 MB).'});}
 const data=JSON.parse(body),allowed=['about','education','tools','projects','languages','certificates','codes'];
 if(!Array.isArray(data.sections)||!data.sections.length||data.sections.some(k=>!allowed.includes(k)))return send(400,{error:'Seção inválida.'});
 writing=true;
 try{
 const target=resolve(root,sources['conteudo.js']),source=await readFile(target,'utf8');
 const merged=patcher.patch(source,data.before,data.after,data.sections);
 const selected=JSON.stringify(data.sections.map(k=>data.after[k]));
 const assets=data.assets||[];if(!Array.isArray(assets)||assets.length>50)throw Error('Lista de imagens inválida.');
 // Valida todos os destinos antes de escrever. Uploads usam nomes únicos gerados pelo painel.
 for(const asset of assets){
 const certificateAsset=data.sections.includes('certificates')&&/^assets\/certificates\/[a-z0-9-]+\.(png|jpg|webp|avif|gif|pdf)$/.test(asset.path);
 if(certificateAsset&&asset.path.endsWith('.pdf')&&(typeof asset.content!=='string'||!asset.content.startsWith('JVBERi0')))throw Error('PDF inválido.');
 const codeAsset=data.sections.includes('codes')&&/^assets\/codes\/[a-z0-9-]+\.(png|jpg|webp|avif|gif)$/.test(asset.path);
 if((!codeAsset&&!certificateAsset&&!/^assets\/(projects|tools|education)\/[a-z0-9-]+\.(png|jpg|webp|avif|gif|svg)$/.test(asset.path))||!selected.includes(JSON.stringify(asset.path))||typeof asset.content!=='string')throw Error('Imagem inválida.');
 const folder=resolve(root,'assets',asset.path.split('/')[1]);await mkdir(folder,{recursive:true});const dir=await realpath(folder);if(!dir.startsWith(root))throw Error('Pasta inválida.');
 }
 await mkdir(resolve(root,'.backups/saves'),{recursive:true});
 await writeFile(resolve(root,'.backups/saves',Date.now()+'-'+randomBytes(4).toString('hex')+'.js'),source);
 for(const asset of assets){const dest=resolve(root,asset.path),bytes=Buffer.from(asset.content,'base64');try{await writeFile(dest,bytes,{flag:'wx'})}catch(e){if(e.code!=='EEXIST'||!(await readFile(dest)).equals(bytes))throw Error('A imagem já existe com conteúdo diferente. Escolha o arquivo novamente.');}}
 const temp=target+'.'+randomBytes(8).toString('hex')+'.tmp';await writeFile(temp,merged);await rename(temp,target);
 return send(200,{ok:true});
 }catch(e){return send(409,{error:e.message})}finally{writing=false}
 }
 if(path==='api/logout'){sessions.delete(token(req));res.setHeader('Set-Cookie',cookie('',0));return send(200,{ok:true})}
 if(path!=='api/login')return send(404,{error:'Não encontrado'});
 const ip=req.socket.remoteAddress;let rate=attempts.get(ip);if(!rate||rate.until<Date.now()){rate={count:0,until:Date.now()+15*60000};attempts.set(ip,rate)}
 if(++rate.count>10)return send(429,{error:'Muitas tentativas. Aguarde 15 minutos.'});
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>4096)return send(413,{error:'Requisição muito grande'})}
 const data=JSON.parse(body);const valid=[same(data.user,user),same(data.password1,p1),same(data.password2,p2)].every(Boolean);
 if(!valid)return send(401,{error:'Usuário ou senhas incorretos.'});
 sessions.delete(token(req));const id=randomBytes(32).toString('hex');sessions.set(id,Date.now()+3600000);res.setHeader('Set-Cookie',cookie(id,3600));return send(200,{ok:true});
 }
 if(!['GET','HEAD'].includes(req.method))return send(405,{error:'Método inválido'});
 if(privateFiles.has(path)&&!authorized(req)){res.writeHead(302,{Location:'/login.html','Cache-Control':'no-store'});return res.end()}
 const vendor=/^assets\/vendor\/pdfjs\/(build|wasm|cmaps|standard_fonts)\/[a-zA-Z0-9_.-]+$/.test(path);
 const asset=vendor||path.startsWith('assets/')&&Boolean(mime[extname(path)])&&!['.html','.js'].includes(extname(path));
 if(!publicFiles.has(path)&&!privateFiles.has(path)&&!asset)return send(404,{error:'Não encontrado'});
 const file=await realpath(resolve(root,asset?path:sources[path]));if(!file.startsWith(root.endsWith(sep)?root:root+sep))return send(403,{error:'Não permitido'});
 if(asset&&/^assets\/certificates\/[a-z0-9-]+\.pdf$/.test(path))res.setHeader('X-Frame-Options','SAMEORIGIN');
 const bytes=asset?await readFile(file):await resource(path);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{send(400,{error:'Não foi possível processar a solicitação.'})}
});
const port=Number(process.env.PORT??3000);
server.listen(port,process.env.HOST||'127.0.0.1',()=>{
 if(port===0 && localDev)origin='http://127.0.0.1:'+server.address().port;
 console.log('Portfólio: '+origin);
});



