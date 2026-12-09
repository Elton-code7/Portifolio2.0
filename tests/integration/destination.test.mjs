import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AdminState} from '../../cloudflare/worker.mjs';

test('leitura e escrita do Worker exigem o repositório dedicado', async t=>{
  const repo='Elton-code7/Portifolio2.0';
  const requests=[];
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    requests.push([url,init.method]);
    return Response.json({content:btoa('dados')});
  });
  const state=new AdminState({}, {GITHUB_REPO:repo});
  assert.equal(await state.source('main'),'dados');
  await state.gh('git/trees','POST',{tree:[]});
  assert.deepEqual(requests,[
    ['https://api.github.com/repos/'+repo+'/contents/src/data/conteudo.js?ref=main','GET'],
    ['https://api.github.com/repos/'+repo+'/git/trees','POST']
  ]);
  state.env.GITHUB_REPO='outro/repositorio';
  await assert.rejects(()=>state.source('main'),/Repositório/);
  await assert.rejects(()=>state.gh('git/trees','POST',{}),/Repositório/);
  assert.equal(requests.length,2);
  const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
  assert.deepEqual(config.vars,{GITHUB_REPO:repo,GITHUB_BRANCH:'main'});
});
