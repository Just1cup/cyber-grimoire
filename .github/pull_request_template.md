<!--
O TÍTULO do PR começa com um símbolo de identificação:
  !~  correção de erro, bug ou informação incorreta     ~  conteúdo novo
  ^   atualização ou melhoria de conteúdo               -  remoção de conteúdo
  *   site (visual, layout, funcionalidades)            $  build, CI/CD, dependências
  <   reversão de mudança anterior
Exemplo: "!~ Corrige o LogonType 9 na tabela de eventos". Escopo opcional: "~ [deteccao] ...".

Esta descrição é verificada automaticamente. Para o PR entrar na fila de revisão:
- use um símbolo válido no título;
- preencha "O que muda";
- se alterar conteúdo do grimório (src/content/docs), coloque pelo menos um link em "Fontes";
- marque todos os itens do checklist ([x]).
Enquanto faltar algo, o PR fica com o rótulo "aguardando-ajustes". Basta editar a descrição para verificar de novo.
-->

## O que muda

<!-- Descreva a mudança e o motivo: correção, conteúdo novo, ajuste de texto... -->

## Fontes

<!-- Links para documentação oficial, normas, relatórios ou pesquisas que sustentam a mudança. Obrigatório quando o PR altera conteúdo. -->

## Checklist

- [ ] Citei fontes confiáveis, de preferência primárias (ou a mudança não é de conteúdo).
- [ ] Testei as consultas, regras e comandos que adicionei ou alterei (ou não há nenhum).
- [ ] O conteúdo tem foco defensivo e não traz dados sensíveis.
- [ ] Revisei pessoalmente tudo o que estou enviando. Se usei IA, foi só como apoio, conforme a [política de uso de IA](https://cyber-grimoire.vercel.app/sobre/uso-de-ia/).
- [ ] Se corrigi uma informação errada, registrei em `referencia/notas-de-revisao.md` (ou não se aplica).

> Todo pull request é estudado e revisado antes do merge. Obrigado por contribuir!
