---
title: Como usar o Cyber Grimoire
description: "O que é este grimório, como ele está organizado em partes, capítulos e seções, e como aproveitá-lo para estudar, consultar no dia a dia e contribuir."
sidebar:
  order: 1
  label: Como usar o Cyber Grimoire
---

O **Cyber Grimoire** é uma biblioteca aberta de conhecimento sobre cibersegurança. É um lugar para **estudar**, **consultar** e **compartilhar** o que se aprende na prática: conceitos, técnicas, consultas, casos reais, ferramentas e boas referências.

Cada página funciona como um capítulo vivo. Ela pode ser corrigida, ampliada e atualizada por qualquer pessoa da comunidade, e o grimório cresce com quem lê.

**Última revisão:** 12/12/2026.

## Para quem é

Para qualquer pessoa interessada em cibersegurança:

- quem está começando e quer um mapa confiável do território;
- quem trabalha em SOC, resposta a incidentes, threat intel, engenharia de detecção, nuvem ou infraestrutura e quer uma referência rápida;
- quem ensina, mentora ou prepara treinamentos;
- quem já sabe muito e quer deixar esse conhecimento registrado para os próximos.

Não há ordem obrigatória de leitura nem "nível" a alcançar: entre pelo assunto que você precisa hoje.

## Como o grimório está organizado

O grimório é organizado como um livro:

- **Partes** (I a VIII): os grandes temas, como Fundamentos ou Investigação e resposta. Cada parte abre com um **sumário**.
- **Capítulos**: cada página é um capítulo sobre um assunto, numerado dentro da parte.
- **Seções** (Seção 1, Seção 2...): as divisões de cada capítulo, que aparecem também em "Nesta página".

Siglas destacadas no texto, como SIEM ou CVE, mostram o significado ao passar o mouse e levam ao [glossário](/referencia/glossario/) quando clicadas.

| Parte | O que você encontra |
|---|---|
| I. Comece aqui | Este guia e um panorama das competências da área |
| II. Fundamentos | Redes, Windows, Linux e identidade (AD, Kerberos, NTLM, Entra ID) |
| III. Ameaças e vulnerabilidades | CVE/CVSS/EPSS/KEV, threat intel, hunting e casos reais |
| IV. Ferramentas e detecção | SIEM/EDR/XDR/NDR/SOAR/UEBA, plataformas, linguagens de consulta e engenharia de detecção |
| V. Investigação e resposta | Resposta a incidentes, malware e DFIR, raciocínio analítico e relatórios |
| VI. Nuvem e automação | Logs de nuvem, Kubernetes, CI/CD, SaaS e scripts |
| VII. Carreira e prática | Laboratórios, autoavaliação, certificações e fontes de estudo |
| VIII. Referência | Glossário, referências, método de atualização e notas de revisão |

## Como estudar e consultar

- **Busque direto.** Use a busca (atalho `Ctrl` + `K`) para ir ao termo, protocolo, evento ou ferramenta que você precisa.
- **Siga os links.** Os capítulos se conectam: de um evento do Windows você chega à técnica do ATT&CK e à consulta que a detecta.
- **Vá às fontes.** Cada página aponta para a documentação oficial (NIST, MITRE, CISA, FIRST, OWASP, fornecedores). Use o Cyber Grimoire como mapa e as fontes como território.
- **Pratique.** Consultas, regras e comandos foram escritos para serem executados num [laboratório](/carreira/laboratorios/). Os nomes de campo podem variar conforme o ambiente.
- **Releia com outra pergunta.** Primeiro, "o que é isso?". Depois, "como eu detectaria isso?". Por fim, "como isso pode me enganar?" (falsos positivos e evasão).

:::caution[Uso ético]
Todo o conteúdo tem foco defensivo. Técnicas de ataque aparecem para que possam ser reconhecidas e combatidas. Execute simulações apenas em laboratórios próprios ou em ambientes com autorização formal por escrito.
:::

## Feito pela comunidade, para a comunidade

O Cyber Grimoire só existe porque pessoas compartilham o que sabem. **Contribuições são sempre bem-vindas**, venham de quem está começando ou de quem tem anos de estrada:

- **Correções:** um ID de evento errado, uma consulta que não roda, um link quebrado, um nome de produto desatualizado.
- **Conteúdo novo:** técnicas, detecções, consultas comentadas, casos reais, laboratórios, ferramentas.
- **Experiência prática:** falsos positivos que você já enfrentou, armadilhas de investigação, dicas de triagem.
- **Didática:** explicações mais claras, exemplos melhores, novas perguntas de estudo.

**Como contribuir:**

1. Use o link **Editar página**, no fim de qualquer capítulo, para propor a mudança direto no GitHub.
2. Ou abra uma [issue no repositório](https://github.com/Just1cup/cyber-grimoire/issues) contando o que mudar e qual é a fonte.
3. Para mudanças maiores, faça um fork, edite os arquivos em `src/content/docs/` e abra um pull request.

:::note[Toda contribuição passa por revisão]
Cada pull request é estudado e revisado antes de qualquer merge: conferimos as fontes, testamos consultas e comandos e verificamos se o conteúdo mantém o foco defensivo. Isso garante que quem estuda aqui possa confiar no que lê.
:::

Todo título de issue ou pull request começa com um símbolo que identifica o tipo da contribuição:

| Símbolo | Significado |
|---|---|
| `!` | Erro, bug ou informação incorreta (relato numa issue) |
| `!~` | Correção do erro (no pull request) |
| `~` | Inclusão de conteúdo novo |
| `^` | Atualização ou melhoria de conteúdo existente |
| `-` | Remoção de conteúdo obsoleto |
| `*` | Melhorias no site |
| `$` | Build, CI/CD e dependências |
| `<` | Reversão de uma mudança |
| `?` | Dúvida ou discussão |

Os combinados (citar fonte, testar o que publica, foco defensivo, nada de dados sensíveis) estão no [guia de contribuição](https://github.com/Just1cup/cyber-grimoire/blob/main/CONTRIBUTING.md).

## Sobre a revisão do conteúdo

O grimório nasceu de um rascunho que passou por revisão técnica antes da publicação. As correções feitas (IDs de evento, sintaxe de consultas, atribuição de casos, frameworks e certificações) estão listadas em [Notas de revisão](/referencia/notas-de-revisao/). Encontrou um erro? Ele deve ser corrigido: segurança se aprende melhor com fonte confiável.
