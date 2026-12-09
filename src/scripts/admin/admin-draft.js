// Rebase de rascunhos: traz campos novos do servidor sem descartar edições locais.
const AdminDraft=(()=>{
 const copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const identity=x=>x?.id||x?.name||x?.institution||x?.heading;
 function merge(base,local,remote){
  if(eq(base,local))return {data:copy(remote),baseline:copy(remote)};
  if(eq(base,remote)||remote===undefined)return {data:copy(local),baseline:copy(base)};
  if(obj(local)&&obj(remote)&&(obj(base)||base===undefined)){
   const data={},baseline={};
   for(const key of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){
    const next=merge(base?.[key],local[key],remote[key]);if(next.data!==undefined)data[key]=next.data;if(next.baseline!==undefined)baseline[key]=next.baseline;
   }return {data,baseline};
  }
  if(Array.isArray(base)&&Array.isArray(local)&&Array.isArray(remote)){
   const stable=base.length===local.length&&base.length===remote.length&&base.every((v,i)=>identity(v)===identity(local[i])&&identity(v)===identity(remote[i]));
   if(stable){const pairs=base.map((v,i)=>merge(v,local[i],remote[i]));return {data:pairs.map(x=>x.data),baseline:pairs.map(x=>x.baseline)}}
   // Estruturas editadas localmente continuam protegidas contra alterações concorrentes.
   // Apenas metadados de tradução novos são incorporados aos itens identificáveis.
   const data=copy(local),baseline=copy(base);
   function hydrate(old,current,fresh){if(!obj(current)||!obj(fresh))return;for(const key of ['_en','_source']){
    if(eq(current[key],old?.[key])&&fresh[key]!==undefined){current[key]=copy(fresh[key]);if(old)old[key]=copy(fresh[key])}
   }for(const key of Object.keys(current))if(Array.isArray(current[key])&&Array.isArray(fresh[key]))current[key].forEach((v,i)=>hydrate(old?.[key]?.[i],v,fresh[key][i]));}
   for(const item of data){const id=identity(item);if(!id)continue;hydrate(baseline.find(x=>identity(x)===id),item,remote.find(x=>identity(x)===id))}
   return {data,baseline};
  }
  return {data:copy(local),baseline:copy(base)}; // O servidor detectará conflito real.
 }
 function legacy(local,remote){
  const data=copy(local);
  function visit(a,b){if(!a||!b)return;if(Array.isArray(a)&&Array.isArray(b)){a.forEach((v,i)=>visit(v,identity(v)?b.find(x=>identity(x)===identity(v)):b[i]));return}if(!obj(a)||!obj(b))return;for(const key of ['_en','_source'])if(a[key]===undefined&&b[key]!==undefined)a[key]=copy(b[key]);for(const key of Object.keys(a))if(!key.startsWith('_')&&typeof a[key]==='object')visit(a[key],b[key]);}
  visit(data,remote);return {data,baseline:copy(data)};
 }
 return {merge,legacy};
})();
