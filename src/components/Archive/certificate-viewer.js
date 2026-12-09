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
