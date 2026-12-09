import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const patch=vm.runInNewContext(readFileSync('src/services/content-patch.js','utf8')+';ContentPatch');
const admin=readFileSync('src/scripts/admin/admin.js','utf8');
const normalize=vm.runInNewContext(admin.slice(admin.indexOf('function normalizeDraft'),admin.indexOf('const hasCode'))+';normalizeDraft');
test('excluir projeto com campos opcionais ausentes não causa falso conflito',()=>{
 const source="const ABOUT={lead:'Teste',paragraphs:[]}; const EDUCATION=[]; const TOOLS=[]; const PROJECTS=[{id:'primeiro',title:'Primeiro',description:''},{id:'projeto-2',title: '2',description:''}];",nodes=patch.parse(source);
 const before=normalize({about:nodes.ABOUT.value,education:nodes.EDUCATION.value,tools:nodes.TOOLS.value,projects:nodes.PROJECTS.value});
 const after=structuredClone(before);after.projects=after.projects.filter(p=>p.id!=='projeto-2');
 const result=patch.patch(source,before,after,['projects']);
 assert.equal(patch.parse(result).PROJECTS.value.length,before.projects.length-1);
 assert.equal(patch.parse(result).ABOUT.value.lead,nodes.ABOUT.value.lead);
 const changed=source.replace("title: '2'","title: 'Alterado por outra sessão'");
 assert.throws(()=>patch.patch(changed,before,after,['projects']),/Conflito/);
});

test('adicionar projeto preserva a versão atual dos outros itens e detecta ID já utilizado',()=>{
 const before={projects:[{id:'a',title:'A'}]},item={id:'b',title:'B'};
 const after={projects:[...before.projects,item]};
 const source="const PROJECTS=[{id:'a',title:'Editado',extra:true}, /* preservar */ ];";
 const result=patch.patch(source,before,after,['projects']);
 assert.match(result,/extra:true/);assert.match(result,/preservar/);
 assert.equal(patch.parse(result).PROJECTS.value.at(-1).id,'b');
 assert.equal(patch.patch(result,before,after,['projects']),result);
 assert.throws(()=>patch.patch(result,before,{projects:[...before.projects,{...item,title:'Outro'}]},['projects']),/Conflito/);
});

test('excluir todos, repetir o salvamento e recadastrar preserva um projeto adicionado em paralelo',()=>{
 const old={id:'a',title:'A'},extra={id:'c',title:'C'};
 const source='const PROJECTS='+JSON.stringify([old,extra])+';';
 const empty=patch.patch(source,{projects:[old]},{projects:[]},['projects']);
 assert.deepEqual(JSON.parse(JSON.stringify(patch.parse(empty).PROJECTS.value)),[extra]);
 assert.equal(patch.patch(empty,{projects:[old]},{projects:[]},['projects']),empty);
 const restored=patch.patch(empty,{projects:[]},{projects:[old]},['projects']);
 assert.equal(patch.parse(restored).PROJECTS.value[1].id,old.id);
});
