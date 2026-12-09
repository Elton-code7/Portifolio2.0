# AGENTS.md — SCRIPTS ADMINISTRATIVOS

Esta pasta contém a lógica JavaScript do painel administrativo.

Preserve o comportamento de todos os módulos existentes.

Antes de modificar um script:
1. Analise seus imports.
2. Identifique funções dependentes.
3. Verifique eventos e seletores HTML.
4. Verifique a comunicação com o backend.
5. Verifique autenticação e permissões.

Não duplique funções. Não remova listeners necessários. Não altere o formato dos dados sem atualizar as partes dependentes.

As alterações relacionadas ao conteúdo devem considerar o fluxo completo entre formulário, validação, serviço, backend e site público.

Preserve o sistema de rascunhos e a persistência das informações.

Nunca armazene senhas, tokens ou secrets diretamente no código.

Execute os testes administrativos após modificações.

## REGRA PRINCIPAL

Alterar um script administrativo não pode comprometer outros módulos do painel.
