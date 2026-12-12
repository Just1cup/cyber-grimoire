---
title: Como usar este manual
description: Para quem é o Cyber Grimoire, como está organizado e como estudar com ele.
sidebar:
  order: 1
---

O **Cyber Grimoire** é um manual de formação para quem trabalha (ou quer trabalhar) num Security Operations Center e quer sair do nível de **triagem (N1)** para o de **investigação e engenharia de detecção (N2)**.

Ele não substitui a documentação oficial: cada página aponta para as fontes primárias (NIST, MITRE, CISA, FIRST, OWASP e a documentação dos fornecedores). Use o Cyber Grimoire como mapa e as fontes como território.

**Última revisão:** 12/12/2026.

## Como está organizado

| Seção | O que você encontra |
|---|---|
| Comece aqui | Este guia e a matriz de competências N1 vs N2 |
| Fundamentos | Redes, Windows, Linux e identidade (AD, Kerberos, NTLM, Entra ID) |
| Ameaças e vulnerabilidades | CVE/CVSS/EPSS/KEV, threat intel, hunting e casos reais |
| Ferramentas e detecção | SIEM/EDR/XDR/NDR/SOAR/UEBA, plataformas, linguagens de consulta e engenharia de detecção |
| Investigação e resposta | Metodologia de IR, malware e DFIR, raciocínio analítico e relatórios |
| Nuvem e automação | Logs de nuvem, Kubernetes, CI/CD, SaaS e scripts para o SOC |
| Carreira e prática | Roadmap, autoavaliação, estudo contínuo e laboratórios |
| Referência | Glossário, referências, método de atualização e notas de revisão |

## Como estudar

1. **Faça a [autoavaliação](/carreira/autoavaliacao/) antes de tudo.** Ela mostra onde estão suas lacunas e evita que você gaste semanas no que já domina.
2. **Siga o [roadmap](/carreira/roadmap/)** em blocos de 30 dias, priorizando o que aparece no seu dia a dia de trabalho.
3. **Pratique cada consulta num laboratório.** Os exemplos de SPL, KQL, ES|QL, Sigma e YARA foram escritos para serem executados; os nomes de campo podem variar conforme o parser do seu ambiente.
4. **Releia com outra pergunta.** Na primeira leitura, pergunte "o que é isso?". Na segunda, "como eu detectaria isso?". Na terceira, "como isso me engana?" (falsos positivos e evasão).

:::caution[Uso ético]
Todo o conteúdo tem foco defensivo. Técnicas de ataque aparecem para que você saiba reconhecê-las nos logs. Execute simulações apenas em laboratórios próprios ou em ambientes com autorização formal por escrito.
:::

## Feito pela comunidade, para a comunidade

O Cyber Grimoire é uma biblioteca aberta e está sempre aceitando novas informações, correções e contribuições. Viu algo errado, desatualizado ou incompleto? Sabe algo que deveria estar aqui?

- Use o link **Editar página**, no fim de cada página, para propor a mudança direto no GitHub.
- Ou abra uma [issue no repositório](https://github.com/Just1cup/cyber-grimoire/issues) contando o que mudar e qual a fonte.

Os combinados (citar fonte, testar o que publica, foco defensivo, nada de dados sensíveis) estão no [README do projeto](https://github.com/Just1cup/cyber-grimoire#-contribuições-são-sempre-bem-vindas).

## Sobre a revisão do conteúdo

Este manual nasceu de um rascunho e passou por revisão técnica antes da publicação. As correções feitas (IDs de evento, sintaxe de consultas, atribuição de casos, frameworks e certificações) estão listadas em [Notas de revisão](/referencia/notas-de-revisao/). Encontrou um erro? Ele deve ser corrigido: segurança se aprende melhor com fonte confiável.
