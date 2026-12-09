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
