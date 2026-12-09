/* Traduções manuais. Sem serviço remoto, API ou custo por tradução. */
const PortfolioI18n=(()=>{
 const valid=v=>v==='pt'||v==='en';
 let lang='pt';const originalTitle=document.title;
 try{const u=new URL(location.href),incoming=u.searchParams.get('lang'),saved=localStorage.getItem('portfolio-lang');lang=valid(incoming)?incoming:valid(saved)?saved:navigator.language?.startsWith('en')?'en':'pt';localStorage.setItem('portfolio-lang',lang);if(valid(incoming)){u.searchParams.delete('lang');history.replaceState(history.state,'',u.href)}}catch{}
 document.documentElement.lang=lang==='en'?'en':'pt-BR';
 function url(destination){const u=new URL(destination,location.href);u.searchParams.set('lang',lang);return u.href}
 // Metadados acompanham cada item ao reordenar/duplicar. Links e imagens não são traduzidos.
 function metadata(o){const result={};for(const key of ['_en','_source'])if(o?.[key]&&typeof o[key]==='object'&&!Array.isArray(o[key]))result[key]=JSON.parse(JSON.stringify(o[key]));return result}
 function apply(o){if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(apply);return}for(const [key,value] of Object.entries(o)){if(key.startsWith('_'))continue;const en=/^(lead|paragraphs|title|description|heading|text|imageAlt|category|institution|course|period|note)$/.test(key)?o._en?.[key]:undefined;if((typeof en==='string'&&en.trim())||(Array.isArray(en)&&en.some(x=>typeof x==='string'&&x.trim())))o[key]=en;else apply(value)}}
 function stale(o,key){return Boolean(o._en?.[key]&&JSON.stringify(o._source?.[key])!==JSON.stringify(o[key]))}
 const dictionary=window.PORTFOLIO_EN||{};
 function text(value){if(lang!=='en')return value;if(value.includes('\n'))return value.split('\n').map(text).join('\n');const s=value.trim();if(dictionary[s])return value.replace(s,dictionary[s]);return value.replace(/: sem título$/,': title is required').replace(/: o id deve ter só letras minúsculas, números e hífen$/,': ID must contain only lowercase letters, numbers and hyphens').replace(/: id repetido /,': duplicate ID ').replace(/: falta a descrição da imagem$/,': image description is required').replace(/: faltam largura\/altura da print$/,': screenshot width and height are required').replace(/: informe um nome$/,': name is required').replace(/: informe o ícone$/,': icon is required').replace(/^Ferramenta (\d+)/,'Tool $1').replace(/^Projeto (\d+)/,'Project $1').replace(/^Projetos \((\d+)\)$/,'Projects ($1)').replace(/^Ver detalhes de /,'View details of ').replace(/^Ampliar imagem de /,'Enlarge image of ').replace(/^Captura de tela de /,'Screenshot of ').replace(/^Abrir (LinkedIn|Instagram|GitHub) de /,'Open $1 for ').replace(/^Conflito em (.+)\. Recarregue os dados atuais antes de publicar\.$/,'Conflict in $1. Reload the latest data before saving.');}
 const textOrigins=new WeakMap(),attributeOrigins=new WeakMap();
 function translatedValue(node,key,current){
  const map=key===null?textOrigins:attributeOrigins;let record=map.get(node);
  if(key!==null){if(!record){record={};map.set(node,record)}if(!record[key]||record[key].last!==current)record[key]={source:current,last:current};const field=record[key];field.last=text(field.source);return field.last;}
  if(!record||record.last!==current){record={source:current,last:current};map.set(node,record)}record.last=text(record.source);return record.last;
 }
 function translate(root){const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode()){if(n.parentElement?.closest('script,style,textarea,[data-no-translate],.elastic-text'))continue;const translated=translatedValue(n,null,n.nodeValue);if(n.nodeValue!==translated)n.nodeValue=translated}const nodes=root.querySelectorAll?root.querySelectorAll('[aria-label],[title],[placeholder]'):[];for(const el of nodes){if(el.closest('[data-no-translate]'))continue;for(const a of ['aria-label','title','placeholder'])if(el.hasAttribute(a)){const old=el.getAttribute(a),next=translatedValue(el,a,old);if(old!==next)el.setAttribute(a,next)}}}
 function changeLanguage(code){
  if(!valid(code)||code===lang)return;
  try{localStorage.setItem('portfolio-lang',code)}catch{}
  if(document.body.classList.contains('admin-page')||document.body.classList.contains('login-page')){
   lang=code;document.documentElement.lang=lang==='en'?'en':'pt-BR';document.title=text(originalTitle);
   document.querySelector('.language-switch')?.setAttribute('aria-label',lang==='en'?'Language':'Idioma');
   document.querySelectorAll('.language-switch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
   dispatchEvent(new Event('portfolio-language'));translate(document.body);
  }else{const u=new URL(location.href);u.searchParams.set('lang',code);location.replace(u.href)}
 }
 if(!document.body.classList.contains('admin-page')&&typeof ABOUT!=='undefined'&&lang==='en'){apply(ABOUT);apply(EDUCATION);apply(PROJECTS);if(typeof CODES!=="undefined")apply(CODES);if(typeof CERTIFICATES!=="undefined")apply(CERTIFICATES);if(typeof LANGUAGES!=='undefined')apply(LANGUAGES)}
 function start(){
  document.title=text(originalTitle);
  const group=document.createElement('div');group.className='language-switch';group.setAttribute('aria-label',lang==='en'?'Language':'Idioma');group.dataset.noTranslate='';
  for(const code of ['pt','en']){const b=document.createElement('button');b.type='button';b.textContent=code.toUpperCase();b.setAttribute('aria-pressed',String(code===lang));b.dataset.lang=code;b.addEventListener('click',()=>changeLanguage(code));group.appendChild(b)}
  const target=document.querySelector('.header-controls')||document.querySelector('.themes')||document.querySelector('header');target?.appendChild(group);
  translate(document.body);let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;translate(document.body)})}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']});
 }
 // Incluído depois do conteúdo e antes dos scripts de renderização.
 if(document.readyState==='loading'){const hero=document.querySelector('.hero-t p');if(hero)hero.textContent=text(hero.textContent);document.addEventListener('DOMContentLoaded',start,{once:true})}else start();
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin&&a.matches('header .logo')){if(u.protocol==='http:'||u.protocol==='https:')a.href=url(a.href)}},true);
 addEventListener('pageshow',e=>{if(!e.persisted)return;try{const saved=localStorage.getItem('portfolio-lang');if(valid(saved)&&saved!==lang)location.reload()}catch{}});
 return {get lang(){return lang},url,metadata,apply,stale,text,changeLanguage,translate};
})();


