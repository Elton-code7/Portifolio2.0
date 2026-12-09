// Executado em worker apenas quando o formato precisa de conversão.

onmessage=async({data:file})=>{
 try{
  // Aproveita codecs do próprio navegador antes de carregar o conversor maior.
  try{
   const bitmap=await createImageBitmap(file);
   try{
    const canvas=new OffscreenCanvas(bitmap.width,bitmap.height);
    canvas.getContext('2d').drawImage(bitmap,0,0);
    postMessage(await canvas.convertToBlob({type:'image/png'}));return;
   }finally{bitmap.close()}
  }catch{}
  const {initializeImageMagick,ImageMagick,MagickFormat,ResourceLimits}=await import('./magick.mjs');
  await initializeImageMagick(new URL('magick.wasm',import.meta.url));
  ResourceLimits.memory=192n*1024n*1024n;ResourceLimits.width=16384n;ResourceLimits.height=16384n;
  ResourceLimits.time=25n;ResourceLimits.disk=0n;
  ImageMagick.read(new Uint8Array(await file.arrayBuffer()),image=>{
   image.autoOrient();
   image.write(MagickFormat.Png,bytes=>postMessage(new Blob([new Uint8Array(bytes)],{type:'image/png'})));
  });
 }catch{postMessage(null)}
};
