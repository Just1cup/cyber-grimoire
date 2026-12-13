---
title: Metodologia de atualização contínua
description: "Segurança muda rápido. O método que usamos para manter o grimório atualizado, e que você pode usar para manter o seu conhecimento em dia."
nivel: basico
sidebar:
  order: 3
---

**Em poucas palavras:** este capítulo descreve como o grimório se mantém atualizado. É o mesmo método que [Estudo contínuo e certificações](/carreira/estudo-continuo/) recomenda para o seu próprio estudo, aplicado a um livro.

Segurança muda rápido: nomes de produtos mudam, técnicas novas surgem, frameworks são revisados. Um grimório sem processo de atualização fica desatualizado em meses.

## Rotina mensal

- Revisar as novidades do catálogo KEV do mês e os boletins dos fornecedores relevantes.
- Ler pelo menos dois relatórios de incidente ou de campanha (The DFIR Report, blogs de CTI).
- Verificar se ATT&CK, D3FEND, OWASP ou o NIST publicaram versões novas que afetem o conteúdo.

## Rotina semestral

- Revisar os exemplos de consulta: sintaxe e nomes de campo mudam entre versões das ferramentas.
- Revisar a lista de certificações e plataformas (algumas são descontinuadas ou renomeadas).
- Refazer a [autoavaliação](/carreira/autoavaliacao/).

## Critérios de fonte

- Prefira a **fonte primária**: a documentação do fornecedor, o texto da norma, o aviso oficial.
- Para atribuição de ataques, cite quem atribuiu e quando ("o governo dos EUA atribuiu, em abril de 2021...").
- Desconfie de conteúdo sem fonte, inclusive de conteúdo gerado por IA: confira IDs de evento, sintaxe e nomes antes de publicar.

## Verificações automáticas

A cada mudança, scripts conferem que todo capítulo tem título, descrição e nível; que todo link interno aponta para uma página existente; que nenhum segredo (chave, token, senha) foi publicado por engano; e que todo pré-requisito aparece **antes** do capítulo que depende dele. Exemplos de comandos e de código foram executados antes da publicação sempre que o ambiente permitia; os que dependem de ferramentas comerciais seguem a documentação oficial, citada no fim de cada capítulo.

## Versionamento

O grimório é mantido em repositório Git e aberto a contribuições, sempre revisadas antes do merge. Mudanças relevantes entram no histórico de commits e, quando corrigem informação incorreta, nas [notas de revisão](/referencia/notas-de-revisao/).
