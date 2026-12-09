// Painel integrado ao conteudo.js. Rascunhos locais não alteram o site publicado.

// ===== BASE: o que está hoje no código =====
const clone=o=>JSON.parse(JSON.stringify(o));
const U=n=>typeof n!=='undefined';
const base=()=>clone({
 about:typeof ABOUT!=='undefined'?ABOUT:{lead:'',paragraphs:[]},
 languages:typeof LANGUAGES!=='undefined'?LANGUAGES:{level:'',note:''},
 education:typeof EDUCATION!=='undefined'?EDUCATION:[],
 codes:typeof CODES!=="undefined"?CODES:[],
 certificates:typeof CERTIFICATES!=="undefined"?CERTIFICATES:[],
 tools:typeof TOOLS!=='undefined'?TOOLS:[],
 projects:typeof PROJECTS!=='undefined'?PROJECTS:[]});
// Importações/rascunhos só contêm os campos que este painel administra.
function normalizeDraft(raw){
 if(!raw||!raw.about||!Array.isArray(raw.projects)||!Array.isArray(raw.education)||!Array.isArray(raw.tools))throw Error('Estrutura de backup inválida');
 const text=v=>typeof v==='string'?v:'';
 const meta=o=>Object.fromEntries(['_en','_source'].filter(k=>o?.[k]&&typeof o[k]==='object').map(k=>[k,clone(o[k])]));
 return {
  about:{...meta(raw.about),lead:text(raw.about.lead),paragraphs:(raw.about.paragraphs||[]).map(text)},
  languages:{...meta(raw.languages),level:['A1','A2','B1','B2','C1','C2'].includes(raw.languages?.level)?raw.languages.level:'',note:text(raw.languages?.note)},
  education:raw.education.map(e=>({...meta(e),institution:text(e.institution),course:text(e.course),period:text(e.period),logo:text(e.logo),note:text(e.note)})),
  tools:raw.tools.map(t=>({name:text(t.name),icon:text(t.icon),color:/^#[0-9a-f]{6}$/i.test(t.color)?t.color:'#b48ae6',monochrome:!!t.monochrome})),
  codes:(raw.codes||[]).map(p=>({...meta(p),...Object.fromEntries(["id","title","description","language","github","image"].map(k=>[k,text(p[k])])),technologies:(p.technologies||[]).map(text),published:p.published===true})),
  certificates:(raw.certificates||[]).map(c=>({...meta(c),...Object.fromEntries(["id","title","institution","date","description","image","document","validation"].map(k=>[k,text(c[k])])),published:c.published!==false})),
  projects:raw.projects.map(p=>({...meta(p),...Object.fromEntries(["category","featured","published"].filter(k=>k in p).map(k=>[k,p[k]])),id:text(p.id),title:text(p.title),description:text(p.description),
   details:(p.details||[]).map(d=>typeof d==='string'?{heading:'Sobre o projeto',text:d}:{...meta(d),heading:text(d.heading),text:text(d.text)}),
   technologies:(p.technologies||[]).map(t=>t?.icon?{name:text(t.name),icon:text(t.icon)}:text(t?.name??t)),image:text(p.image),imageAlt:text(p.imageAlt),
   imageWidth:Number(p.imageWidth)||undefined,imageHeight:Number(p.imageHeight)||undefined,site:text(p.site),github:text(p.github)}))
 };
}
const hasCode=typeof PROJECTS!=='undefined';
let publishedBaseline=normalizeDraft(base());
let toolEdit=-1,toolMode='',toolSelected=0;
let editLanguage='pt';
const saveBar=(section,extra='')=>`<div class="save-bar">${extra}<button class="btn" data-a="save">Guardar rascunho</button><button class="btn pri" data-a="directsave" data-s="${section}">Salvar alterações</button></div>`;
let publishSections=['about','education','tools','projects','languages'];
let D=clone(publishedBaseline),draft=false,sel=0,view='projetos';const blobs={};let draftPersistenceFailed=false,safeNavigation=false;const memoryOnlyAssets=new Set(),pendingAssetWrites=new Set(),pendingImageReads=new Set(),uploadVersions=new WeakMap();
try{const s=localStorage.getItem('adm-draft');if(s){const saved=JSON.parse(s);const restored=normalizeDraft(saved.data||saved);const merged=saved.baseline?AdminDraft.merge(normalizeDraft(saved.baseline),restored,publishedBaseline):AdminDraft.legacy(restored,publishedBaseline);D=merged.data;publishedBaseline=merged.baseline;draft=JSON.stringify(D)!==JSON.stringify(publishedBaseline)}}catch{}
try{sessionStorage.removeItem('adm-tk')}catch{} // Remove eventual token salvo pela versão antiga.
try{if(localStorage.getItem('tema3')==='pastel')document.documentElement.dataset.t='pastel'}catch{}

// Prints pendentes ficam no IndexedDB; o rascunho textual permanece no localStorage.
function assetDB(){return new Promise((resolve,reject)=>{
 const request=indexedDB.open('portfolio-admin-assets',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('assets');
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
})}
async function assetTransaction(mode,action){const db=await assetDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('assets',mode);action(tx.objectStore('assets'));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}}
const saveAsset=(path,file)=>assetTransaction('readwrite',store=>store.put(file,path));
const clearAssets=()=>assetTransaction('readwrite',store=>store.clear());
async function restoreAssets(){
 const db=await assetDB();try{await new Promise((resolve,reject)=>{
 const tx=db.transaction('assets','readonly'),request=tx.objectStore('assets').openCursor();
 request.onsuccess=()=>{const c=request.result;if(c){if(!JSON.stringify(D).includes(JSON.stringify(c.key))){c.continue();return}blobs[c.key]={file:c.value,url:URL.createObjectURL(c.value)};c.continue()}};
 tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
 })}finally{db.close()}
}


// ===== utilidades =====
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
const set=(o,p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((a,x)=>(a[x]??={}),o)[l]=v};
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200)};
// Mesma regra de validação de links usada no site.
function norm(v){const r=String(v||'').trim();if(!r)return '';if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r)||/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(r))return 'mailto:'+r.replace(/^mailto:/i,'');
 const c=/^[\w.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(r)?'https://'+r:r;try{const u=new URL(c);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
const pill=el=>{const p=el.closest('label').querySelector('.pill');if(!p)return;const v=el.value.trim();p.className='pill '+(!v?'':norm(v)?'ok':'no');p.textContent=!v?'(vazio = desativado)':norm(v)?'✓ válido':'✗ inválido'};
function changed(){draft=true;try{localStorage.setItem('adm-draft',JSON.stringify({data:D,baseline:publishedBaseline}));draftPersistenceFailed=false;return true}catch{draftPersistenceFailed=true;toast('Não foi possível guardar o rascunho. Baixe um backup antes de sair.')}status()}
function status(){$('#st').textContent=''}

// ===== campos =====
function F(l,path,o={}){
 const original=path,parts=path.split('.'),key=parts.pop(),owner=get(D,parts.join('.'));
 const bilingual=/^(lead|paragraphs|title|description|heading|text|imageAlt|category|institution|course|period|note)$/.test(key);
 const warning=bilingual&&PortfolioI18n.stale(owner,key);
 if(bilingual&&editLanguage==='en')path=parts.join('.')+'._en.'+key;
 const k=o.kind||'text',v=get(D,path);
 const s=k=='lines'?(v||[]).join('\n'):k=='csv'?(v||[]).map(x=>x.name||x).join(', '):k=='blocks'?(v||[]).join('\n\n'):k=='json'?JSON.stringify(v??[],null,1):v??'';
 if(bilingual&&editLanguage==='en'&&!get(D,path)&&!o.ph){const fallback=get(D,original);o={...o,ph:Array.isArray(fallback)?fallback.join('\n\n'):fallback||''}}
 const a=`data-b="${path}" data-k="${k}"${o.link?' data-link=1':''}${o.ph?` placeholder="${esc(o.ph)}"`:''}`;
 const el=o.rows?`<textarea rows="${o.rows}" ${a}>${esc(s)}</textarea>`:`<input ${a} type="${k=='num'?'number':k=='color'?'color':k==='date'?'date':'text'}" value="${esc(s)}">`;
 return `<label class="f ${o.w||''}"><span>${l}${o.link?'<i class="pill"></i>':''}</span>${el}${bilingual?`<small data-review="${esc(original)}">${warning?'Tradução em inglês precisa de revisão':editLanguage==='en'&&!get(D,path)?'Sem tradução: será exibido o português.':''}</small>${warning?`<button type="button" class="btn" data-a="reviewenglish" data-path="${esc(original)}">Marcar inglês como revisado</button>`:''}`:''}${o.h?`<small>${o.h}</small>`:''}</label>`}
const mv=(l,i)=>`<button class="btn" data-a="edit" data-l="${l}" data-i="${i}">Modificar</button><button class="btn" data-a="mv" data-l="${l}" data-i="${i}" data-d="-1">↑</button><button class="btn" data-a="mv" data-l="${l}" data-i="${i}" data-d="1">↓</button>${l==='education'?'':`<button class="btn" data-a="dup" data-l="${l}" data-i="${i}">Duplicar</button>`}<button class="btn dg" data-a="del" data-l="${l}" data-i="${i}">Excluir</button>`;

// ===== telas =====
const flag=(label,path,on)=>`<label class="f"><span>${label}</span><input type="checkbox" data-k="bool" data-b="${path}" ${on?'checked':''}></label>`;
const V={
codigos(){return codeEditor()},
certificados(){return certificateEditor()},
projetos(){const P=D.projects,p=P[sel],b=`projects.${sel}.`;
 
 return `<div class="split"><aside class="panel"><div class="row"><h3>Projetos (${P.length})</h3><button class="btn pri" data-a="add" data-l="projects">+ Novo</button></div>${P.map((q,i)=>`<div class="item ${i==sel?'on':''}" data-a="psel" data-i="${i}"><span>${esc(q.title||'(sem título)')}</span><small>${esc(q.id)}</small></div>`).join('')}</aside>
 ${p?`<section><div class="panel"><div class="row"><h3>Editar projeto</h3><div>${mv('projects',sel)}</div></div><div class="grid">
 ${F('Título',b+'title')}${F('ID (vira projeto.html?id=…)',b+'id',{h:'Só letras minúsculas, números e hífen. <a href="#" data-a="slug" style="color:var(--ac)">Gerar do título</a>'})}
 ${F('Categoria',b+'category')}<div class="row">${flag('Publicado',b+'published',p.published!==false)}${flag('Destaque',b+'featured',p.featured)}</div>
 ${F('Descrição (prévia no cartão)',b+'description',{rows:3,w:'w'})}
 <div class="w" style="grid-column:1/-1"><div class="row"><b>Explicações na página do projeto</b><button class="btn" data-a="adddetail">Adicionar bloco</button></div>${(p.details||[]).map((d,j)=>`<div class="card">${F('Título do bloco',b+'details.'+j+'.heading')}${F('Texto',b+'details.'+j+'.text',{rows:4})}<button class="btn dg" data-a="deldetail" data-i="${j}">Excluir bloco</button></div>`).join('')}</div>
 <div class="w" style="grid-column:1/-1"><div class="row"><b>Tecnologias</b><button class="btn" data-a="addtech">Adicionar ferramenta</button></div>
 <label class="f"><span>Usar ferramenta cadastrada</span><select id="project-tool-library"><option value="">Escolha uma ferramenta</option>${publishedBaseline.tools.map((tool,i)=>{
  const used=p.technologies.some(entry=>(entry.name??entry).trim().toLowerCase()===tool.name.trim().toLowerCase());
  return `<option value="${i}" ${used?'disabled':''}>${esc(tool.name)}</option>`;
 }).join('')}</select></label>
 ${p.technologies.map((tech,i)=>`<div class="card"><div class="grid">
 <label class="f"><span>Nome</span><input type="text" data-tech-name="${i}" value="${esc(tech?.name??tech)}"></label>
 <label class="f"><span>Ícone opcional</span><input type="file" accept="image/*" data-a="techimg" data-i="${i}"></label>
 </div><div class="row">${tech.icon?`<img src="${esc(blobs[tech.icon]?.url||tech.icon)}" alt="" width="28" height="28" style="object-fit:contain"><button class="btn" data-a="cleartechicon" data-i="${i}">Remover ícone</button>`:''}
 <button class="btn dg" data-a="deltech" data-i="${i}">Remover ferramenta</button></div></div>`).join('')}</div>
 ${F('Link do site',b+'site',{link:1,ph:'https://…'})}${F('Link do GitHub',b+'github',{link:1,ph:'https://github.com/…'})}
 ${F('Caminho da print',b+'image',{ph:'assets/projects/meu-projeto.png'})}
 <label class="f"><span>Escolher print do computador</span><input type="file" accept="image/*" data-a="img"><small>Preenche caminho e proporção. Use Salvar alterações ao terminar.</small></label>
 ${F('Descrição da imagem (acessibilidade)',b+'imageAlt',{w:'w'})}<small>Proporção detectada automaticamente ao escolher a imagem.</small>
 </div></div><div class="panel"><h3>Prévia do cartão</h3><div id="pv" data-no-translate></div></div></section>`:'<section class="panel mu">Nenhum projeto. Clique em “+ Novo”.</section>'}</div>`},
sobre(){return `<div class="panel"><div class="row"><h2>Sobre mim</h2></div>${F('Frase de destaque','about.lead',{rows:2})}${F('Parágrafos','about.paragraphs',{kind:'blocks',rows:8,h:'Separe os parágrafos com uma linha em branco.'})}${saveBar('about','<button class="btn dg" data-a="clearabout">Limpar apresentação</button>')}</div>
 <div class="panel"><div class="row"><h2>Formação</h2><button class="btn pri" data-a="add" data-l="education">+ Adicionar</button></div>
 ${D.education.map((e,i)=>`<div class="card"><div class="row"><b>${esc(e.course||'Novo curso')}</b><div>${mv('education',i)}</div></div><div class="grid">${F('Instituição',`education.${i}.institution`)}${F('Curso',`education.${i}.course`)}${F('Período',`education.${i}.period`)}${F('Logo (caminho, opcional)',`education.${i}.logo`)}<label class="f">Escolher logo<input type="file" accept="image/*" data-a="educationimg" data-i="${i}"></label>${e.logo?`<img src="${esc(blobs[e.logo]?.url||e.logo)}" alt="Logo da instituição" style="max-width:160px;max-height:80px;object-fit:contain">`:''}${F('Observação',`education.${i}.note`,{w:'w'})}</div></div>`).join('')}${saveBar('education')}</div>
 <div class="panel"><h2>Proficiência em inglês</h2><label class="f"><span>Nível de inglês</span><select data-b="languages.level"><option value="">Não exibir</option>${['A1','A2','B1','B2','C1','C2'].map(level=>`<option value="${level}" ${D.languages.level===level?'selected':''}>${level}</option>`).join('')}</select></label><small>A1/A2: básico · B1/B2: intermediário · C1/C2: avançado</small>${F('Observação opcional','languages.note',{rows:3,ph:'Ex.: boa leitura, conversação em desenvolvimento.'})}${saveBar('languages')}</div>`},
ferramentas(){return `<div class="panel"><div class="row"><h2>Ferramentas</h2><div><button class="btn" data-a="toolmode" data-mode="position">Posição</button><button class="btn" data-a="toolmode" data-mode="duplicate">Duplicar</button><button class="btn pri" data-a="add" data-l="tools">+ Adicionar</button></div></div>
 ${toolMode&&D.tools.length?`<div class="tool-toolbar"><label>Selecionar ferramenta<select id="tool-selection">${D.tools.map((t,i)=>`<option value="${i}" ${i===toolSelected?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>${toolMode==='position'?`<button class="btn" data-a="mv" data-l="tools" data-i="${toolSelected}" data-d="-1">← Anterior</button><button class="btn" data-a="mv" data-l="tools" data-i="${toolSelected}" data-d="1">Próxima →</button>`:`<button class="btn" data-a="dup" data-l="tools" data-i="${toolSelected}">Duplicar selecionada</button>`}</div>`:''}
 <div class="tl">${D.tools.map((t,i)=>`<div class="card"><div class="row"><img src="${esc(blobs[t.icon]?.url||t.icon)}" alt=""><b>${esc(t.name)}</b><button class="btn" data-a="tooledit" data-i="${i}">${toolEdit===i?'Concluir':'Modificar'}</button></div><fieldset ${toolEdit===i?'':'disabled'}>${F('Nome',`tools.${i}.name`)}${F('Ícone',`tools.${i}.icon`)}<label class="f">Escolher ícone<input type="file" accept="image/*" data-a="toolimg" data-i="${i}"></label>${F('Cor',`tools.${i}.color`,{kind:'color'})}<label><input type="checkbox" data-b="tools.${i}.monochrome" data-k="bool" ${t.monochrome?'checked':''}> Monocromático</label><button class="btn dg" data-a="del" data-l="tools" data-i="${i}">Excluir</button></fieldset></div>`).join('')}</div>${saveBar('tools')}</div>`},

};
const TABS=[['projetos','Projetos'],['codigos','Códigos avulsos'],['certificados','Certificados'],['sobre','Sobre & formação'],['ferramentas','Ferramentas']];
function render(){$('#nav').innerHTML=TABS.map(([k,l])=>`<button aria-label="${l}" aria-current="${k===view?'page':'false'}" class="${k===view?'on':''}" data-a="tab" data-v="${k}"><span>${l}</span><b></b></button>`).join('');
 $('#main').innerHTML=`<div class="edit-language" data-no-translate><button class="btn" data-a="editlanguage" data-lang="pt" aria-pressed="${editLanguage==='pt'}">Português</button><button class="btn" data-a="editlanguage" data-lang="en" aria-pressed="${editLanguage==='en'}">English</button></div>`+V[view]()+ (view==='projetos'?saveBar('projects'):'');document.querySelectorAll('[data-link]').forEach(pill);preview();status();$('#lg').href=window.portfolioThemeURL(PORTFOLIO_HOME);}
function preview(){const original=D.projects[sel],p=original?clone(original):null,el=$('#pv');if(p&&editLanguage==='en')PortfolioI18n.apply(p);if(!el||!p)return;const src=blobs[p.image]?.url||p.image;
 el.innerHTML=`${p.image?`<img src="${esc(src)}" alt="" onerror="this.outerHTML='<div class=ph>Imagem não encontrada nesse caminho</div>'">`:`<div class="ph">${esc((p.title||'?')[0])}</div>`}<b>${esc(p.title)}</b><p>${esc(p.description)}</p><div class="chips">${(p.technologies||[]).map(t=>`<em>${t.icon?`<img src="${esc(blobs[t.icon]?.url||t.icon)}" width="20" height="20" alt="">`:''}${esc(t.name??t)}</em>`).join('')}</div>`}

// ===== exportação e verificação =====
function build(){
 const c=o=>JSON.stringify(o,null,2),data=normalizeDraft(D);
 data.projects.forEach(p=>{p.site=norm(p.site);p.github=norm(p.github)});
 return `// conteudo.js — gerado pelo painel. Pode continuar editando à mão.
// Este arquivo é lido pela página principal, pelo detalhe de projeto e pelo admin.
const PORTFOLIO_HOME = ${c(typeof PORTFOLIO_HOME!=='undefined'?PORTFOLIO_HOME:'Portfólio ES.html')};
const ABOUT = ${c(data.about)};
const EDUCATION = ${c(data.education)};
const LANGUAGES = ${c(data.languages)};
const TOOLS = ${c(data.tools)};
const PROJECTS = ${c(data.projects)};
const CERTIFICATES = ${c(data.certificates)};
const CODES = ${c(data.codes)};
`;
}
function lint(sections=['about','education','tools','projects','languages']){const w=[],ids={};
 if(sections.includes('projects'))D.projects.forEach((p,i)=>{const n=p.title||'Projeto '+(i+1);if(!p.title?.trim())w.push(`Projeto ${i+1}: sem título`);if(!/^[a-z0-9-]+$/.test(p.id||''))w.push(`${n}: o id deve ter só letras minúsculas, números e hífen`);if(ids[p.id])w.push(`${n}: id repetido (${p.id})`);ids[p.id]=1;
  if(p.technologies.some(t=>!(t?.name??t).trim()))w.push(PortfolioI18n.text('Informe o nome de cada ferramenta do projeto.'));
  for(const k of ['site','github'])if(p[k]&&!/^https?:/.test(norm(p[k])))w.push(`${n}: link de ${k} inválido`);
  if(p.image&&!p.imageAlt)w.push(`${n}: falta a descrição da imagem`);if(p.image&&!(p.imageWidth>0&&p.imageHeight>0))w.push(`${n}: faltam largura/altura da print`)});
 if(sections.includes('codes'))for(const p of D.codes){if(!p.title.trim())w.push('Informe o título do código.');if((p.published||p.github)&&!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(?:[/?#]|$)/i.test(p.github))w.push('Informe a URL HTTPS do repositório ou arquivo no GitHub.')}
 if(sections.includes('certificates'))for(const c of D.certificates){if(!c.title.trim())w.push('Informe o título do certificado.');if(c.validation&&!/^https?:\/\//i.test(c.validation))w.push('Informe um link HTTP ou HTTPS.')}
 if(sections.includes('tools'))D.tools.forEach((t,i)=>{if(!t.name.trim())w.push(`Ferramenta ${i+1}: informe um nome`);if(!t.icon.trim())w.push(`Ferramenta ${i+1}: informe o ícone`)});
 if(document.querySelector('.bad'))w.push('Há um campo com conteúdo inválido. Corrija antes de publicar.');
 if(!hasCode)w.push('conteudo.js não foi encontrado ao lado do admin.html — os dados exibidos podem estar incompletos.');return w}
const dlFile=(name,data,type)=>{const a=document.createElement('a');const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)};
const b64=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(f)});
// Confirmação acessível, com Escape/Cancelar e as cores do painel.
function askConfirm(message){return new Promise(resolve=>{
 const dialog=document.createElement('dialog');dialog.className='confirm-dialog';
 dialog.innerHTML='<form method="dialog"><h2>Confirmar alteração</h2><p></p><div class="row"><button class="btn" value="cancel" autofocus>Cancelar</button><button class="btn pri" value="ok">Confirmar</button></div></form>';
 dialog.querySelector('p').textContent=message;document.body.append(dialog);
 dialog.addEventListener('close',()=>{const ok=dialog.returnValue==='ok';dialog.remove();resolve(ok)},{once:true});dialog.showModal();
})}

// ===== eventos =====
document.addEventListener('input',e=>{const t=e.target,p=t.dataset.b;
 if(t.hasAttribute('data-tech-name')){
  const technologies=D.projects[sel].technologies,i=Number(t.dataset.techName);
  if(typeof technologies[i]==='object')technologies[i].name=t.value;
  else technologies[i]=t.value;
  changed();preview();return;
 }
 if(!p)return;const k=t.dataset.k;let v=t.value;
 if(k=='lines')v=v.split('\n').map(x=>x.trim()).filter(Boolean);
 else if(k=='csv')v=v.split(',').map(x=>x.trim()).filter(Boolean);
 else if(k=='blocks')v=v.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 else if(k=='json'){try{v=JSON.parse(v);t.classList.remove('bad')}catch{t.classList.add('bad');return}}
 else if(k=='num')v=v===''?undefined:+v;else if(k=='bool')v=t.checked;
 set(D,p,v);
 if(p.includes('._en.')){const [prefix,key]=p.split('._en.');set(D,prefix+'._source.'+key,clone(get(D,prefix+'.'+key)??''));}
 else{const parts=p.split('.'),key=parts.pop(),owner=get(D,parts.join('.'));document.querySelectorAll('[data-review]').forEach(n=>{if(n.dataset.review===p)n.textContent=PortfolioI18n.stale(owner,key)?'Tradução em inglês precisa de revisão':''})}
 if(t.dataset.link)pill(t);changed();
 if(/^projects\.\d+\.(title|id)$/.test(p)){const it=$('.item.on');if(it){it.querySelector('span').textContent=D.projects[sel].title||'(sem título)';it.querySelector('small').textContent=D.projects[sel].id||''}}
 if(p.startsWith('projects.'))preview()});
function uniqueProjectId(prefix){let id=prefix,n=2;while(D.projects.some(p=>p.id===id))id=prefix+'-'+n++;return id}
const NEW={codes:()=>({id:crypto.randomUUID(),title:"Novo código",description:"",language:"",technologies:[],github:"",image:"",published:false}),certificates:()=>({id:crypto.randomUUID(),title:'Novo certificado',institution:'',date:'',description:'',image:'',document:'',validation:'',published:false}),projects:()=>({id:uniqueProjectId('novo-projeto'),title:'Novo projeto',description:'',details:[],technologies:[],image:'',imageAlt:'',site:'',github:''}),education:()=>({institution:'',course:'Novo curso',period:'',note:''}),tools:()=>({name:'Nova ferramenta',icon:'',color:'#b48ae6'})};
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t||t.tagName=='INPUT'||t.matches(':disabled'))return;const a=t.dataset.a,L=D[t.dataset.l],i=+t.dataset.i;if(a=='slug')e.preventDefault();
 if(a==='editlanguage'){editLanguage=t.dataset.lang;render();return;}
 if(a==='reviewenglish'){const parts=t.dataset.path.split('.'),key=parts.pop(),prefix=parts.join('.');set(D,prefix+'._source.'+key,clone(get(D,t.dataset.path)));changed();render();return;}
 if(a=='save'){changed();return toast('Rascunho salvo neste navegador.')}
 else if(a=='directsave'){await saveDirect(t.dataset.s);return;}
 else if(a=='tooledit'){toolEdit=toolEdit===i?-1:i}
 else if(a=='toolmode'){toolMode=toolMode===t.dataset.mode?'':t.dataset.mode;toolSelected=Math.min(toolSelected,Math.max(0,D.tools.length-1))}
 else if(a=='edit'){if(t.dataset.l==='projects')sel=i;render();const field=document.querySelector(`[data-b^="${t.dataset.l}.${i}."]`);field?.focus();return;}
 else if(a=='clearabout'){if(!await askConfirm('Limpar a apresentação neste rascunho?'))return;D.about={lead:'',paragraphs:[]};changed()}
 else if(a==='addtech'){D.projects[sel].technologies.push('');changed()}
 else if(a==='cleartechicon'){const list=D.projects[sel].technologies;list[i]=list[i].name;changed()}
 else if(a==='deltech'){if(!await askConfirm('Remover esta ferramenta do projeto?'))return;D.projects[sel].technologies.splice(i,1);changed()}
 else if(a=='adddetail'){(D.projects[sel].details ||= []).push({heading:'Novo bloco',text:''});changed()}
 else if(a=='deldetail'){if(!await askConfirm('Excluir este bloco?'))return;D.projects[sel].details.splice(i,1);changed()}
 else if(a=='tab'){if(!Object.hasOwn(V,t.dataset.v))return;view=t.dataset.v}
 else if(a=='psel'){sel=i}
 else if(a=='add'){L.push(NEW[t.dataset.l]());if(t.dataset.l==='tools')toolEdit=L.length-1;if(t.dataset.l=='projects')sel=L.length-1;changed()}
 else if(a=='del'){if(!await askConfirm('Excluir este item? (O rascunho pode ser descartado depois para voltar ao código.)'))return;L.splice(i,1);if(t.dataset.l==='tools'){toolEdit=-1;toolSelected=0}if(t.dataset.l=='projects')sel=Math.max(0,Math.min(sel,L.length-1));changed()}
 else if(a=='dup'){const c=clone(L[i]);if(c.id)c.id=t.dataset.l==='projects'?uniqueProjectId(c.id+'-copia'):crypto.randomUUID();if(c.title)c.title+=' (cópia)';L.splice(i+1,0,c);if(t.dataset.l==='tools'){toolEdit=i+1;toolSelected=i+1}if(t.dataset.l=='projects')sel=i+1;changed()}
 else if(a=='mv'){const j=i+ +t.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];if(t.dataset.l==='tools'){toolSelected=j;toolEdit=-1}if(t.dataset.l=='projects')sel=j;changed()}
 else if(a=='slug'){const p=D.projects[sel];p.id=slug(p.title||'projeto');changed()}

 render()});
document.addEventListener('change',async e=>{const t=e.target,a=t.dataset.a,f=t.files?.[0];if(t.id==='project-tool-library'&&t.value!==''){
 const tool=publishedBaseline.tools[Number(t.value)],list=D.projects[sel].technologies;
 if(tool&&!list.some(entry=>(entry.name??entry).trim().toLowerCase()===tool.name.trim().toLowerCase())){
  const entry=tool.icon?{name:tool.name,icon:tool.icon}:tool.name;
  const blank=list.findIndex(item=>item==='');
  if(blank<0)list.push(entry);else list[blank]=entry;
  changed();
 }
 render();document.getElementById('project-tool-library')?.focus();return;
}if(t.id==='tool-selection'){toolSelected=+t.value;render();return}if(t.dataset.section){publishSections=[...document.querySelectorAll('[data-section]:checked')].map(x=>x.dataset.section);return}if(!f)return;
 const imageField=['img','toolimg','educationimg','techimg','certfile','codefile'].includes(a)&&t.dataset.key!=='document';
 const standard=['image/png','image/jpeg','image/avif','image/webp','image/gif'];
 if(['toolimg','educationimg','techimg'].includes(a))standard.push('image/svg+xml');
 if(imageField&&!standard.includes(f.type)){
  if(f.size>15*1024*1024)return toast('O arquivo ultrapassa 15 MB.');
  const convert=new Promise((resolve,reject)=>{
   const worker=new Worker('image-converter.mjs',{type:'module'});
   function finish(blob){clearTimeout(timer);worker.terminate();blob?resolve(blob):reject(Error())}
   const timer=setTimeout(()=>finish(null),35000);
   worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish(null);worker.postMessage(f);
  });
  pendingImageReads.add(convert);toast('Convertendo imagem…');
  try{
   const blob=await convert;
   if(t.files[0]!==f)return;
   if(!t.isConnected)return toast('Selecione novamente a imagem no item desejado.');
   const transfer=new DataTransfer();transfer.items.add(new File([blob],'imagem.png',{type:'image/png'}));t.files=transfer.files;
   t.dispatchEvent(new Event('change',{bubbles:true}));
  }catch{toast('Não foi possível converter esta imagem. Confira se o arquivo abre normalmente.')}
  finally{pendingImageReads.delete(convert)}
  return;
 }
 if(a==='certfile'||a==='codefile'){
  const collection=a==='codefile'?'codes':'certificates';
  const c=D[collection][Number(t.dataset.i)],key=t.dataset.key;
  const ext=(key==='document'?{'application/pdf':'pdf'}:{'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/avif':'avif','image/gif':'gif'})[f.type];
  if(!ext||f.size>15*1024*1024)return toast('Arquivo inválido ou maior que 15 MB.');
  const path='assets/'+collection+'/'+crypto.randomUUID()+'.'+ext;
  blobs[path]={file:f,url:URL.createObjectURL(f)};c[key]=path;memoryOnlyAssets.add(path);changed();render();
  const write=saveAsset(path,f);pendingAssetWrites.add(write);
  try{await write;memoryOnlyAssets.delete(path)}catch{toast('Falha ao guardar o arquivo no rascunho.')}finally{pendingAssetWrites.delete(write)}
 }
 if(a=='img'||a=='toolimg'||a=='educationimg'||a=='techimg'){
  const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/avif':'avif','image/gif':'gif',...(a!=='img'?{'image/svg+xml':'svg'}:{})}[f.type];
  if(!ext||f.size>15*1024*1024)return toast('Escolha uma imagem PNG, JPG, WebP, AVIF ou GIF de até 15 MB.');
  const project=D.projects[sel],index=Number(t.dataset.i);
  const items=a==='toolimg'?D.tools:a==='educationimg'?D.education:a==='techimg'?project.technologies:D.projects;
  // A referência acompanha a ferramenta mesmo se outra linha for removida durante a leitura.
  if(a==='techimg'&&typeof items[index]==='string')items[index]={name:items[index]};
  const p=a==='img'?project:items[index],path=(a==='toolimg'?'assets/tools/':a==='educationimg'?'assets/education/':'assets/projects/')+(slug(p.id||p.name||p.institution)||'imagem')+'-'+crypto.randomUUID()+'.'+ext,url=URL.createObjectURL(f),im=new Image();
  uploadVersions.set(p,url);
  let finishRead;
  const read=new Promise(resolve=>{finishRead=resolve});
  pendingImageReads.add(read);
  function finish(){pendingImageReads.delete(read);finishRead()}
  im.onload=async()=>{try{
   if(a==='techimg'&&!D.projects.includes(project)){URL.revokeObjectURL(url);return;}
   if(!items.includes(p)||uploadVersions.get(p)!==url){URL.revokeObjectURL(url);return;}
   if(a==='toolimg'||a==='techimg')p.icon=path;else if(a==='educationimg')p.logo=path;else{p.image=path;p.imageWidth=im.naturalWidth;p.imageHeight=im.naturalHeight;}
   if(blobs[path])URL.revokeObjectURL(blobs[path].url);blobs[path]={file:f,url};
   memoryOnlyAssets.add(path);let stored=true;const write=saveAsset(path,f);pendingAssetWrites.add(write);try{await write;memoryOnlyAssets.delete(path)}catch{stored=false;}finally{pendingAssetWrites.delete(write)}
   changed();render();toast(stored?'Imagem adicionada ao rascunho. Salve as alterações para enviar ao GitHub.':'Print pronta, mas sem armazenamento persistente. Baixe-a antes de sair.');
  }finally{finish()}};
  im.onerror=()=>{
   const position=items.indexOf(p);
   if(a==='techimg'&&position>=0&&!p.icon&&uploadVersions.get(p)===url)items[position]=p.name;
   URL.revokeObjectURL(url);finish();toast('Não foi possível abrir essa imagem.');
  };
  im.src=url;
 }
 if(a=='imp'){try{D=normalizeDraft(JSON.parse(await f.text()));sel=0;changed();render();toast('Backup importado')}catch{toast('Arquivo inválido')}}});
addEventListener('beforeunload',e=>{if(!safeNavigation&&(draftPersistenceFailed||memoryOnlyAssets.size)){e.preventDefault();e.returnValue=''}});
// Voltar ao portfólio encerra a sessão; histórico exige nova autenticação.
async function verifySession(){
 const r=await fetch('/api/session',{cache:'no-store'});
 if(!r.ok||!(await r.json()).authenticated)throw Error('login');
}
verifySession().then(()=>restoreAssets().catch(()=>{}).finally(render)).catch(()=>location.replace(window.portfolioThemeURL('login.html')));
addEventListener('portfolio-language',()=>{render()});
addEventListener('pagehide',()=>document.documentElement.classList.add('session-check'));
addEventListener('pageshow',async e=>{if(!e.persisted)return;try{await verifySession();document.documentElement.classList.remove('session-check')}catch{location.replace(window.portfolioThemeURL('login.html'))}});
async function leaveAdmin(destination){
 await Promise.allSettled([...pendingAssetWrites]);
 if(draft)changed();
 if((draftPersistenceFailed||memoryOnlyAssets.size)&&!await askConfirm('Algumas alterações não puderam ser guardadas neste navegador. Sair mesmo assim?'))return;
 try{const r=await fetch('/api/logout',{method:'POST'});if(!r.ok)throw Error();safeNavigation=true;location.replace(window.portfolioThemeURL(destination))}
 catch{toast('Não foi possível encerrar a sessão. Tente novamente.');}
}
document.querySelector('#logout').onclick=()=>leaveAdmin('login.html');
document.querySelector('#lg').addEventListener('click',e=>{e.preventDefault();leaveAdmin(PORTFOLIO_HOME)});

// Salva somente a seção escolhida no servidor local, após confirmação.
let saving=false;
async function saveDirect(section){
 if(saving)return;const warnings=lint([section]);if(warnings.length)return askConfirm(warnings.join('\n'));
 if(!await askConfirm('Salvar estas alterações no portfólio?'))return;
 saving=true;
 while(pendingImageReads.size)await Promise.allSettled([...pendingImageReads]);
 const sending=clone(D),baseline=clone(publishedBaseline),assets=[];
 try{
 const selected=JSON.stringify(sending[section]);
 for(const [path,o] of Object.entries(blobs))if(selected.includes(JSON.stringify(path)))assets.push({path,content:await b64(o.file)});
 const r=await fetch('/api/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({before:baseline,after:sending,sections:[section],assets})});
 if(!(r.headers.get('content-type')||'').includes('application/json'))throw Error('Abra o painel pelo servidor local atualizado. A integração com GitHub Pages será configurada depois.');
 const result=await r.json();if(!r.ok)throw Error(result.error||'Não foi possível salvar.');
 publishedBaseline[section]=clone(sending[section]);
 draft=JSON.stringify(D)!==JSON.stringify(publishedBaseline);if(draft)changed();else{draftPersistenceFailed=false;try{localStorage.removeItem('adm-draft')}catch{}}
 for(const {path} of assets){URL.revokeObjectURL(blobs[path].url);delete blobs[path];memoryOnlyAssets.delete(path);await assetTransaction('readwrite',store=>store.delete(path)).catch(()=>{})}
 toast('Alterações salvas no arquivo do portfólio.');
 }catch(err){
 if(section==='projects'&&/Conflito em PROJECTS/i.test(err.message)){
 const reload=await askConfirm(err.message+' Recarregar os projetos salvos e descartar apenas o rascunho de projetos?');
 if(reload)try{
 const response=await fetch('conteudo.js',{cache:'no-store'});
 if(!response.ok)throw Error();
 const current=ContentPatch.parse(await response.text()).PROJECTS.value;
 D.projects=normalizeDraft({...base(),projects:current}).projects;
 publishedBaseline.projects=clone(D.projects);sel=0;changed();
 toast('Projetos atuais carregados. Você já pode editar novamente.');
 }catch{toast('Não foi possível recarregar os projetos. Seu rascunho foi preservado.')}
 }else await askConfirm(err.message);
 }finally{saving=false;render()}
}




