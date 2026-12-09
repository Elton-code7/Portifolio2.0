// Contornos, reflexo e perspectiva do modelo fornecido. A marcação é estática.
function glassFolder(box,label,count,items,open,meta,t){
 if(!document.getElementById('gfr'))box.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gfr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs></svg>`);
 box.insertAdjacentHTML('beforeend',`<div class="glass-gf"><div class="glass-stage"><div class="glass-tilt"><div class="glass-shadow"></div><div class="glass-back"></div>
   <svg class="glass-rim glass-b" viewBox="0 0 340 272" aria-hidden="true"><path d="M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z"/></svg>
   <div class="glass-front"><div class="glass-tint"></div><div class="glass-spec"></div>
    <svg class="glass-rim glass-f" viewBox="0 0 340 198" aria-hidden="true"><path d="M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z"/></svg>
    <button class="glass-hit archive-folder" type="button" aria-expanded="false" aria-haspopup="dialog"></button>
    <div class="glass-label"><span class="glass-ti"></span><span class="glass-me"></span></div></div>
   <div class="glass-files" ></div>
  </div></div></div>`);
 const face=box.querySelector('.glass-gf'),hit=face.querySelector('.glass-hit'),files=face.querySelector('.glass-files');
 face.querySelector('.glass-ti').textContent=label;face.querySelector('.glass-me').textContent=count;
 hit.ariaLabel=t('Abrir ','Open ')+label+', '+count;hit.onclick=open;
 const visible=items.slice(-4);
 const samples=visible.length?visible:[{title:t('Em breve','Coming soon')},{title:t('Próxima conquista','Coming up')}];
 samples.forEach((p,i)=>{
  const sheet=document.createElement(visible.length?'button':'span');sheet.className='glass-sheet'+(visible.length?'':' glass-empty');
  if(visible.length){sheet.type='button';sheet.onclick=open;sheet.ariaLabel=p.title}
  const depth=samples.length-i-1,slot=samples.length===1?0:i/(samples.length-1)*2-1;
  let seed=2166136261;for(const c of p.title)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  sheet.style.setProperty('--slot',slot);sheet.style.setProperty('--depth',depth);sheet.style.setProperty('--jx',((seed>>>0)%100/10-5)+'px');sheet.style.setProperty('--jr',((seed>>>8)%32/10-1.6)+'deg');sheet.style.zIndex=i+1;
  if(p.image){const img=new Image();img.src=p.image;img.alt='';img.loading='lazy';img.draggable=false;img.className='glass-pv';sheet.append(img);sheet.classList.add('glass-has-img')}
  else{const lines=document.createElement('span');lines.className='glass-lines';for(const width of [86,92,64,88,42]){const line=document.createElement('i');line.style.width=width+'%';lines.append(line)}sheet.append(lines)}
  const head=document.createElement('span');head.className='glass-head';for(const [cls,text] of [['nm',p.title],['mt',meta(p)]]){const span=document.createElement('span');span.className='glass-'+cls;span.textContent=text;head.append(span)}sheet.append(head);files.append(sheet)
 });
 face.onpointermove=e=>{if(e.pointerType==='touch')return;const r=face.getBoundingClientRect();face.style.setProperty('--px',((e.clientX-r.left)/r.width*2-1).toFixed(3));face.style.setProperty('--py',((e.clientY-r.top)/r.height*2-1).toFixed(3))};
 face.onpointerleave=()=>{face.style.setProperty('--px',0);face.style.setProperty('--py',0)};
 new ResizeObserver(([entry])=>face.style.setProperty('--k',Math.min(1,entry.contentRect.width/340))).observe(box);
 return hit
}

// O diálogo ocupa a camada superior do navegador. O mesmo cursor acompanha
// os diálogos aninhados e volta ao nível anterior ao fechar cada um.
function openArchiveDialog(dialog){
 dialog.showModal();
 if(!fine.matches || cur.style.display!=='block')return;
 const previous=cur.parentElement;
 dialog.append(cur);
 dialog.classList.add('archive-cursor');
 dialog.addEventListener('close',()=>{
  dialog.classList.remove('archive-cursor');
  if(cur.parentElement===dialog)(previous.matches('dialog[open]')?previous:document.body).append(cur);
 },{once:true});
}
// Cada pasta conserva seu grupo, filtros e estado de abertura de forma independente.
function mountFolder(root,kind,collection) {
 const t=(pt,en)=>document.documentElement.lang==='en'?en:pt;
 const copy={
  projects:[t('Projetos','Projects'),t('Aplicações, sistemas e experiências completas, cada uma com sua página.','Applications, systems and complete experiences, each with a dedicated page.')],
  codes:[t('Códigos avulsos','Standalone code'),t('Scripts, estudos e códigos independentes, com acesso direto ao GitHub.','Scripts, studies and standalone code, with direct access to GitHub.')],
  certificates:[t('Certificados','Certificates'),t('Cursos, qualificações e conquistas.','Courses, qualifications and achievements.')]
 };
 const [label,description]=copy[kind];
 const items=collection.filter(p=>p.published!==false);
 function make(tag,text,cls){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
 function button(text,action){const b=make('button',text);b.type='button';b.onclick=action;return b}
 function tech(p){return (p.technologies||[]).map(v=>v.name||v).join(' · ')}
 function picture(p){if(!p.image)return null;const img=make('img','','project-image');img.alt=p.imageAlt||p.title;img.src=p.image;img.loading='lazy';return img}
 const box=make('article','','glass-cell'+(kind==='certificates'?' glass-info':''));
 box.dataset.collection=kind;root.append(box);
 const meta=p=>kind==='certificates'?[p.institution,p.date].filter(Boolean).join(' · '):[p.language,p.category,tech(p)].filter(Boolean).join(' · ');
 const singular={projects:t('projeto','project'),codes:t('código','code'),certificates:t('certificado','certificate')};
 const count=items.length+' '+singular[kind]+(items.length===1?'':'s');
 const front=glassFolder(box,label,count,items,openGallery,meta,t);
 const face=box.querySelector('.glass-gf');
 const panel=make('dialog','','glass-dialog archive-panel'),header=make('div','','glass-mh'),heading=make('h3',label);
 const close=button('✕',()=>panel.close());close.className='glass-x';close.ariaLabel=t('Fechar','Close');header.append(heading,close);
 const filters=make('div','','archive-filters'),nav=make('div','','archive-nav'),sheets=make('div','','glass-mg archive-cards');
 const search=make('input'),category=make('select'),jump=make('select'),prev=button('←',()=>move(-1)),next=button('→',()=>move(1));
 const status=make('small');
 search.type='search';search.placeholder=search.ariaLabel=kind==='certificates'?t('Buscar por curso ou instituição','Search by course or institution'):t('Buscar por nome ou tecnologia','Search by name or technology');search.hidden=items.length<7;
 category.ariaLabel=t('Categoria','Category');category.add(new Option(t('Todas as categorias','All categories'),''));
 for(const value of new Set(items.map(p=>p.category).filter(Boolean)))category.add(new Option(value,value));
 category.hidden=category.options.length<2;jump.ariaLabel=t('Escolher página','Select page');
 prev.ariaLabel=t('Página anterior','Previous page');next.ariaLabel=t('Próxima página','Next page');
 filters.append(search,category);nav.append(prev,jump,next);status.className='glass-sub';status.setAttribute('aria-live','polite');
 panel.ariaLabel=label;panel.id='folder-controls-'+kind;front.setAttribute('aria-controls',panel.id);
 panel.append(header,status,filters,sheets,nav);box.append(make('p',description),panel);
 if(kind==='certificates'){box.oncontextmenu=box.ondragstart=e=>e.preventDefault()}
 const thumbnails=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){thumbnails.unobserve(entry.target);drawCertificateThumbnail(entry.target,entry.target.dataset.document,t)}});
 let page=0,pages=1,showAll=true;
 function openGallery(){
  render();face.setAttribute('data-open','');front.setAttribute('aria-expanded','true');openArchiveDialog(panel);close.focus()
 }
 panel.onclose=()=>{face.removeAttribute('data-open');front.setAttribute('aria-expanded','false');front.focus({preventScroll:true});thumbnails.disconnect();sheets.replaceChildren()};
 panel.onclick=e=>{if(e.target===panel&&!inside(panel,e))panel.close()};
 function move(delta){if(page+delta>=0&&page+delta<pages){showAll=false;page+=delta;render()}}
 function render(){
  const subset=items.filter(p=>(!category.value||p.category===category.value)&&(p.title+' '+tech(p)+' '+(p.language||p.institution||'')).toLowerCase().includes(search.value.toLowerCase().trim()));
  const size=24;pages=Math.max(1,Math.ceil(subset.length/size));page=Math.min(page,pages-1);
  thumbnails.disconnect();sheets.replaceChildren();
  for(const p of (showAll?subset:subset.slice(page*size,(page+1)*size))){
   const b=kind==='codes'?make('a'):button('',()=>archivePreview(p,b,kind==='certificates',{make,button,picture,tech,t}));
   if(kind==='codes'&&/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(?:[/?#]|$)/i.test(p.github)){b.href=p.github;b.target='_blank';b.rel='noopener noreferrer'}
   b.className='glass-mc archive-card';const media=make('span','','glass-pvw'),img=picture(p);
   if(img){img.draggable=false;media.append(img)}else if(kind==='certificates'&&p.document){media.dataset.document=p.document;media.textContent=t('Carregando prévia…','Loading preview…');thumbnails.observe(media)}else media.textContent=t('Sem prévia','No preview');
   const details=make('span','','glass-tx');details.append(make('b',p.title),make('small',meta(p)));
   if(p.description)details.append(make('p',p.description));if(p.featured)details.append(make('small',t('Destaque','Featured')));
   b.append(media,details);sheets.append(b)
  }
  if(!items.length){for(const text of [t('Em breve','Coming soon'),t('Próxima conquista','Coming up')]){
   const empty=make('div','','glass-mc glass-empty');empty.append(make('span',t('Prévia','Preview'),'glass-pvw'),make('span',text,'glass-tx'));sheets.append(empty)
  }}
  jump.replaceChildren(new Option(t('Todos','All'),'all'));for(let i=0;i<pages;i++)jump.add(new Option((i+1)+' / '+pages,i));jump.value=showAll?'all':String(page);prev.disabled=!page;next.disabled=page===pages-1;nav.hidden=pages===1;
  status.textContent=subset.length?subset.length+' '+singular[kind]+(subset.length===1?'':'s')+' · '+(kind==='codes'?t('Clique para abrir no GitHub','Select to open on GitHub'):t('Clique para ampliar a prévia','Select to enlarge the preview')):t('Nenhum item disponível.','No items available.');
 }
 search.oninput=category.onchange=()=>{page=0;render()};jump.onchange=()=>{showAll=jump.value==='all';page=showAll?0:Number(jump.value);render()};
 box.onkeydown=e=>{if(!panel.open)return;if(e.target.matches('input,select'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);if(!nav.hidden)jump.focus()}};
 const stage=sheets;let start=null,swiped=false;
 stage.onpointerdown=e=>{swiped=false;start=[e.clientX,e.clientY]};stage.onpointercancel=()=>start=null;
 stage.onpointerup=e=>{if(start&&panel.open){const dx=e.clientX-start[0];if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(e.clientY-start[1])){move(dx<0?1:-1);swiped=true}}start=null};
 stage.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopImmediatePropagation();swiped=false}},true);
}

 function archivePreview(p,trigger,certificate,{make,button,picture,tech,t}){
  const d=make('dialog','','archive-preview'),back=button(t('Fechar','Close')+' ×',()=>d.close()),heading=make('h3',p.title);
  back.className='glass-x preview-close';back.ariaLabel=t('Fechar','Close');back.textContent='×';d.setAttribute('aria-label',p.title);d.classList.add(certificate?'certificate-dialog':'project-dialog');d.append(back,heading);const img=certificate?null:picture(p);if(img){
   const zoom=button('',()=>{const full=make('dialog','','archive-zoom');full.ariaLabel=p.title;full.append(img.cloneNode());document.body.append(full);full.onclose=()=>{full.remove();zoom.focus()};full.onclick=()=>full.close();openArchiveDialog(full)});
   zoom.className='project-zoom';zoom.ariaLabel=t('Ampliar imagem','Enlarge image');zoom.append(img);d.append(zoom)
  }
  d.append(make('p',p.description),make('small',certificate?[p.institution,p.date].filter(Boolean).join(' · '):[p.category,tech(p)].filter(Boolean).join(' / ')));
  function link(label,url){const a=make('a',label);a.href=url;d.append(a)}
  if(!certificate){
   link(t('Mais sobre','More about'),'projeto.html#'+encodeURIComponent(p.id));
   for(const [field,label] of [['site','↗ Site'],['github','GitHub']])if(normalizeLink(p[field])){
    const a=make('a',label);configureLink(a,p[field]);if(field==='github'){const icon=document.querySelector('[data-link="github"] svg');if(icon)a.replaceChildren(icon.cloneNode(true));a.ariaLabel="GitHub"}d.append(a)
   }
  }
  else{
   certificateViewer(d,p,{make,button,t});
   if(/^https?:\/\//i.test(p.validation))link(t('Validar certificado','Verify certificate'),p.validation);
  }
  if(!certificate){const info=make('div','','project-info'),actions=make('div','','project-links');actions.append(...d.querySelectorAll('a'));info.append(heading,...d.querySelectorAll('p,small'),actions);d.append(info)}
  document.body.append(d);d.onclose=()=>{d.remove();trigger.focus()};d.onclick=e=>{if(e.target===d&&!inside(d,e))d.close()};openArchiveDialog(d);back.focus()
 }
 function inside(node,e){const r=node.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}

async function openCertificatePdf(path){
 const base=new URL('assets/vendor/pdfjs/',document.baseURI).href;
 const pdfjs=await import(base+'build/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=base+'build/pdf.worker.min.mjs';
 return pdfjs.getDocument({url:new URL(path,document.baseURI).href,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/',isEvalSupported:false});
}
const certificateThumbs=new Map();
let thumbnailQueue=Promise.resolve();
function drawCertificateThumbnail(media,path,t){
 thumbnailQueue=thumbnailQueue.then(async()=>{
  if(!media.isConnected)return;
  let task;
  try{
   let thumb=certificateThumbs.get(path);
   if(!thumb){
    task=await openCertificatePdf(path);const pdf=await task.promise,sheet=await pdf.getPage(1);
    const size=sheet.getViewport({scale:1}),viewport=sheet.getViewport({scale:540/Math.max(size.width,size.height)});
    const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    await sheet.render({canvas,viewport}).promise;
    const ctx=canvas.getContext('2d');ctx.textAlign='right';ctx.fillStyle='rgba(100,100,100,.42)';ctx.fillText('Elton Silva',canvas.width-8,canvas.height-8);
    thumb=canvas.toDataURL('image/webp',.84);if(certificateThumbs.size>=24)certificateThumbs.delete(certificateThumbs.keys().next().value);certificateThumbs.set(path,thumb);
   }
   const image=new Image();image.alt=t('Primeira página do certificado','Certificate first page');image.draggable=false;image.src=thumb;media.replaceChildren(image)
  }catch{media.textContent=t('Prévia indisponível','Preview unavailable')}
  finally{await task?.destroy()}
 }).catch(()=>{});
}
// Renderização local sob demanda. O visitante vê uma página rasterizada por vez.
function certificateViewer(dialog,item,{make,button,t}){
 const area=make('div','','certificate-view'),canvas=make('canvas'),status=make('p'),controls=make('div','','certificate-controls');
 status.setAttribute('role','status');canvas.setAttribute('role','img');canvas.ariaLabel=item.title;
 const attachments=[item.document,item.image].filter(Boolean);
 let source=0,page=1,total=1,task=null,loading=false,version=0;
 const other=button('',()=>{source=1-source;page=1;load()});
 const previous=button('←',()=>{page--;load()}),next=button('→',()=>{page++;load()});
 previous.ariaLabel=t('Página anterior','Previous page');next.ariaLabel=t('Próxima página','Next page');
 const position=make('span');
 controls.append(previous,position,next,other);area.append(status,canvas,controls);dialog.append(area);
 area.oncontextmenu=area.ondragstart=e=>e.preventDefault();
 dialog.addEventListener('close',()=>{version++;task?.destroy()},{once:true});
 async function load(){
  const id=++version;loading=true;canvas.hidden=true;status.textContent=t('Carregando documento…','Loading document…');update();
  try{
   const path=attachments[source];if(!path)throw Error();
   if(path===item.document){
    if(!task){
     task=await openCertificatePdf(path);if(id!==version){task.destroy();return}
    }
    const pdf=await task.promise;total=pdf.numPages;const sheet=await pdf.getPage(page);if(id!==version)return;
    const size=sheet.getViewport({scale:1}),view=sheet.getViewport({scale:2200/Math.max(size.width,size.height)});
    canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);await sheet.render({canvas,viewport:view}).promise;
   }else{
    const image=new Image();image.src=path;await image.decode();if(id!==version)return;
    total=1;const scale=Math.min(1,2600/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   }
   if(id!==version)return;
   const ctx=canvas.getContext('2d');ctx.save();ctx.font='600 '+Math.max(12,canvas.width*.018)+'px sans-serif';ctx.fillStyle='rgba(100,100,100,.32)';ctx.textAlign='right';ctx.fillText('Elton Silva',canvas.width*.975,canvas.height*.97);ctx.restore();canvas.hidden=false;status.textContent='';
  }catch{if(id===version){total=1;status.textContent=t('Não foi possível exibir este documento.','Unable to display this document.')}}
  finally{if(id===version){loading=false;update()}}
 }
 function update(){previous.hidden=next.hidden=position.hidden=total<2;previous.disabled=loading||page<=1;next.disabled=loading||page>=total;position.textContent=page+' / '+total;other.hidden=attachments.length!==2;other.disabled=loading;other.textContent=source===0?t('Ver imagem','View image'):t('Ver PDF','View PDF')}
 load();
}

// ===== ÁREA DE EDIÇÃO: REDES E PROJETOS =====
// Edite os valores entre aspas. Não troque os nomes das chaves (linkedin, github, etc.).
const PORTFOLIO_LINKS = {
 email: 'eltonhenriquedasilva72@gmail.com', // Endereço mostrado e copiado no contato. Altere aqui para trocar.
 linkedin: 'https://www.linkedin.com/in/elton-henrique-da-silva-335aa8244/',
 github: 'https://github.com/Elton-code7',
 instagram: 'https://www.instagram.com/eltonhenrique/',
};
// Para adicionar um projeto, edite PROJECTS em conteudo.js.
// Projetos, ferramentas e formação são editados em conteudo.js.
// ===== FIM DA ÁREA DE EDIÇÃO: abaixo fica o funcionamento da página =====

// PALETAS DO CANVAS: acompanham os temas definidos nas variáveis CSS.
const T={
 preto:{add:true,hole:'#000',glow:'rgba(255,150,70,.16)',ring:'#ffe2c0',star:'#ffffff',fav:'#ffa95c',fbg:'#000',
  stops:[[255,250,240],[255,205,140],[235,130,60],[120,62,38]],base:.55},
 pastel:{add:false,hole:'#3a3050',glow:'rgba(180,138,230,.16)',ring:'#b48ae6',star:'#9271b8',fav:'#b48ae6',fbg:'#3a3050',
  stops:[[232,130,180],[180,150,240],[130,210,190],[250,190,150]],base:.7}
};
let th=T.preto,LUT=[];
// Cria as gradações de cor usadas pelas partículas.
function mkLut(){LUT=[];const s=th.stops;for(let i=0;i<24;i++){const t=i/23*(s.length-1),k=Math.min(s.length-2,t|0),f=t-k;LUT.push(`rgb(${[0,1,2].map(j=>Math.round(s[k][j]+(s[k+1][j]-s[k][j])*f)).join(',')})`)}}
// Gera o ícone ES mostrado na aba do navegador.
function setFav(){
 const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 88"><path d="M44 22C38 10 18 10 16 25C14 36 28 38 38 36C24 37 10 47 15 58C20 69 42 67 54 54C66 41 90 44 90 20C90 8 68 8 68 20C68 32 99 38 99 52C99 66 82 72 62 70C46 68.4 24 78 6 74" fill="none" stroke="${th.fav}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 document.getElementById('fav').href='data:image/svg+xml,'+encodeURIComponent(s);
}
// Alterna a paleta, atualiza o botão e memoriza a preferência no navegador.
function setTheme(n){
 const adminLink=document.querySelector('header a.logo');
 if(adminLink){const url=new URL(adminLink.href,location.href);url.searchParams.set('tema',n);adminLink.href=url.href;}
 th=T[n];document.documentElement.dataset.t=n==='pastel'?'pastel':'';mkLut();setFav();
 const toggle=document.getElementById('theme-toggle');toggle.setAttribute('aria-label',n==='pastel'?'Ativar tema escuro':'Ativar tema claro');toggle.setAttribute('aria-pressed',String(n==='pastel'));
 try{localStorage.setItem('tema3',n)}catch(e){}
}
addEventListener('storage',e=>{if(e.key==='tema3'&&T[e.newValue])setTheme(e.newValue)});
document.getElementById('theme-toggle').addEventListener('click',()=>setTheme(th===T.preto?'pastel':'preto'));
mkLut();
try{const s=localStorage.getItem('tema3');if(s&&T[s])setTheme(s);else setTheme('preto')}catch(e){setTheme('preto')}

// SOBRE / FORMAÇÃO: os textos e cursos são editados em conteudo.js, sem mexer no HTML.
function renderAbout(){
 const panel=document.getElementById('about-panel');
 const lead=document.createElement('p');lead.className='about-lead';lead.textContent=ABOUT.lead;panel.appendChild(lead);
 for(const text of ABOUT.paragraphs){const p=document.createElement('p');p.textContent=text;panel.appendChild(p);}
 const list=document.getElementById('education-list');
 for(const item of EDUCATION){
  const row=document.createElement('article');row.className='education-item';
  const institution=document.createElement('div');institution.className='education-institution';
  if(item.logo){const logo=document.createElement('img');logo.src=item.logo;logo.alt=item.institution;logo.loading='lazy';institution.appendChild(logo);}else institution.textContent=item.institution;
  const text=document.createElement('div'),title=document.createElement('h4'),period=document.createElement('p');title.textContent=item.course;period.textContent=item.period;text.append(title,period);
  if(item.note){const note=document.createElement('p');note.textContent=item.note;text.appendChild(note);}
  row.append(institution,text);list.appendChild(row);
 }
 if(typeof LANGUAGES!=='undefined'&&['A1','A2','B1','B2','C1','C2'].includes(LANGUAGES.level)){
  const row=document.createElement('p'),label=document.createElement('strong');label.textContent=PortfolioI18n.lang==='en'?'English':'Inglês';row.append(label,document.createTextNode(' — '+LANGUAGES.level));
  if(LANGUAGES.note)row.append(document.createTextNode(' · '+LANGUAGES.note));list.appendChild(row);
 }
}
renderAbout();
// CARROSSEL: ícones locais, nomes por hover/foco/toque e pausa ao interagir ou sair da tela.
function renderTools(){
 const marquee=document.getElementById('tools-marquee'),track=document.getElementById('tools-track');
 let toolTouchTimer;
 const closeTools=()=>{clearTimeout(toolTouchTimer);marquee.classList.remove('has-open');track.querySelectorAll('.is-open').forEach(t=>{t.classList.remove('is-open');t.setAttribute('aria-pressed','false')})};
 document.addEventListener('pointerdown',e=>{if(!marquee.contains(e.target))closeTools()},{passive:true});
 addEventListener('scroll',closeTools,{passive:true});
 for(const mirror of [false,true]){
  const group=document.createElement('ul');group.className='tools-group';if(mirror)group.setAttribute('aria-hidden','true');
  for(const tool of TOOLS){
   const item=document.createElement('li'),tile=document.createElement(mirror?'div':'button');tile.className='tool-tile';tile.setAttribute('role','button');tile.style.setProperty('--tool-color',tool.color||'#b48ae6');
   if(!mirror){tile.type='button';tile.setAttribute('aria-label',tool.name);tile.setAttribute('aria-pressed','false');}
   const img=document.createElement('img');img.src=tool.icon;img.alt='';img.width=54;img.height=54;img.decoding='async';if(tool.monochrome)img.className='tool-monochrome';
   img.addEventListener('error',()=>{img.hidden=true;const initial=document.createElement('strong');initial.textContent=tool.name.slice(0,2);tile.prepend(initial);},{once:true});
   const name=document.createElement('span');name.className='tool-name';name.textContent=tool.name;tile.append(img,name);item.appendChild(tile);group.appendChild(item);
   tile.addEventListener('click',()=>{
    const open=!tile.classList.contains('is-open');
    track.querySelectorAll('.tool-tile').forEach(t=>{t.classList.remove('is-open');if(t.tagName==='BUTTON')t.setAttribute('aria-pressed','false')});
    tile.classList.toggle('is-open',open);if(!mirror)tile.setAttribute('aria-pressed',String(open));marquee.classList.toggle('has-open',open);clearTimeout(toolTouchTimer);if(open&&matchMedia('(pointer:coarse)').matches)toolTouchTimer=setTimeout(closeTools,1800);
   });
  }
  track.appendChild(group);
 }
 marquee.addEventListener('pointerleave',()=>{marquee.classList.remove('has-open');track.querySelectorAll('.is-open').forEach(t=>{t.classList.remove('is-open');t.setAttribute('aria-pressed','false')})});
 const measure=()=>{marquee.style.setProperty('--tools-width',marquee.clientWidth+'px');marquee.style.setProperty('--tools-duration',Math.max(28,track.firstElementChild.scrollWidth/28)+'s');};
 new ResizeObserver(measure).observe(marquee);measure();
 new IntersectionObserver(entries=>entries.forEach(e=>marquee.classList.toggle('is-visible',e.isIntersecting&&!document.hidden))).observe(marquee);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)marquee.classList.remove('is-visible');else {const r=marquee.getBoundingClientRect();marquee.classList.toggle('is-visible',r.bottom>0&&r.top<innerHeight)}});
}
renderTools();

// MENU: marca a seção que ocupa a faixa superior da tela, mesmo se ela for muito alta.
// Não exige que uma porcentagem da seção inteira esteja visível (projetos podem ter várias linhas).
const secs=[...document.querySelectorAll('section')],links=[...document.querySelectorAll('#menu a')];
let menuFramePending=false;
// Tempo para recolher o nome da seção ativa. Pode alterar 10000 (10 segundos).
const MENU_LABEL_DELAY=10000;
let activeMenuSection=null,menuLabelTimer=null;
// Mantém o nome acessível mesmo quando o rótulo visual estiver recolhido.
links.forEach(link=>link.setAttribute('aria-label',link.querySelector('i').textContent));
// Mouse real funciona também em telas estreitas e aparelhos híbridos.
const menuElement=document.getElementById('menu');
function clearMenuHover(){menuElement.classList.remove('has-hover');links.forEach(a=>a.classList.remove('menu-hover'))}
links.forEach(link=>link.addEventListener('pointerenter',event=>{
 if(event.pointerType==='touch')return;
 clearMenuHover();menuElement.classList.add('has-hover');link.classList.add('menu-hover');
}));
menuElement.addEventListener('pointerleave',clearMenuHover);
addEventListener('blur',clearMenuHover);

function restartMenuLabelTimer(sectionId){
 if(activeMenuSection===sectionId)return; // Rolar dentro da mesma seção não reinicia a contagem.
 activeMenuSection=sectionId;
 clearTimeout(menuLabelTimer);
 links.forEach(link=>link.classList.remove('label-hidden'));
 menuLabelTimer=setTimeout(()=>{
  const link=links.find(item=>item.getAttribute('href')==='#'+sectionId);
  link?.classList.add('label-hidden');
 },MENU_LABEL_DELAY);
}
function updateActiveSection(){
 menuFramePending=false;
 const marker=innerHeight*.35;
 let active=secs[0];
 for(const section of secs){if(section.getBoundingClientRect().top<=marker)active=section;}
 // No fim do documento, Contato deve continuar marcado mesmo em telas muito altas.
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)active=secs[secs.length-1];
 restartMenuLabelTimer(active.id);
 for(const link of links){
  const selected=link.getAttribute('href')==='#'+active.id;
  link.classList.toggle('on',selected);
  if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
}
function scheduleMenuUpdate(){
 if(!menuFramePending){menuFramePending=true;requestAnimationFrame(updateActiveSection);}
}
addEventListener('scroll',scheduleMenuUpdate,{passive:true});
addEventListener('resize',scheduleMenuUpdate);
// Recalcula quando imagens/fontes ou novos projetos alteram a altura das seções.
const menuResizeObserver=new ResizeObserver(scheduleMenuUpdate);
secs.forEach(section=>menuResizeObserver.observe(section));
scheduleMenuUpdate();

// DESEMPENHO: celulares com memória informada abaixo de 6 GB recebem imagem estática.
// Memória não informada: usa o monitor de travamentos, sem adivinhar RAM.
const touchDevice=matchMedia('(pointer:coarse)').matches;
const reportedMemory=Number(navigator.deviceMemory);
const lowMemoryPhone=touchDevice&&Number.isFinite(reportedMemory)&&reportedMemory>0&&reportedMemory<6;
const EFFECT_QUALITY=[{fps:60,count:3400,dpr:2},{fps:30,count:3400,dpr:1.5},{fps:30,count:2400,dpr:1.25},{fps:24,count:1600,dpr:1}];
let qualityLevel=touchDevice?2:0,qualityBad=0,qualityGood=0,qualitySamples=0,qualityCost=0,qualityLate=0,qualityStart=0;
// Proteção de emergência: duas janelas ruins de 1,5s em qualquer qualidade.
// O bloqueio dura até recarregar; toque, tema e retorno à aba não o desfazem.
let holeFrozen=lowMemoryPhone,severeWindows=0,severeStart=0,severeCount=0,severeTotal=0,severeCost=0;
function resetSevereSample(){severeStart=severeCount=severeTotal=severeCost=0;}
function sampleEmergency(cost,interval,time){
 if(holeFrozen)return;
 if(!touchDevice||document.hidden||document.documentElement.classList.contains('is-loading')||reduced.matches){resetSevereSample();severeWindows=0;return;}
 if(!severeStart)severeStart=time;
 severeCount++;severeTotal+=interval;severeCost+=cost;
 if(time-severeStart<1500)return;
 const severe=severeTotal/severeCount>70||severeCost/severeCount>45;
 severeWindows=severe?severeWindows+1:0;resetSevereSample();
 if(severeWindows>=2){holeFrozen=true;mx=my=-9999;holeDirty=false;}
}
function resetQualitySample(){qualitySamples=qualityCost=qualityLate=qualityStart=0;}
function sampleQuality(cost,interval,time){
 sampleEmergency(cost,interval,time);if(holeFrozen)return;
 if(document.documentElement.classList.contains('is-loading')||reduced.matches){resetQualitySample();return;}
 if(!qualityStart)qualityStart=time;
 qualitySamples++;qualityCost+=cost;
 if(interval>1000/EFFECT_QUALITY[qualityLevel].fps*1.4&&interval<250)qualityLate++;
 if(time-qualityStart<1500||qualitySamples<20)return;
 const avg=qualityCost/qualitySamples;
 const slow=avg>(qualityLevel===0?18:26)||(qualityLate/qualitySamples>.45);
 qualityBad=slow?qualityBad+1:0;qualityGood=!slow&&avg<8?qualityGood+1:0;
 let next=qualityLevel;
 if(qualityBad>=2&&qualityLevel<EFFECT_QUALITY.length-1)next++;
 else if(qualityGood>=6&&qualityLevel>(touchDevice?2:0))next--;
 if(next!==qualityLevel){qualityLevel=next;qualityBad=qualityGood=0;resizeHoleCanvas();}
 resetQualitySample();
}
// O observador evita medir e animar cenas fora da tela a cada quadro.
const visibleScenes=new WeakSet();
const sceneObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.isIntersecting)visibleScenes.add(entry.target);else visibleScenes.delete(entry.target);
 }
},{threshold:0});
function observeScene(el){sceneObserver.observe(el);}

// Buraco negro (só na seção inicial) — disco + arcos de lente gravitacional, partículas fogem do mouse
const hero=document.getElementById('inicio'),cv=document.getElementById('bh'),ctx=cv.getContext('2d');
let W,H,R,cx,cy,ps=[],mx=-9999,my=-9999,holeDirty=true,holeGlow=null,holeResizePending=true;
observeScene(hero);
const TILT=-.2,ct=Math.cos(TILT),st=Math.sin(TILT),RAD=150,N=3400;
// Dimensiona o canvas e cria as partículas; preserva proporções do modelo original.
function init(){
 const nextW=hero.clientWidth,nextH=hero.clientHeight;
 if(!nextW||!nextH)return;
 const previousR=R;W=nextW;H=nextH;resizeHoleCanvas();
 // O raio externo do disco alcança 7,5 raios do horizonte.
 R=Math.min(W*.48/7.5,H*.095);cx=W/2;cy=H*.37;
 if(ps.length&&previousR){const scale=R/previousR;if(scale!==1)ps.forEach(p=>{p.r*=scale;p.rl*=scale});return;}
 ps=Array.from({length:N},()=>{
  const u=Math.pow(Math.random(),1.5),r=R*(1.3+u*6.2),rl=R*(1.1+.3*(r/R-1.3));
  return{a:Math.random()*6.283,r,rl,w:.5+Math.random()*.8,v:.026*Math.pow(R/r,1.5)+.001,
   tailCos:Math.cos((.026*Math.pow(R/r,1.5)+.001)*7+.004),tailSin:Math.sin((.026*Math.pow(R/r,1.5)+.001)*7+.004),ci:Math.min(23,u*24|0),al:(.3+Math.random()*.6)*(1-u*.55),q:new Float32Array(8)};
 });
}
// Adia mudanças de resolução: atribuir width/height apaga o canvas imediatamente.
// Nunca apagar aqui, porque o ajuste de qualidade pode ocorrer APÓS o desenho do quadro.
function resizeHoleCanvas(){
 holeResizePending=true;holeDirty=true;
}
// Executada somente antes de desenhar: redimensionamento e repintura no mesmo quadro.
function applyHoleCanvasSize(){
 if(!holeResizePending)return;
 holeResizePending=false;
 const d=Math.min(devicePixelRatio||1,EFFECT_QUALITY[qualityLevel].dpr,4096/W,4096/H);
 const width=Math.round(W*d),height=Math.round(H*d);
 if(cv.width!==width||cv.height!==height){
  cv.width=width;cv.height=height;
 }
 // O zoom pode manter o mesmo bitmap e mudar a escala em pixels CSS.
 ctx.setTransform(width/W,0,0,height/H,0,0);
 holeGlow=null;
}
// Redimensionar não recria as órbitas em todo evento de resize.
let holeLayoutDirty=true;
function invalidateHole(){holeLayoutDirty=true;holeDirty=true;}
new ResizeObserver(invalidateHole).observe(hero);
addEventListener('resize',invalidateHole);
const moveHole=e=>{if(holeFrozen)return;const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;holeDirty=true;if(my<0||my>r.height)mx=my=-9999;};
hero.addEventListener('pointerdown',moveHole,{passive:true});hero.addEventListener('pointermove',moveHole,{passive:true});
for(const event of ['pointerup','pointercancel','pointerleave'])hero.addEventListener(event,()=>{if(!holeFrozen){mx=my=-9999;holeDirty=true}});
document.addEventListener('mouseleave',()=>{mx=my=-9999});
// Projeção original, com seno/cosseno já calculados. Reutiliza memória em vez de criar arrays.
function projectParticle(p,j,c,s,out){
 let x,y;
 if(j===0){x=p.r*c;y=p.r*s*.2}
 else{const k=s<0?1:1.15;x=p.rl*k*c;y=p.rl*k*s*(s<0?1:.85)}
 out[0]=cx+x*ct-y*st;out[1]=cy+x*st+y*ct;
}
const particleHead=new Float64Array(2),particleTail=new Float64Array(2);
// Mesmas órbitas e cores; calcula cada seno/cosseno uma vez e só integra molas ativas.
function pass(front,frame){
 const count=EFFECT_QUALITY[qualityLevel].count;
 const steps=Math.max(1,Math.ceil(frame)),dt=frame/steps,damping=Math.pow(.9,dt);
 for(let index=0;index<count;index++){
  const p=ps[index],s=p.sin;if((s>=0)!==front)continue;
  const dop=.65+.35*(-p.cos*.5+.5);
  const tailCos=p.cos*p.tailCos+s*p.tailSin,tailSin=s*p.tailCos-p.cos*p.tailSin;
  ctx.strokeStyle=LUT[p.ci];ctx.lineWidth=p.w;
  for(let j=0;j<2;j++){
   projectParticle(p,j,p.cos,s,particleHead);projectParticle(p,j,tailCos,tailSin,particleTail);
   const q=p.q,o=j*4;
   let fx=0,fy=0;
   if(!holeFrozen&&mx>-1e3&&!reduced.matches){
    const dx=particleHead[0]-mx,dy=particleHead[1]-my,d2=dx*dx+dy*dy;
    if(d2<RAD*RAD&&d2>1){const d=Math.sqrt(d2),f=(1-d/RAD)**2*2.6;fx=dx/d*f;fy=dy/d*f;}
   }
   if(!holeFrozen&&(fx||fy||q[o]||q[o+1]||q[o+2]||q[o+3])){
    // Subpassos mantêm o retorno elástico na mesma velocidade quando o FPS muda.
    for(let n=0;n<steps;n++){
     q[o+2]+=fx*dt;q[o+3]+=fy*dt;q[o]+=q[o+2]*dt;q[o+1]+=q[o+3]*dt;
     q[o+2]=(q[o+2]-q[o]*.018*dt)*damping;q[o+3]=(q[o+3]-q[o+1]*.018*dt)*damping;
    }
    if(!fx&&!fy&&Math.abs(q[o])+Math.abs(q[o+1])+Math.abs(q[o+2])+Math.abs(q[o+3])<.02)q.fill(0,o,o+4);
   }
   ctx.globalAlpha=Math.min(1,p.al*dop*(j?(s<0?.95:.32):1)*th.base*1.6);
   ctx.beginPath();ctx.moveTo(particleTail[0]+q[o],particleTail[1]+q[o+1]);ctx.lineTo(particleHead[0]+q[o],particleHead[1]+q[o+1]);ctx.stroke();
  }
 }
}
let holeTime=0;
// Atualiza rotação pelo tempo e compõe: fundo, disco atrás, horizonte, disco à frente.
function drawHole(t){
 applyHoleCanvasSize();
 const frame=holeFrozen?0:Math.min(3,Math.max(0,(t-holeTime)/16.667));holeTime=t;
 holeDirty=false;
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
 ctx.globalAlpha=1;
 if(!holeGlow){holeGlow=ctx.createRadialGradient(cx,cy,R,cx,cy,R*7);holeGlow.addColorStop(0,th.glow);holeGlow.addColorStop(1,'rgba(0,0,0,0)');}
 ctx.fillStyle=holeGlow;ctx.fillRect(0,0,W,H);
 for(let i=0;i<EFFECT_QUALITY[qualityLevel].count;i++){const p=ps[i];if(!holeFrozen&&!reduced.matches)p.a+=p.v*frame;p.cos=Math.cos(p.a);p.sin=Math.sin(p.a);}
 ctx.lineCap='round';
 ctx.globalCompositeOperation=th.add?'lighter':'source-over';
 pass(false,frame);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.fillStyle=th.hole;ctx.beginPath();ctx.arc(cx,cy,R,0,6.283);ctx.fill();
 ctx.strokeStyle=th.ring;ctx.lineWidth=1.4;ctx.shadowColor=th.ring;ctx.shadowBlur=14;ctx.globalAlpha=.85;
 ctx.beginPath();ctx.arc(cx,cy,R*1.01,0,6.283);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;
 ctx.globalCompositeOperation=th.add?'lighter':'source-over';
 pass(true,frame);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;

}




// Converte o valor editado em endereço; aceita https://, domínio sem protocolo e email.
function normalizeLink(value){
 const raw=String(value||'').trim();
 if(!raw)return '';
 if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))return 'mailto:'+raw;
 if(/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(raw))return raw;
 const candidate=/^[\w.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(raw)?'https://'+raw:raw;
 try{const url=new URL(candidate);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}
}
// Aplica href real. Um campo vazio fica desativado, sem navegar para um endereço fictício.
function configureLink(a,value){
 const url=normalizeLink(value);
 if(url){
  a.href=url;a.removeAttribute('aria-disabled');a.removeAttribute('title');
  if(/^https?:/i.test(url)){a.target='_blank';a.rel='noopener noreferrer';}
 }else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title=value?'Confira o endereço na área de edição':'Link a adicionar';}
}
// data-link aponta para a configuração. URLs diretas antigas também são aceitas.
document.querySelectorAll('[data-link]').forEach(a=>configureLink(a,PORTFOLIO_LINKS[a.dataset.link]||a.getAttribute('href')||normalizeLink(a.dataset.link)));

// Email público: apenas link e cópia, sem formulário ou envio de dados.
const contactRecipient=String(PORTFOLIO_LINKS.email||'').replace(/^mailto:/i,'').trim();
const emailLink=document.getElementById('contact-address');
const contactReady=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactRecipient);
emailLink.textContent=contactReady?contactRecipient:'Email indisponível';
if(contactReady)emailLink.href='mailto:'+contactRecipient;else emailLink.removeAttribute('href');
document.getElementById('copy-email').disabled=!contactReady;
let copyNoticeTimer;
document.getElementById('copy-email').onclick=async()=>{
 const status=document.getElementById('copy-status');clearTimeout(copyNoticeTimer);let copied=false;
 if(!contactReady){status.textContent='Email não configurado.';return;}
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(contactRecipient);copied=true}}catch{}
 if(!copied){
  const text=document.createElement('textarea');text.value=contactRecipient;text.setAttribute('readonly','');text.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(text);
  const focused=document.activeElement;text.select();text.setSelectionRange(0,text.value.length);
  try{copied=document.execCommand('copy')}catch{}text.remove();focused?.focus({preventScroll:true});
 }
 status.textContent=copied?'Email copiado!':'Não foi possível copiar automaticamente. Selecione o email para copiar.';
 copyNoticeTimer=setTimeout(()=>{status.textContent=''},copied?3000:7000);
};

mountFolder(document.getElementById('archive'),'projects',PROJECTS);
mountFolder(document.getElementById('archive'),'codes',CODES);
mountFolder(document.getElementById('certificate-archive'),'certificates',CERTIFICATES);
// Acessibilidade: desativa efeitos intensos quando o sistema pede movimento reduzido.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
// Uma camada de estrelas acompanha a página inteira, sem repetir o disco.
const sky=document.getElementById('starfield'),skyCtx=sky.getContext('2d');
let skyW=0,skyH=0,skyScale=0,skyStars=[];
// Recria estrelas apenas quando o tamanho da janela muda.
function resizeSky(){
 const d=Math.min(devicePixelRatio||1,touchDevice?1:2,4096/innerWidth,4096/innerHeight);
 if(skyW===innerWidth&&skyH===innerHeight&&d===skyScale)return;
 skyScale=d;skyW=innerWidth;skyH=innerHeight;
 sky.width=skyW*d;sky.height=skyH*d;skyCtx.setTransform(d,0,0,d,0,0);
 if(!skyStars.length)skyStars=Array.from({length:Math.min(850,Math.round(skyW*skyH/6500))},()=>({u:Math.random(),v:Math.random(),r:Math.random()*1.1+.3,phase:Math.random()*6.28}));
 for(const star of skyStars){star.x=star.u*skyW;star.y=star.v*skyH;}
 paintSky(0);
}
// Brilho suave das estrelas, independente do canvas do buraco negro.
function paintSky(time){
 skyCtx.clearRect(0,0,skyW,skyH);
 // Lilás mais profundo e maior opacidade no claro, para destacar no fundo creme.
 // A paleta e a intensidade do modo escuro permanecem as mesmas.
 const light=th===T.pastel;
 skyCtx.fillStyle=th.star;
 for(const s of skyStars){
  const shimmer=.5+.5*Math.sin(time/2400+s.phase);
  skyCtx.globalAlpha=reduced.matches?(light?.72:.5):(light?.55+.3*shimmer:.3+.35*shimmer);
  skyCtx.beginPath();skyCtx.arc(s.x,s.y,s.r*(light?1.15:1),0,Math.PI*2);skyCtx.fill();
 }
 skyCtx.globalAlpha=1;
}
let skyLayoutDirty=true;addEventListener('resize',()=>{skyLayoutDirty=true});
// A faixa de blur é composta pelo CSS. A rolagem só precisa liberar o hover.
addEventListener('scroll',resetHoverEffects,{passive:true});
addEventListener('resize',()=>{nameEffects.forEach(s=>{s.layoutDirty=true});resetHoverEffects()});
// Desenhos SVG do cursor em cada seção.
const S={
 hole:`<circle cx="28" cy="28" r="9" fill="currentColor" opacity=".25"/><circle cx="28" cy="28" r="7" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><ellipse class="spin" cx="28" cy="28" rx="24" ry="7" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/>`,
 orbit:`<circle cx="28" cy="28" r="3" fill="currentColor"/><g class="spin"><ellipse cx="28" cy="28" rx="22" ry="9" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/><circle cx="50" cy="28" r="3.5" fill="currentColor"/></g><g class="spin2"><ellipse cx="28" cy="28" rx="12" ry="22" fill="none" stroke="currentColor" stroke-width="1" opacity=".35"/></g>`,
 star:`<path class="spin" d="M28 4 L32 24 L52 28 L32 32 L28 52 L24 32 L4 28 L24 24 Z" fill="currentColor" opacity=".9"/><circle cx="28" cy="28" r="3" fill="var(--bg)"/>`,
 wave:`<circle cx="28" cy="28" r="4" fill="currentColor"/><circle class="pl" cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-width="2"/><circle class="pl" style="animation-delay:.8s" cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-width="2"/>`,
 spiral:`<path class="spin" d="M28 28 m0 0 c0-3 4-4 6-2 c3 3 0 9-6 9 c-8 0-11-9-6-15 c7-8 20-3 20 8 c0 13-18 18-26 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`
};
// Resolve o alvo sob o ponteiro em cada quadro, inclusive após rolagem sem mousemove.
const cur=document.body.appendChild(Object.assign(document.createElement('div'),{id:'cur'}));
cur.setAttribute('aria-hidden','true');
let pointerX=-100,pointerY=-100,locked=null,lastMove=0,cursorShape='',pointerInside=false;
// CURSOR: mantém as formas montadas e faz uma passagem suave entre elas.
// Não troca innerHTML durante o uso: preserva o desenho anterior durante a transição.
cur.innerHTML=Object.entries(S).map(([name,shape])=>`<svg class="cursor-shape" data-shape="${name}" viewBox="0 0 56 56">${shape}</svg>`).join('')+
 '<span class="cursor-core"></span><svg class="cursor-embrace" preserveAspectRatio="none"><rect class="embrace-base" x="4" y="4"/><rect class="embrace-flow" x="4" y="4" pathLength="100"/><rect class="embrace-flow second" x="4" y="4" pathLength="100"/></svg>';
const cursorLayers=[...cur.querySelectorAll('[data-shape]')];
let cursorX=null,cursorY=null;
function shapeCursor(name){
 const next=Object.hasOwn(S,name)?name:'hole';
 if(next===cursorShape)return;
 cursorShape=next;
 cursorLayers.forEach(layer=>layer.classList.toggle('is-active',layer.dataset.shape===next));
}
shapeCursor('hole');
if(fine.matches){
 cur.style.display='block';cur.style.opacity='0';
 // Limites reais da janela, perda de foco e troca de aba encerram o efeito.
 const hideCursor=()=>{pointerInside=false;cursorX=cursorY=null;locked=null;cur.style.opacity='0';cur.classList.remove('locked','pressed')};
 const enterCursor=e=>{
  if(e.pointerType==='touch')return;
  if(e.clientX<0||e.clientY<0||e.clientX>=innerWidth||e.clientY>=innerHeight){hideCursor();return}
  pointerX=e.clientX;pointerY=e.clientY;lastMove=performance.now();
  if(!pointerInside){cursorX=pointerX;cursorY=pointerY;cur.style.left=pointerX+'px';cur.style.top=pointerY+'px'}
  pointerInside=true;cur.style.opacity='1';
 };
 addEventListener('pointermove',enterCursor);
 document.documentElement.addEventListener('pointerenter',enterCursor);
 document.documentElement.addEventListener('pointerleave',hideCursor);
 document.addEventListener('mouseleave',hideCursor);
 addEventListener('pointerout',e=>{if(!e.relatedTarget)hideCursor()});
 addEventListener('blur',hideCursor);
 addEventListener('pagehide',hideCursor);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hideCursor()});
 addEventListener('pointerdown',()=>cur.classList.add('pressed'));
 addEventListener('pointerup',releaseCursor);
 addEventListener('pointercancel',releaseCursor);
 addEventListener('blur',releaseCursor);
}
// Soltar, cancelar ou sair da janela sempre libera a animação do cursor.
function releaseCursor(){cur.classList.remove('pressed')}
let pointerHover=null;
function updateCursor(time){
 if(!pointerInside){pointerHover?.classList.remove('pointer-hover');pointerHover=null;return;}
 const hit=document.elementFromPoint(pointerX,pointerY);
 // Recalcula o hover durante a rolagem, mesmo sem novos eventos de movimento.
 const hovered=hit?.closest('.card,.tool-tile');
 if(hovered!==pointerHover){pointerHover?.classList.remove('pointer-hover');pointerHover=hovered;pointerHover?.classList.add('pointer-hover')}
 locked=hit?.closest('a[href],button:not(:disabled),[role="button"]');
 // O cartão continua clicável, mas não muda o cursor para um contorno gigante.
 if(hit?.closest('.glass-gf'))locked=null;
 if(locked?.matches('.project-title-link,.archive-folder,.archive-card'))locked=null;
 const region=hit?.closest('[data-cursor]');
 // Parado, o cursor assume o átomo; em movimento mantém as formas originais por seção.
 const sheet=hit?.closest('.archive-cursor .archive-card:not(.glass-empty),.archive-cursor .project-zoom');
 if(sheet)locked=null;
 shapeCursor(locked||sheet?'spiral':time-lastMove>850?'orbit':region?.dataset.cursor||'hole');
 cur.classList.toggle('locked',!!locked);
 cur.classList.toggle('menu-target',!!locked?.closest('#menu'));
 let r=locked?.getBoundingClientRect();
 // No celular, mantém a área de toque de 44px, mas o contorno fica compacto como no desktop.
 if(r&&locked.closest('#menu')&&innerWidth<=700){const height=28;r={left:r.left,top:r.top+(r.height-height)/2,width:r.width,height};}
 const w=r?r.width+18:56,h=r?r.height+18:56;
 // Aproxima o cursor do botão suavemente, em vez de saltar para o centro dele.
 const targetX=r?r.left+r.width/2:pointerX,targetY=r?r.top+r.height/2:pointerY;
 const ease=reduced.matches?1:.38;
 cursorX=cursorX===null?targetX:cursorX+(targetX-cursorX)*ease;
 cursorY=cursorY===null?targetY:cursorY+(targetY-cursorY)*ease;
 cur.style.left=cursorX+'px';cur.style.top=cursorY+'px';cur.style.width=w+'px';cur.style.height=h+'px';
 // Largura/altura dos contornos seguem o tamanho animado do contêiner via CSS.
 if(r)cur.querySelectorAll('rect').forEach(rect=>rect.setAttribute('rx',Math.min(h/2,16)));
}

// Letras vetoriais no título e subtítulo: deformação suave, sem rasterização ou pixels.
const elasticEffects=[];
function setupElastic(el){
 const text=el.textContent;el.setAttribute('aria-label',text);el.textContent='';
 const letters=[...text].map(char=>{const span=document.createElement('span');span.textContent=char===' '?'\u00a0':char;span.setAttribute('aria-hidden','true');el.appendChild(span);return {span,x:0,y:0,scale:1};});
 const state={el,letters,x:-9999,y:-9999,dirty:false};observeScene(el);
 el.addEventListener('pointermove',e=>{if(!fine.matches)return;state.x=e.clientX;state.y=e.clientY;state.dirty=true;});
 el.addEventListener('pointerleave',()=>{state.x=state.y=-9999;state.dirty=true});elasticEffects.push(state);
}
function updateElastic(){
 for(const s of elasticEffects){
  if(!s.dirty)continue;
  if(!visibleScenes.has(s.el)||reduced.matches){
   for(const l of s.letters){l.x=l.y=0;l.scale=1;l.span.style.transform='none';}s.dirty=false;continue;
  }
  let settling=false;
  const rects=s.letters.map(l=>l.span.getBoundingClientRect());
  for(const [index,l] of s.letters.entries()){
   const r=rects[index],dx=r.left+r.width/2-l.x-s.x,dy=r.top+r.height/2-l.y-s.y;
   const radius=s.el.tagName==='H1'?90:60,influence=reduced.matches?0:Math.max(0,1-Math.hypot(dx,dy)/radius);
   l.x+=((dx<0?-1:1)*influence*7-l.x)*.16;l.y+=(-influence*5-l.y)*.16;l.scale+=(1+influence*.28-l.scale)*.16;
   if(Math.abs(l.x)+Math.abs(l.y)+Math.abs(l.scale-1)>.01)settling=true;
   else{l.x=l.y=0;l.scale=1;}
   l.span.style.transform=`translate(${l.x}px,${l.y}px) scale(${1+(l.scale-1)*.3},${l.scale})`;
  }
  s.dirty=settling;
 }
}
// Rodapé denso, com tipografia pesada e deformação elástica dos pontos.
const nameEffects=[];
function setupName(el){
 const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
 const source=document.createElement('canvas'),sc=source.getContext('2d',{willReadFrequently:true});
 const state={el,canvas,ctx,points:[],x:-9999,y:-9999,w:0,h:0,dirty:true,lastPaint:0,theme:null,color:null};observeScene(el);
 // Reserva margem real no canvas para os pontos não baterem em uma borda invisível.
 function build(){
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,touchDevice?1.25:2,4096/(w+192),4096/(h+192));
  if(state.w===w&&state.h===h&&state.scale===d)return;
  state.scale=d;
  const rect=el.getBoundingClientRect();
  const pad=Math.max(0,Math.min(96,rect.left-6,innerWidth-rect.right-6));
  const inset=Math.min(45,w*.06);
  state.w=w;state.h=h;state.pad=pad;state.maxForce=Math.max(0,Math.min(60,w*.08,(pad+inset-8)/1.3));
  canvas.width=(w+2*pad)*d;canvas.height=(h+2*pad)*d;
  canvas.style.width=(w+2*pad)+'px';canvas.style.height=(h+2*pad)+'px';
  canvas.style.left=-pad+'px';canvas.style.top=-pad+'px';
  ctx.setTransform(d,0,0,d,pad*d,pad*d);source.width=w;source.height=h;
  let size=h*.85;sc.font=`900 ${size}px Arial, sans-serif`;
  size*=Math.min(1,(w-2*inset)/sc.measureText('Elton Silva').width);sc.font=`900 ${size}px Arial, sans-serif`;
  sc.textAlign='center';sc.textBaseline='middle';sc.fillStyle='#fff';sc.strokeStyle='#fff';sc.lineWidth=size*.025;sc.lineJoin='round';
  sc.strokeText('Elton Silva',w/2,h*.52);sc.fillText('Elton Silva',w/2,h*.52);
  const data=sc.getImageData(0,0,w,h).data,step=touchDevice?Math.max(3,Math.ceil(Math.sqrt(w*h/6500))):(w<600?3:5);state.step=step;state.points=[];
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step)if(data[(y*w+x)*4+3]>110)state.points.push({x,y,px:x,py:y,vx:0,vy:0});
  el.classList.add('ready');state.dirty=true;
 }
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();state.x=e.clientX-r.left;state.y=e.clientY-r.top;state.dirty=true;});
 el.addEventListener('pointerdown',e=>{const r=el.getBoundingClientRect();state.x=e.clientX-r.left;state.y=e.clientY-r.top;state.dirty=true},{passive:true});
 for(const event of ['pointerup','pointercancel','pointerleave'])el.addEventListener(event,()=>{state.x=state.y=-9999;state.dirty=true});
 new ResizeObserver(()=>{state.layoutDirty=true}).observe(el);state.layoutDirty=true;state.build=build;nameEffects.push(state);
}
function paintName(s,time=performance.now()){
 // Mesmo tempo de resposta em 30/60 FPS; não acumula saltos ao retornar à tela.
 const frame=s.lastPaint?Math.min(2.5,Math.max(.5,(time-s.lastPaint)/16.667)):1;
 s.lastPaint=time;
 const steps=Math.ceil(frame),dt=frame/steps,damping=Math.pow(.78,dt);
 const {ctx,w,h,pad}=s;ctx.clearRect(-pad,-pad,w+2*pad,h+2*pad);
 // A variável de tema muda imediatamente, sem capturar a cor intermediária da transição do body.
 const theme=document.documentElement.dataset.t||'preto';
 if(s.theme!==theme){s.theme=theme;s.color=getComputedStyle(document.documentElement).getPropertyValue('--fg').trim();}
 ctx.fillStyle=s.color;
 const radius=Math.min(125,w*.18),radiusSquared=radius*radius,dotRadius=s.step*.43;let moving=false;
 ctx.beginPath();
 for(const p of s.points){
  const dx=p.x-s.x,dy=p.y-s.y,distanceSquared=dx*dx+dy*dy;let tx=p.x,ty=p.y;
  // Só calcula raiz nos pontos realmente próximos ao dedo. Sem trigonometria por ponto.
  if(!reduced.matches&&distanceSquared<radiusSquared){const dist=Math.sqrt(distanceSquared),force=(1-dist/radius)**2*s.maxForce;tx+=dist>.01?dx/dist*force:force;ty+=dist>.01?dy/dist*force:0;}
  if(tx!==p.px||ty!==p.py||p.vx||p.vy)for(let n=0;n<steps;n++){
   p.vx=(p.vx+(tx-p.px)*.06*dt)*damping;p.vy=(p.vy+(ty-p.py)*.06*dt)*damping;p.px+=p.vx*dt;p.py+=p.vy*dt;
  }
  if(Math.abs(p.px-tx)+Math.abs(p.py-ty)+Math.abs(p.vx)+Math.abs(p.vy)>.03)moving=true;
  else{p.px=tx;p.py=ty;p.vx=p.vy=0;}
  // Um único preenchimento para os pontos, sem milhares de chamadas separadas.
  ctx.moveTo(p.px+dotRadius,p.py);ctx.arc(p.px,p.py,dotRadius,0,Math.PI*2);
 }
 ctx.fill();s.dirty=moving;
}

// Zera a interação ao rolar/redimensionar/sair da janela. As molas retornam à posição original.
// Uma nova movimentação do mouse reativa a interação no local correto.
function resetHoverEffects(){
 mx=my=-9999;
 for(const s of nameEffects){if(s.x!==-9999)s.dirty=true;s.x=s.y=-9999;}
 for(const s of elasticEffects){if(s.x!==-9999)s.dirty=true;s.x=s.y=-9999;}
}
addEventListener('blur',resetHoverEffects);
document.addEventListener('mouseleave',resetHoverEffects);
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetHoverEffects();releaseCursor()}});

// Aguarda fontes para medir corretamente os textos antes de montar os efeitos.
function startScenes(){
 document.querySelectorAll('.name-effect').forEach(setupName);
 document.querySelectorAll('.elastic-text').forEach(setupElastic);
 resumeScenes();
}
// Atualiza a assinatura e as estrelas quando o tema muda.
new MutationObserver(()=>{nameEffects.forEach(s=>{s.dirty=true});holeGlow=null;holeDirty=true;paintSky(0)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-t']});
let lastSky=0,lastHolePaint=0,lastUI=0,animationFrame=0;
// Limita o trabalho pesado, sem prender a rolagem e os controles ao FPS do buraco negro.
function interactions(time){
 if(document.hidden){animationFrame=0;return;}
 if(skyLayoutDirty){skyLayoutDirty=false;resizeSky();}
 if(!reduced.matches&&time-lastSky>=(fine.matches?50:80)){paintSky(time);lastSky=time;}
 if(time-lastUI>=15){
  if(fine.matches)updateCursor(time);
  updateElastic();
  for(const s of nameEffects)if(visibleScenes.has(s.el)){
   if(s.layoutDirty){s.layoutDirty=false;s.build();}
   if(s.w&&s.dirty&&time-s.lastPaint>=(touchDevice?32:15))paintName(s,time);
  }
  lastUI=time;
 }
 if(visibleScenes.has(hero)){
  if(holeLayoutDirty){holeLayoutDirty=false;init();}
  const interval=1000/EFFECT_QUALITY[qualityLevel].fps,elapsed=time-lastHolePaint;
  if(((!holeFrozen&&!reduced.matches)||holeDirty)&&elapsed>=interval-.5){
   const actualInterval=time-holeTime,started=performance.now();drawHole(time);
   sampleQuality(performance.now()-started,actualInterval,time);
   // Com a tolerância de tempo, elapsed pode ser um pouco menor que interval.
   // Não reutiliza o prazo anterior nesse caso, evitando quadros irregulares.
   lastHolePaint=time-(Math.max(0,elapsed-interval)%interval);
  }
 }else{holeTime=time;lastHolePaint=time;resetQualitySample();resetSevereSample();severeWindows=0;}
 animationFrame=requestAnimationFrame(interactions);
}
// Uma aba em segundo plano não mantém o loop ativo. Ao voltar, não acumula um salto na órbita.
addEventListener('visibilitychange',()=>{
 cancelAnimationFrame(animationFrame);animationFrame=0;
 holeTime=performance.now();lastHolePaint=holeTime;resetQualitySample();resetSevereSample();severeWindows=0;
 resumeScenes();
});
reduced.addEventListener('change',()=>{resetHoverEffects();holeDirty=true;nameEffects.forEach(s=>s.dirty=true);paintSky(0)});
function resumeScenes(){
 if(!document.hidden&&!document.documentElement.classList.contains('is-loading')&&!animationFrame)
  animationFrame=requestAnimationFrame(interactions);
}
addEventListener('portfolio-ready',startScenes,{once:true});
addEventListener('pagehide',()=>{cancelAnimationFrame(animationFrame);animationFrame=0;});
addEventListener('pageshow',e=>{if(e.persisted)resumeScenes();});

// Só revela a página depois que fontes, prints e efeitos puderem definir o layout final.
// A espera tem limite; arquivos externos indisponíveis não bloqueiam o acesso.
(async function revealLoadedPage(){
 const loaded=document.readyState==='complete'?Promise.resolve():new Promise(resolve=>addEventListener('load',resolve,{once:true}));
 const restoredY=window.portfolioRestoreY||0;
 const images=[...document.querySelectorAll('.project-image')].filter(img=>{
  const r=img.getBoundingClientRect(),top=r.top+scrollY;
  return top<restoredY+innerHeight+200&&top+r.height>restoredY-200;
 }).map(img=>{img.loading='eager';return img.decode?img.decode().catch(()=>{}):Promise.resolve()});
 await Promise.race([Promise.all([loaded,document.fonts.ready,...images]),new Promise(resolve=>setTimeout(resolve,3500))]);
 window.finishPortfolioLoad();
})();

// Sincroniza o tema ao voltar da página de detalhes pelo histórico.
addEventListener('pageshow',()=>{try{const saved=localStorage.getItem('tema3');if(saved&&T[saved])setTheme(saved)}catch{}});
