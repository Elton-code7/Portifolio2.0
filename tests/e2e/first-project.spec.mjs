import {test,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {cp,mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {ContentPatch} from '../../cloudflare/patch.mjs';

test('primeiro cadastro aparece na pasta pública após salvar',async({page})=>{
 const dir=await mkdtemp(join(tmpdir(),'portfolio-primeiro-'));
 const credentials={user:'editor',password1:randomUUID(),password2:randomUUID()};
 let server;
 try{
  for(const path of ['src','scripts','assets','server.mjs'])await cp(path,join(dir,path),{recursive:true});
  const file=join(dir,'src/data/conteudo.js');
  const source=await readFile(file,'utf8'), parsed=ContentPatch.parse(source);
  const before={projects:parsed.PROJECTS.value,codes:parsed.CODES.value,certificates:parsed.CERTIFICATES.value};
  await writeFile(file,ContentPatch.patch(source,before,{projects:[],codes:[],certificates:[]},Object.keys(before)));
  server=spawn(process.execPath,['server.mjs'],{cwd:dir,env:{PATH:process.env.PATH,PORT:'0',PUBLIC_ORIGIN:'http://localhost:3000',ADMIN_USER:credentials.user,ADMIN_PASSWORD_1:credentials.password1,ADMIN_PASSWORD_2:credentials.password2},stdio:['ignore','pipe','inherit']});
  const [line]=await once(server.stdout,'data');
  const origin=String(line).trim().split(' ').at(-1);
  await page.goto(origin);
  const folders=page.locator('.glass-me');
  await expect(folders).toHaveText(['0 projetos','0 códigos','0 certificados']);
  await page.goto(origin+'/login.html');
  for(const [key,value] of Object.entries(credentials))await page.locator('[name='+key+']').fill(value);
  await page.locator('[type=submit]').click();
  await page.locator('[data-a=add][data-l=projects]').click();
  await page.locator('[data-b="projects.0.title"]').fill('Cadastro temporário');
  await page.locator('[data-a=directsave][data-s=projects]').click();
  const saved=page.waitForResponse(r=>r.url().endsWith('/api/content'));
  await page.locator('dialog [value=ok]').click();
  expect(await (await saved).json()).toMatchObject({ok:true});
  await page.goto(origin);
  await expect(folders.first()).toHaveText('1 projeto');
  await page.locator('[data-collection=projects] .glass-hit').click();
  await expect(page.locator('.archive-card').filter({hasText:'Cadastro temporário'})).toBeVisible();
 }finally{
  if(server&&server.exitCode===null){const done=once(server,'exit');server.kill();await done}
  await rm(dir,{recursive:true,force:true});
 }
});
