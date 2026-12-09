import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {ContentPatch} from '../../cloudflare/patch.mjs';import {AdminState} from '../../cloudflare/worker.mjs';
test('proficiência é salva separadamente, com observação em português e inglês',async()=>{
 const source=readFileSync('src/data/conteudo.js','utf8'),parsed=ContentPatch.parse(source);
 const before={languages:parsed.LANGUAGES.value},after={languages:{level:'B2',note:'Boa leitura',_en:{note:'Good reading skills'},_source:{note:'Boa leitura'}}};
 const state=new AdminState({}, {ADMIN_USER:'test',ADMIN_PASSWORD_1:'unique-test-password-1',ADMIN_PASSWORD_2:'unique-test-password-2',TOTP_SECRET:'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',GITHUB_TOKEN:'fixture-only',GITHUB_BRANCH:'main'});
 state.session=async()=>true;state.source=async()=>source;const calls=[];
 state.gh=async(path,method,data)=>{calls.push({path,method,data});if(path==='git/ref/heads/main')return {object:{sha:'old'}};if(path==='git/commits/old')return {tree:{sha:'tree'}};return {sha:'new'}};
 const r=await state.fetch(new Request('https://admin.example/api/content',{method:'POST',headers:{Origin:'https://admin.example'},body:JSON.stringify({before,after,sections:['languages'],assets:[]})}));assert.equal(r.status,200);
 const entries=calls.find(c=>c.path==='git/trees').data.tree;assert.equal(entries[0].content,entries[1].content);const saved=ContentPatch.parse(entries[0].content);
 assert.equal(saved.LANGUAGES.value.level,'B2');assert.equal(saved.LANGUAGES.value._en.note,'Good reading skills');assert.deepEqual(saved.EDUCATION.value,parsed.EDUCATION.value);assert.deepEqual(saved.PROJECTS.value,parsed.PROJECTS.value);
});
