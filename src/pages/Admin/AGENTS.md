# AGENTS.md — PAINEL ADMINISTRATIVO

## OBJETIVO

Esta área representa a interface do painel administrativo. Todas as alterações devem preservar suas funcionalidades.

## SEGURANÇA

Preserve login, sessões, autenticação, TOTP, autorização, proteção de rotas e validação de dados.

Nunca exponha credenciais. Nunca remova verificações de segurança. Não altere autenticação sem necessidade.

## GERENCIAMENTO DE CONTEÚDO

O painel administra informações que também aparecem no site público.

Antes de modificar campos:
1. Verifique a estrutura dos dados.
2. Verifique os formulários.
3. Verifique as validações.
4. Verifique os serviços.
5. Verifique o armazenamento.
6. Verifique a renderização pública.

Não altere somente o formulário quando a funcionalidade também exigir mudanças no backend ou nos dados.

## FUNCIONALIDADES EXISTENTES

Preserve informações pessoais, formação acadêmica, ferramentas e habilidades, projetos, idiomas, rascunhos, salvamento, edição, exclusão, upload de imagens e integração com GitHub.

Confirme quais dessas funcionalidades existem na implementação antes de alterá-las.

## COMUNICAÇÃO COM BACKEND

Analise endpoints, parâmetros, respostas e autenticação antes de modificar requisições.

Preserve o tratamento de erros. Não altere caminhos de APIs sem atualizar todas as dependências.

## INTERFACE

Preserve cards, formulários, modais, notificações, animações, blur e responsividade.

Não altere estilos globais do site público ao modificar o painel.

## TESTES

Verifique login, acesso às rotas, salvamento, edição, exclusão, upload, persistência e atualização do site público.

## REGRA PRINCIPAL

O painel administrativo deve continuar seguro, funcional e consistente com o site público.
