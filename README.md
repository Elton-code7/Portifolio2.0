# Portfólio de Elton Silva

Portfólio bilíngue com projetos, códigos avulsos e certificados administrados pelo painel. As três coleções começam vazias. O painel salva o conteúdo localmente durante o desenvolvimento e pelo Worker quando publicado.

## Desenvolvimento

Use Node.js 22 ou superior. Execute `npm ci`, copie `.env.example` para `.env` e configure um usuário e duas senhas diferentes de pelo menos 12 caracteres. Rode `npm start` e abra http://localhost:3000. A assinatura abre o login.

## Validação

Execute `npm test` para gerar o site e testar o conteúdo e o painel. Para testar o primeiro cadastro com o navegador, instale o Chromium com `npx playwright install chromium` e execute `npm run test:e2e`. O teste usa uma cópia temporária.

## Publicação

O build gera o site em `docs/` e os recursos privados do Worker em `cloudflare/public/`. O workflow do Pages publica a partir de main. Configure a origem HTTPS do painel em `deployment.json` antes de publicar. As credenciais de produção ficam nos secrets do Worker.

- [Configuração do painel na Cloudflare](CLOUDFLARE.md)
- [Gerenciamento das galerias](GALERIAS.md)
- [Conteúdo em português e inglês](IDIOMAS.md)
