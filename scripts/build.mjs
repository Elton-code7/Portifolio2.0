import {readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resource} from './resources.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const home='Portfólio ES.html',publicHome='https://elton-code7.github.io/Portifolio2.0/';
const settings=JSON.parse(await readFile('deployment.json','utf8'));
if(settings.adminURL&&!/^https:\/\/[a-z0-9.-]+(?:\/)?$/.test(settings.adminURL))throw Error('adminURL deve ser uma origem HTTPS.');
for(const dir of ['docs','cloudflare/public']){await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true})}
await cp('assets','docs/assets',{recursive:true});
for(const file of ['i18n.js','i18n-en.js','conteudo.js','portfolio.css','projeto.html','projeto.js','main.js'])await writeFile('docs/'+file,await resource(file));
let page=await resource(home);page=page.replace('href="login.html"',`href="${settings.adminURL?settings.adminURL.replace(/\/$/,'')+'/login.html':'#inicio'}"`);
if(!settings.adminURL)page=page.replace('aria-label="Acesso administrativo"','aria-label="Voltar ao início"');
for(const file of ['index.html',home])await writeFile('docs/'+file,page);
await writeFile('docs/.nojekyll','');
for(const file of ['image-converter.mjs','magick.mjs','magick.wasm','preferences.js','admin-draft.js','i18n.js','i18n-en.js','admin.html','admin.js','admin-patch.js','admin-ui.css','admin-effects.js','login.html','login.js']){
 let text=await resource(file);
 if(file==='login.html'){
 text=text.replace('<script src="conteudo.js"></script>','');
 text=text.replace('<button class="btn pri login-submit"', '<label class="f"><span>Código do autenticador</span><input type="text" name="otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" placeholder="000000" required><small>Abra seu aplicativo autenticador. O código muda a cada 30 segundos.</small></label><button class="btn pri login-submit"');
 }
 if(file==='login.js')text='const PORTFOLIO_HOME='+JSON.stringify(publicHome)+';\n'+text;
 if(file==='admin.js'){
 text='const PUBLIC_HOME='+JSON.stringify(publicHome)+';\n'+text.replaceAll('PORTFOLIO_HOME','PUBLIC_HOME');
 text=text.replace('Alterações salvas no arquivo do portfólio.','Salvo no GitHub. Aguarde a atualização do Pages.');
 }
 await writeFile('cloudflare/public/'+file,text);
}
for(const file of ['NOTICE','LICENSE'])await cp('src/scripts/admin/vendor/magick/'+file,'cloudflare/public/magick-'+file+'.txt');
await mkdir('cloudflare/public/assets',{recursive:true});await cp('assets/favicon.svg','cloudflare/public/assets/favicon.svg');
await writeFile('cloudflare/patch.mjs',(await resource('admin-patch.js')).replace('const ContentPatch=','export const ContentPatch='));
console.log('Gerados docs/ (Pages) e cloudflare/public/ (painel protegido).');


