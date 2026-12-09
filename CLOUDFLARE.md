# Painel privado do Portifolio2.0

O Worker independente chama-se `portfolio-es-2-admin`. O binding `ADMIN_STATE` usa a classe `AdminState` no novo Worker. O Wrangler executa o Worker antes de servir os assets. As rotas de login, sessão, logout, conteúdo e administração conservam seus nomes.

## Configuração pelo proprietário

No novo repositório `Elton-code7/Portifolio2.0`, prepare uma credencial GitHub de escopo restrito a esse repositório, com **Contents: Read and write**, prazo de expiração e permissão real para atualizar main. Confirme as políticas da branch. Nenhum token de produção é necessário para os testes locais.

Após autorização para operações remotas, autentique a CLI com `npx wrangler login`. Confira conta, nome do Worker, repositório e branch em `wrangler.jsonc`. Após `npm ci`, testes e revisão, o comando `npm run deploy:admin` gera os recursos privados e publica o novo Worker. Enquanto os segredos obrigatórios estiverem ausentes o painel responde 503. Configure os valores individualmente com `npx wrangler secret put NOME`.

| Nome | Uso |
| --- | --- |
| ADMIN_USER | Usuário do painel |
| ADMIN_PASSWORD_1, ADMIN_PASSWORD_2 | Duas senhas distintas de pelo menos 12 caracteres |
| TOTP_SECRET | Chave nova do autenticador, em Base32 |
| GITHUB_TOKEN | Token de conteúdo do novo repositório |

Para cadastrar o autenticador, execute `node scripts/setup-totp.mjs` em terminal privado. Registre a chave no aplicativo e use o mesmo valor no secret TOTP_SECRET. No login, forneça o código atual de seis dígitos do aplicativo, renovado a cada 30 segundos. Para recuperação, use a cópia privada da chave ou substitua o secret e recadastre o autenticador. Preserve autenticação, limite de tentativas, validação de Origin, bloqueio de replay e cookies de sessão seguros. O servidor local usa somente usuário e as duas senhas.

## Gravação

O navegador envia a seção selecionada e seus arquivos a `POST /api/content`. O Worker lê `src/data/conteudo.js` no SHA atual, verifica conflitos e forma uma árvore Git com a fonte, `docs/conteudo.js` e as imagens referenciadas em `assets/` e `docs/assets/`. O avanço de main não usa force. O acesso de leitura e gravação da camada GitHub recusa um nome de repositório diferente do dedicado. O navegador não recebe o token. Rascunhos usam armazenamento do navegador e IndexedDB. Depois do deploy autorizado, valide autenticação, expiração, salvamento e propagação até o endereço Pages da nova versão.
