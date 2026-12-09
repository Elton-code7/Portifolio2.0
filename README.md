# Portifolio2.0 ✦ Elton Silva

Meu portfólio é um arquivo digital navegável. A entrada combina um céu estrelado, um buraco negro animado e minha assinatura. Na seção **Trabalhos**, os projetos e os códigos avulsos ficam em pastas tridimensionais. Em **Certificações**, a mesma interação serve para folhear documentos.

**[Abrir o portfólio ↗](https://elton-code7.github.io/Portifolio2.0/)**

## O que há dentro das pastas

| Pasta | Experiência de quem visita |
| --- | --- |
| Projetos | Abra uma folha para ver a capa, a descrição e as tecnologias. **Mais sobre** leva à página individual. Os atalhos de site e GitHub aparecem quando cadastrados. |
| Códigos avulsos | Consulte a linguagem e a descrição de um script ou estudo e siga para o código no GitHub. |
| Certificados | Veja a miniatura e abra a leitura ampliada de uma imagem ou PDF. Em um PDF com várias páginas, é possível avançar pelo documento. |

O visitante pode alternar o tema e o idioma entre português e inglês. As traduções são escritas no painel. As pastas aceitam toque e teclado, e as animações respeitam a preferência do sistema por movimento reduzido.

## Como uma alteração chega ao site

A interface pública usa **HTML, CSS e JavaScript**. O **GitHub Pages** serve os arquivos estáticos. O **Cloudflare Worker** atende o painel administrativo e faz a gravação autenticada no repositório.

1. No painel, o administrador edita uma seção e pode guardar um rascunho no navegador.
2. Ao confirmar **Salvar alterações**, o Worker compara os dados editados com a versão do repositório. Isso permite detectar edições concorrentes. As imagens ou documentos associados seguem com a alteração.
3. O commit em `main` aciona o workflow do Pages. O conteúdo chega ao público depois que a publicação termina.

As três coleções começam vazias na distribuição inicial. O administrador pode cadastrar o primeiro item pelo painel, definir sua ordem e escolher quando exibi-lo.

## Executar localmente

Com **Node.js 22 ou superior**, execute na raiz do repositório

```sh
npm ci
cp -n .env.example .env
```

No arquivo local `.env`, preencha `ADMIN_USER`, `ADMIN_PASSWORD_1` e `ADMIN_PASSWORD_2`. Escolha duas senhas diferentes, com pelo menos 12 caracteres cada. Depois execute `npm start`, abra `http://localhost:3000` e clique na assinatura para acessar o login. Nesse ambiente, salvar pelo painel modifica os dados da cópia local.

## Onde mexer

| Para alterar | Local |
| --- | --- |
| Estrutura das páginas públicas, login e painel | `src/pages/` |
| Pastas, galerias e prévias | `src/components/Archive/` |
| Conteúdo administrável | Painel de administração · `src/data/conteudo.js` |
| Aparência e interações | `src/styles/` e `src/scripts/` |
| Autenticação e persistência em produção | `cloudflare/` |
| Endereço HTTPS para abrir o painel pela assinatura | Campo `adminURL` de `deployment.json` |

## Validar antes de publicar

- `npm test` gera os arquivos e executa os testes de unidade e integração.
- `npx playwright install chromium` prepara o navegador de testes. Depois, `npm run test:e2e` verifica o primeiro cadastro em uma cópia temporária.
- `npm run build` gera o site público em `docs/` e os recursos do painel em `cloudflare/public/`.

A configuração de produção usa usuário, duas senhas e um código temporário do autenticador. As credenciais ficam nos secrets do Worker. Os guias do repositório detalham cada parte. [Configurar a Cloudflare](./CLOUDFLARE.md) · [Administrar as galerias](./GALERIAS.md) · [Editar as traduções](./IDIOMAS.md)
