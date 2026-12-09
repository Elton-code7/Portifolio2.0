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
