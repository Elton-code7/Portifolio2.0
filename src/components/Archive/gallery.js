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
