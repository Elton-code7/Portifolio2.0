import {digest,equal,verifyOTP} from './auth.mjs';
import {ContentPatch} from './patch.mjs';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const cookie=(id,age)=>`__Host-es_session=${id}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
const sessionId=r=>/\b__Host-es_session=([a-f0-9]{64})\b/.exec(r.headers.get('Cookie')||'')?.[1]||'';
const random=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function body(request,limit){const reader=request.body?.getReader();if(!reader)throw Error('Corpo ausente');let size=0,chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('Solicitação muito grande')}chunks.push(value)}const all=new Uint8Array(size);let at=0;for(const c of chunks){all.set(c,at);at+=c.length}return JSON.parse(new TextDecoder().decode(all));}
export default {async fetch(request,env){
 const response=await env.ADMIN_STATE.get(env.ADMIN_STATE.idFromName('admin')).fetch(request);
 const headers=new Headers(response.headers);headers.set('X-Content-Type-Options','nosniff');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','same-origin');headers.set('Strict-Transport-Security','max-age=31536000');headers.set('Cache-Control','no-store');if(!headers.has('Content-Security-Policy'))headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'");
 return new Response(response.body,{status:response.status,headers});
}};
// Um Durable Object serializa logins/salvamentos e persiste sessões/limites/replay TOTP.
export class AdminState{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.queue=Promise.resolve();}
 fetch(request){const work=this.queue.then(()=>this.handle(request));this.queue=work.catch(()=>{});return work.catch(()=>json({error:'Falha ao processar a solicitação.'},500));}
 async gh(path,method='GET',data){
 if(this.env.GITHUB_REPO!=='Elton-code7/Portifolio2.0')throw Error('Repositório administrativo inválido.');
 const r=await fetch(`https://api.github.com/repos/${this.env.GITHUB_REPO}/${path}`,{method,headers:{Authorization:`Bearer ${this.env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json','User-Agent':'Portfolio-ES-Admin','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},...(data?{body:JSON.stringify(data)}:{})});if(!r.ok)throw Error(`GitHub retornou ${r.status}. Confira permissão, branch ou conflito.`);return r.json();}
 async source(ref){const f=await this.gh('contents/src/data/conteudo.js?ref='+encodeURIComponent(ref));return new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0)));}
 async session(request){const id=sessionId(request);if(!id)return false;const key='session:'+await digest(id),record=await this.ctx.storage.get(key);if(!record)return false;const fingerprint=await digest(this.env.ADMIN_PASSWORD_1+this.env.ADMIN_PASSWORD_2+this.env.TOTP_SECRET);if(record.expires<Date.now()||record.fingerprint!==fingerprint){await this.ctx.storage.delete(key);return false}return true;}
 async alarm(){const entries=await this.ctx.storage.list();for(const [key,value] of entries)if(value?.expires&&value.expires<Date.now())await this.ctx.storage.delete(key);if((await this.ctx.storage.list()).size)await this.ctx.storage.setAlarm(Date.now()+3600000);}
 async handle(request){
 const env=this.env,url=new URL(request.url),path=url.pathname;
 if(url.protocol!=='https:')return json({error:'Use HTTPS.'},403);
 if(!env.ADMIN_USER||env.ADMIN_PASSWORD_1?.length<12||env.ADMIN_PASSWORD_2?.length<12||!env.ADMIN_PASSWORD_1||!env.ADMIN_PASSWORD_2||env.ADMIN_PASSWORD_1===env.ADMIN_PASSWORD_2||!env.TOTP_SECRET||!/^[A-Z2-7]{32,}$/i.test(env.TOTP_SECRET)||!env.GITHUB_TOKEN)return json({error:'Painel ainda não configurado. Defina os secrets na Cloudflare.'},503);
 if(!['GET','HEAD','POST'].includes(request.method))return json({error:'Método inválido'},405);
 if(request.method==='POST'&&request.headers.get('Origin')!==url.origin)return json({error:'Origem não permitida.'},403);
 if(path==='/api/login'&&request.method==='POST'){
 const key='attempt:'+await digest(request.headers.get('CF-Connecting-IP')||'unknown'),now=Date.now();
 let attempts=await this.ctx.storage.get(key);if(!attempts||attempts.expires<now)attempts={count:0,expires:now+900000};
 if(attempts.count>=8)return json({error:'Muitas tentativas. Aguarde 15 minutos.'},429);
 attempts.count++;await this.ctx.storage.put(key,attempts);await this.ctx.storage.setAlarm(now+3600000);
 const input=await body(request,4096),matches=await Promise.all([equal(input.user||'',env.ADMIN_USER),equal(input.password1||'',env.ADMIN_PASSWORD_1),equal(input.password2||'',env.ADMIN_PASSWORD_2)]);
 const replayKey='otp:'+await digest(env.TOTP_SECRET),last=await this.ctx.storage.get(replayKey)??-1;
 const step=await verifyOTP(env.TOTP_SECRET,input.otp,last);
 if(!matches.every(Boolean)||step<0)return json({error:'Credenciais ou código inválidos. Use um código novo.'},401);
 await this.ctx.storage.put(replayKey,step);const old=sessionId(request);if(old)await this.ctx.storage.delete('session:'+await digest(old));
 const id=random();await this.ctx.storage.put('session:'+await digest(id),{expires:now+3600000,fingerprint:await digest(env.ADMIN_PASSWORD_1+env.ADMIN_PASSWORD_2+env.TOTP_SECRET)});await this.ctx.storage.delete(key);
 const response=json({ok:true});response.headers.set('Set-Cookie',cookie(id,3600));return response;
 }
 const authenticated=await this.session(request);
 if(path==='/api/session')return json({authenticated},authenticated?200:401);
 if(path==='/api/logout'&&request.method==='POST'){await this.ctx.storage.delete('session:'+await digest(sessionId(request)));const r=json({ok:true});r.headers.set('Set-Cookie',cookie('',0));return r;}
 const publicPaths=['/login.html','/login.js','/admin-ui.css','/preferences.js','/i18n.js','/i18n-en.js','/admin-effects.js','/assets/favicon.svg'];
 if(path==='/')return Response.redirect(url.origin+(authenticated?'/admin.html':'/login.html'),302);
 if(!authenticated&&!publicPaths.includes(path))return path.startsWith('/api/')?json({error:'Entre novamente.'},401):Response.redirect(url.origin+'/login.html',302);
 if(path==='/conteudo.js'&&request.method==='GET')return new Response(await this.source(env.GITHUB_BRANCH),{headers:{'Content-Type':'text/javascript; charset=utf-8'}});
 if(path==='/api/content'&&request.method==='POST'){
 const data=await body(request,24*1024*1024);if(!Array.isArray(data.sections)||!data.sections.length||data.sections.some(k=>!['about','education','tools','projects','languages','certificates','codes'].includes(k)))return json({error:'Seção inválida'},400);
 try{
 const ref=await this.gh('git/ref/heads/'+env.GITHUB_BRANCH),head=await this.gh('git/commits/'+ref.object.sha);
 const merged=ContentPatch.patch(await this.source(ref.object.sha),data.before,data.after,data.sections);
 const assets=data.assets||[];if(!Array.isArray(assets)||assets.length>30)throw Error('Muitas imagens.');
 const selected=JSON.stringify(data.sections.map(k=>data.after[k])),tree=[];
 for(const asset of assets){
 const certificateAsset=data.sections.includes('certificates')&&/^assets\/certificates\/[a-z0-9-]+\.(png|jpg|webp|avif|gif|pdf)$/.test(asset.path);
 if(certificateAsset&&asset.path.endsWith('.pdf')&&(typeof asset.content!=='string'||!asset.content.startsWith('JVBERi0')))throw Error('PDF inválido.');
 const codeAsset=data.sections.includes('codes')&&/^assets\/codes\/[a-z0-9-]+\.(png|jpg|webp|avif|gif)$/.test(asset.path);
 if((!codeAsset&&!certificateAsset&&!/^assets\/(projects|tools|education)\/[a-z0-9-]+\.(png|jpg|webp|avif|gif|svg)$/.test(asset.path))||!selected.includes(JSON.stringify(asset.path))||typeof asset.content!=='string'||asset.content.length>21*1024*1024)throw Error('Imagem inválida.');
 const blob=await this.gh('git/blobs','POST',{content:asset.content,encoding:'base64'});
 for(const prefix of ['', 'docs/'])tree.push({path:prefix+asset.path,mode:'100644',type:'blob',sha:blob.sha});
 }
 for(const path of ['src/data/conteudo.js','docs/conteudo.js'])tree.push({path,mode:'100644',type:'blob',content:merged});
 const next=await this.gh('git/trees','POST',{base_tree:head.tree.sha,tree});const commit=await this.gh('git/commits','POST',{message:'Admin: salva '+data.sections.join(', '),tree:next.sha,parents:[ref.object.sha]});
 await this.gh('git/refs/heads/'+env.GITHUB_BRANCH,'PATCH',{sha:commit.sha,force:false});return json({ok:true,commit:commit.sha});
 }catch(e){return json({error:e.message},409)}
 }
 if(path.startsWith('/api/'))return json({error:'Não encontrado'},404);
 if(!['GET','HEAD'].includes(request.method))return json({error:'Método inválido'},405);
 if(path.startsWith('/assets/')&&authenticated){
 if(!/^\/assets\/[a-zA-Z0-9/_(). -]+\.(png|jpg|webp|avif|gif|svg)$/i.test(path)||path.includes('..'))return new Response('Não encontrado',{status:404});
 const asset=await this.gh('contents'+path+'?ref='+env.GITHUB_BRANCH);const bytes=Uint8Array.from(atob(asset.content.replace(/\s/g,'')),c=>c.charCodeAt(0));const ext=path.split('.').pop();return new Response(bytes,{headers:{'Content-Type':ext==='svg'?'image/svg+xml':ext==='jpg'?'image/jpeg':'image/'+ext,'Content-Security-Policy':"sandbox; default-src 'none'"}});
 }
 const allowed=[...publicPaths,'/image-converter.mjs','/magick.wasm','/magick.mjs','/admin.html','/admin.js','/admin-draft.js','/admin-patch.js'];if(!allowed.includes(path))return new Response('Não encontrado',{status:404});
 if(path==='/image-converter.mjs'){
 const asset=await env.ASSETS.fetch(request),headers=new Headers(asset.headers);
 headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'");
 return new Response(asset.body,{status:asset.status,headers});
 }
 return env.ASSETS.fetch(request);
 }
}



