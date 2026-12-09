import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const P=vm.runInNewContext(readFileSync('src/services/content-patch.js','utf8')+';ContentPatch');
const source="const TOOLS=[{name:'GitHub',icon:'github.svg',color:'#123456',monochrome:true},{name:'C',icon:'c.svg',color:'#abcdef'},{name:'Java',icon:'java.svg',color:'#abcdef',monochrome:false}]; const ABOUT={lead:'Não alterar'};";
const copy=x=>JSON.parse(JSON.stringify(x)),data=()=>copy(P.parse(source).TOOLS.value);
test('reordena ferramentas sem confundir itens nem remover monochrome de outra ferramenta',()=>{
 const before=data(),after=[before[1],before[2],before[0]];
 const saved=P.parse(P.patch(source,{tools:before},{tools:after},['tools']));assert.deepEqual(copy(saved.TOOLS.value),after);assert.equal(saved.ABOUT.value.lead,'Não alterar');
});
test('editar, duplicar, excluir, trocar ícone e alternar monochrome preserva a lista correta',()=>{
 for(const edit of [a=>a[1].monochrome=true,a=>a[0].monochrome=false,a=>a[1].icon='assets/tools/new.svg',a=>a[1].name='C language',a=>a.push(copy(a[0])),a=>a.splice(0,1),a=>a.splice(0)]){
  const before=data(),after=copy(before);edit(after);const saved=P.parse(P.patch(source,{tools:before},{tools:after},['tools']));assert.deepEqual(copy(saved.TOOLS.value),after);
 }
});
test('normalização de false e ausente não gera conflito; edição concorrente continua protegida',()=>{
 const before=data().map(t=>({...t,monochrome:!!t.monochrome})),after=[before[2],before[0],before[1]];
 assert.doesNotThrow(()=>P.patch(source,{tools:before},{tools:after},['tools']));
 assert.throws(()=>P.patch(source.replace("name:'C'","name:'Alterado'"),{tools:before},{tools:after},['tools']),/Conflito/);
});
test('campos opcionais novos podem ser preenchidos em itens com ID sem falso conflito',()=>{
 const s="const PROJECTS=[{id:'a',title:'A'}];",before={projects:[{id:'a',title:'A',image:''}]},after={projects:[{id:'a',title:'A',image:'new.png'}]};
 assert.equal(P.parse(P.patch(s,before,after,['projects'])).PROJECTS.value[0].image,'new.png');
});
