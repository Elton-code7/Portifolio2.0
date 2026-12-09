// Tema, estrelas e cursor com o mesmo visual do portfólio.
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
 th=T[n];document.documentElement.dataset.t=n==='pastel'?'pastel':'';mkLut();setFav();
 const toggle=document.getElementById('theme-toggle');toggle.setAttribute('aria-label',n==='pastel'?'Ativar tema escuro':'Ativar tema claro');toggle.setAttribute('aria-pressed',String(n==='pastel'));
 try{localStorage.setItem('tema3',n)}catch(e){}
}
document.getElementById('theme-toggle').addEventListener('click',()=>setTheme(th===T.preto?'pastel':'preto'));
mkLut();
const requestedTheme=new URLSearchParams(location.search).get('tema');
if(requestedTheme==='pastel'||requestedTheme==='preto')setTheme(requestedTheme);
else try{const s=localStorage.getItem('tema3');setTheme(s&&T[s]?s:'preto')}catch(e){setTheme('preto')}


const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
// Uma camada de estrelas acompanha a página inteira, sem repetir o disco.
const sky=document.getElementById('starfield'),skyCtx=sky.getContext('2d');
let skyW=0,skyH=0,skyStars=[];
// Recria estrelas apenas quando o tamanho da janela muda.
function resizeSky(){
 const d=Math.min(devicePixelRatio||1,2,4096/innerWidth,4096/innerHeight);skyW=innerWidth;skyH=innerHeight;
 sky.width=skyW*d;sky.height=skyH*d;skyCtx.setTransform(d,0,0,d,0,0);
 skyStars=Array.from({length:Math.min(850,Math.round(skyW*skyH/6500))},()=>({x:Math.random()*skyW,y:Math.random()*skyH,r:Math.random()*1.1+.3,phase:Math.random()*6.28}));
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
resizeSky();addEventListener('resize',resizeSky);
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
function updateCursor(time){
 if(!pointerInside)return;
 const hit=document.elementFromPoint(pointerX,pointerY);
 locked=hit?.closest('a[href],button:not(:disabled),[role="button"]');
 const region=hit?.closest('[data-cursor]');
 // Parado, o cursor assume o átomo; em movimento mantém as formas originais por seção.
 shapeCursor(locked?'spiral':time-lastMove>850?'orbit':region?.dataset.cursor||'hole');
 cur.classList.toggle('locked',!!locked);
 const r=locked?.getBoundingClientRect(),w=r?r.width+18:56,h=r?r.height+18:56;
 // Aproxima o cursor do botão suavemente, em vez de saltar para o centro dele.
 const targetX=r?r.left+r.width/2:pointerX,targetY=r?r.top+r.height/2:pointerY;
 const ease=reduced.matches?1:.38;
 cursorX=cursorX===null?targetX:cursorX+(targetX-cursorX)*ease;
 cursorY=cursorY===null?targetY:cursorY+(targetY-cursorY)*ease;
 cur.style.left=cursorX+'px';cur.style.top=cursorY+'px';cur.style.width=w+'px';cur.style.height=h+'px';
 // Largura/altura dos contornos seguem o tamanho animado do contêiner via CSS.
 if(r)cur.querySelectorAll('rect').forEach(rect=>rect.setAttribute('rx',Math.min(h/2,16)));
}


// Lightbox acessível: o dialog mantém o foco dentro da ampliação e aceita Escape.
const imageViewer=document.getElementById('image-viewer'),imageFull=document.getElementById('image-full');
function openProjectImage(src,alt){
 imageFull.src=src;imageFull.alt=alt;
 imageViewer.showModal();document.body.classList.add('image-is-open');
 // Mantém o cursor na camada superior do dialog, sem alterar o restante do site.
 imageViewer.appendChild(cur);
}
document.getElementById('image-close').addEventListener('click',()=>imageViewer.close());
imageViewer.addEventListener('click',event=>{if(event.target===imageViewer)imageViewer.close()});
imageViewer.addEventListener('close',()=>{document.body.classList.remove('image-is-open');document.body.appendChild(cur);imageFull.removeAttribute('src')});

// DETALHES: encontra o projeto pelo id da URL. Edite o conteúdo em conteudo.js.
const projectId=new URLSearchParams(location.search).get('id')||decodeURIComponent(location.hash.slice(1));
const project=PROJECTS.find(item=>item.id===projectId&&item.published!==false);
const home=PORTFOLIO_HOME+'#projetos';
// Retorna à entrada anterior quando os detalhes vieram da página inicial.
// Links diretos usam replace para não criar um ciclo projeto → início → projeto.
function returnToPortfolio(event, destination, restorePrevious=false){
 if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 let fromHome=false;
 try{
  const ref=new URL(document.referrer),target=new URL(PORTFOLIO_HOME,location.href);
  const directory=new URL('./',target);
  fromHome=ref.origin===target.origin&&[target.pathname,directory.pathname,directory.pathname+'index.html'].includes(ref.pathname);
 }catch{}
 if(restorePrevious&&fromHome&&history.length>1)history.back();
 else location.replace(destination);
}
document.querySelectorAll('[data-back]').forEach(a=>{a.href=home;a.addEventListener('click',e=>returnToPortfolio(e,home,true))});
document.querySelector('.logo').href=PORTFOLIO_HOME+'#inicio';
document.querySelector('.logo').addEventListener('click',e=>returnToPortfolio(e,home,true));
function externalLink(value,label){
 try{const url=new URL(value);if(!['https:','http:'].includes(url.protocol))return null;
 const a=document.createElement('a');a.className='icon-link';a.href=url.href;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}
}
if(!project){
 document.title='Projeto não encontrado — ES';document.getElementById('project-title').textContent='Projeto não encontrado';
 document.getElementById('project-summary').textContent='Esse endereço não corresponde a um projeto. Volte ao portfólio para escolher outro.';
 document.getElementById('project-figure').hidden=true;
}else{
 document.title=project.title+' — ES';
 document.getElementById('project-title').textContent=project.title;
 document.getElementById('project-summary').textContent=project.description;
 const actions=document.getElementById('project-links');
 for(const [key,label] of [['site','Visitar site'],['github','Ver código no GitHub']]){const a=externalLink(project[key],label);if(a)actions.appendChild(a);}
 const figure=document.getElementById('project-figure');
 if(project.image){
  const link=document.createElement('a'),img=document.createElement('img'),caption=document.createElement('figcaption');
  link.href=project.image;link.setAttribute('aria-label','Ampliar imagem de '+project.title);
  link.addEventListener('click',event=>{event.preventDefault();openProjectImage(project.image,project.imageAlt||project.title)});
  img.src=project.image;img.alt=project.imageAlt||'Captura de tela de '+project.title;img.decoding='async';img.fetchPriority='high';
  if(project.imageWidth&&project.imageHeight){img.width=project.imageWidth;img.height=project.imageHeight;}
  caption.textContent='Clique na imagem para ampliar.';link.appendChild(img);figure.append(link,caption);
  img.addEventListener('error',()=>{link.remove();caption.textContent='A imagem deste projeto não está disponível.';},{once:true});
 }else figure.hidden=true;
 const body=document.getElementById('project-body');
 const details=project.details?.length?project.details:[{heading:'Sobre o projeto',text:'Mais detalhes sobre este projeto serão adicionados em breve.'}];
 for(const item of details){const section=document.createElement('section'),heading=document.createElement('h2'),text=document.createElement('p');heading.textContent=item.heading;text.textContent=item.text;section.append(heading,text);body.appendChild(section);}
 const list=document.createElement('ul');
 list.className='project-tech';
 for(const technology of project.technologies||[]){
  const name=typeof technology==='string'?technology:technology?.name;
  if(!name?.trim())continue;
  const item=document.createElement('li');
  if(technology.icon){
   const icon=document.createElement('img');
   icon.alt='';icon.width=24;icon.height=24;icon.loading='lazy';
   icon.addEventListener('error',()=>icon.remove(),{once:true});
   icon.src=technology.icon;item.append(icon);
  }
  item.append(name);list.append(item);
 }
 if(list.childElementCount){
  const section=document.createElement('section'),heading=document.createElement('h2');
  heading.textContent='Tecnologias';section.append(heading,list);body.append(section);
 }
}
// Anima somente estrelas e cursor; a página de leitura não carrega o buraco negro nem partículas.
let lastFrame=0,lastStar=0,frameId=0;
function detailFrame(time){
 if(document.hidden){frameId=0;return;}
 if(time-lastFrame>15){if(fine.matches)updateCursor(time);lastFrame=time;}
 if(!reduced.matches&&time-lastStar>40){paintSky(time);lastStar=time;}
 frameId=requestAnimationFrame(detailFrame);
}
new MutationObserver(()=>paintSky(0)).observe(document.documentElement,{attributes:true,attributeFilter:['data-t']});
addEventListener('visibilitychange',()=>{cancelAnimationFrame(frameId);if(!document.hidden)frameId=requestAnimationFrame(detailFrame)});
addEventListener('pageshow',()=>{try{const saved=localStorage.getItem('tema3');if(saved&&T[saved])setTheme(saved);}catch{}});
frameId=requestAnimationFrame(detailFrame);

