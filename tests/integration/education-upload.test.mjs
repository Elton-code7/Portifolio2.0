import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AdminState} from '../../cloudflare/worker.mjs';
import {ContentPatch} from '../../cloudflare/patch.mjs';
test('logo de formação é enviada junto ao conteúdo na raiz e docs',async()=>{
 const source=readFileSync('src/data/conteudo.js','utf8'),p=ContentPatch.parse(source);
 const before={about:p.ABOUT.value,education:p.EDUCATION.value,tools:p.TOOLS.value,projects:p.PROJECTS.value},after=structuredClone(before);
 after.education=[{institution:'Teste',course:'Curso',period:'2026',logo:'assets/education/teste.svg'}];
 const state=new AdminState({}, {ADMIN_USER:'test',ADMIN_PASSWORD_1:'unique-test-password-1',ADMIN_PASSWORD_2:'unique-test-password-2',TOTP_SECRET:'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',GITHUB_TOKEN:'fixture-only',GITHUB_BRANCH:'main'});
 state.session=async()=>true;state.source=async()=>source;const calls=[];
 state.gh=async(path,method,data)=>{calls.push({path,method,data});if(path==='git/ref/heads/main')return {object:{sha:'old'}};if(path==='git/commits/old')return {tree:{sha:'tree'}};return {sha:'new'}};
 const r=await state.fetch(new Request('https://admin.example/api/content',{method:'POST',headers:{Origin:'https://admin.example'},body:JSON.stringify({before,after,sections:['education'],assets:[{path:'assets/education/teste.svg',content:btoa('<svg xmlns="http://www.w3.org/2000/svg"/>')}]})}));
 assert.equal(r.status,200);
 const tree=calls.find(c=>c.path==='git/trees').data.tree;
 assert.deepEqual(tree.map(e=>e.path),['assets/education/teste.svg','docs/assets/education/teste.svg','src/data/conteudo.js','docs/conteudo.js']);
 assert.equal(ContentPatch.parse(tree[2].content).EDUCATION.value[0].logo,after.education[0].logo);
 assert.deepEqual(ContentPatch.parse(tree[2].content).PROJECTS.value,p.PROJECTS.value);
});
