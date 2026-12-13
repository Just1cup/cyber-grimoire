---
title: Como usar o Cyber Grimoire
description: "O que é este grimório, para quem ele foi escrito, como está organizado em partes, capítulos e níveis, e como aproveitá-lo para estudar, consultar no dia a dia e contribuir."
nivel: fundamental
sidebar:
  order: 1
  label: Como usar o Cyber Grimoire
---

**Em poucas palavras:** o Cyber Grimoire é um livro aberto de cibersegurança em português. Ele começa no primeiro contato com a computação e vai, degrau por degrau, até investigações complexas, engenharia de detecção e temas especializados. Você pode lê-lo do início ao fim, como um curso, ou abrir direto no capítulo de que precisa, como uma referência.

**Última revisão:** 13/12/2026.

## Para quem é

Para qualquer pessoa interessada em cibersegurança, **inclusive quem nunca estudou computação**. Não presumimos que você saiba o que é um endereço IP, um processo ou um log: tudo isso é explicado antes de ser usado.

- **Quem está começando** encontra um caminho em ordem, com os conceitos de base antes dos avançados.
- **Quem já trabalha na área** (num SOC, em resposta a incidentes, infraestrutura, nuvem) encontra uma referência rápida e capítulos de aprofundamento.
- **Quem ensina ou mentora** encontra material com exemplos, exercícios e um ambiente fictício para montar aulas.

O objetivo não é decorar comandos e siglas. É aprender a **compreender, interpretar, investigar e aplicar**: entender o que acontece por trás de cada tecnologia, ler uma evidência e tirar dela só a conclusão que ela sustenta.

## Como o grimório está organizado

O grimório é organizado como um livro:

- **Partes** (I a XI): os grandes temas. A ordem das partes respeita os pré-requisitos: Computação vem antes de Redes, Redes antes de Logs, Logs antes de Detecção. Cada parte abre com um **sumário**.
- **Capítulos**: cada página é um capítulo sobre um assunto, numerado dentro da parte.
- **Seções** (Seção 1, Seção 2...): as divisões de cada capítulo, que aparecem também em "Nesta página".

A [Trilha de estudo](/comece-aqui/trilha/) mostra o livro inteiro num mapa, com o nível de cada capítulo e o que convém ler antes dele.

| Parte | O que você encontra |
|---|---|
| I. Comece aqui | Este guia, a trilha de estudo, a empresa fictícia que acompanha o livro e o jeito de pensar de quem investiga |
| II. Computação | Bits e bytes, processos, memória, arquivos, sistemas operacionais, representação de dados e programação do zero |
| III. Redes | Endereços, portas, protocolos e camadas, o caminho de uma requisição, pacotes e segurança de rede |
| IV. Sistemas e identidade | Autenticação, criptografia, Windows, Linux e Active Directory |
| V. Logs e telemetria | O que é um log, como interpretá-lo e como eventos viram alertas |
| VI. Ameaças e vulnerabilidades | Como ataques acontecem, vulnerabilidades, inteligência de ameaças, caça a ameaças e casos reais |
| VII. Ferramentas e detecção | SIEM, EDR, XDR, NDR, linguagens de consulta e engenharia de detecção |
| VIII. Investigação e resposta | Método de investigação, raciocínio crítico, malware, forense e relatórios |
| IX. Nuvem e automação | Scripts de automação, integração entre ferramentas e segurança em nuvem |
| X. Carreira e prática | Plano de estudo, níveis de um SOC, autoavaliação, laboratórios e estudo contínuo |
| XI. Referência | Glossário, fontes oficiais e histórico de correções |

## Como ler um capítulo

Todo capítulo segue o mesmo desenho, para você saber onde encontrar cada coisa:

- **A capa** mostra o **nível** do capítulo (de Fundamental a Especializado) e, em "Antes, leia", os capítulos que ele pressupõe. Se algum deles for novidade para você, comece por lá.
- **"Em poucas palavras"** resume a ideia central em um ou dois parágrafos. Se você só tem um minuto, leia isso.
- **O corpo** vai do conceito ao detalhe: primeiro o que é e que problema resolve, depois como funciona, com analogias e exemplos simples, e só então os exemplos técnicos e a relação com a segurança.
- **Siglas destacadas** no texto, como SIEM, mostram o significado ao passar o mouse e levam ao [glossário](/referencia/glossario/) quando clicadas. Na primeira vez em que uma sigla importante aparece, o próprio texto a explica.
- **Blocos de comando** vêm sempre acompanhados do que o comando resolve, o que cada parte significa, um exemplo de saída e como interpretá-la. Nada de copiar e colar sem entender.
- **Seções de aprofundamento** trazem o detalhe técnico para quem já domina a base. Na primeira leitura, pode pulá-las sem perder o fio.
- **Exercícios** no fim do capítulo verificam a compreensão. As respostas ficam escondidas: tente antes de abrir.
- **Fontes** no fim apontam para a documentação oficial, RFCs e normas usadas.

## A Hanabi Pay: um ambiente para o livro inteiro

Os exemplos do grimório acontecem quase sempre dentro da mesma empresa fictícia, a **[Hanabi Pay](/comece-aqui/hanabi-pay/)**. Ela tem uma rede, servidores, pessoas, um SIEM, um EDR e conta na nuvem. Assim, o computador da Marina que aparece no capítulo de redes é o mesmo que gera os logs do capítulo de logs e que é investigado no capítulo de resposta a incidentes. Com o tempo, você passa a conhecer o ambiente como conheceria o da empresa onde trabalha.

## Como estudar e consultar

- **Siga a ordem na primeira vez.** Se você está começando, leia as partes na sequência. Cada uma usa o que a anterior ensinou.
- **Busque direto quando precisar.** A busca (atalho `Ctrl` + `K`) leva ao termo, protocolo, evento ou ferramenta.
- **Pratique.** Monte um [laboratório](/carreira/laboratorios/) e reproduza os exemplos. Ver a evidência acontecer fixa mais do que ler sobre ela.
- **Vá às fontes.** Cada capítulo aponta para a documentação oficial. Use o grimório como mapa e as fontes como território.
- **Releia com outra pergunta.** Primeiro, "o que é isso?". Depois, "como eu perceberia isso nos registros?". Por fim, "como isso pode me enganar?".

:::caution[Uso ético]
Todo o conteúdo tem foco defensivo. Técnicas de ataque aparecem para que possam ser reconhecidas e combatidas. Execute testes apenas em laboratórios próprios ou em ambientes com autorização formal por escrito. Acessar sistemas sem autorização é crime no Brasil ([Lei nº 12.737/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12737.htm)).
:::

## Feito pela comunidade, para a comunidade

O Cyber Grimoire só existe porque pessoas compartilham o que sabem. **Contribuições são sempre bem-vindas**, venham de quem está começando ou de quem tem anos de estrada:

- **Correções:** um ID de evento errado, uma consulta que não roda, um link quebrado, um nome de produto desatualizado.
- **Conteúdo novo:** técnicas, detecções, consultas comentadas, casos reais, laboratórios, ferramentas.
- **Experiência prática:** falsos positivos que você já enfrentou, armadilhas de investigação, dicas de triagem.
- **Didática:** explicações mais claras, exemplos melhores, novos exercícios. Se um trecho foi difícil de entender, isso também é uma contribuição valiosa: conte onde travou.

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

O grimório nasceu de um rascunho que passou por revisão técnica antes da publicação e, em dezembro de 2026, por uma revisão pedagógica que reorganizou o livro para quem está começando. As correções técnicas estão listadas em [Notas de revisão](/referencia/notas-de-revisao/). Encontrou um erro? Ele deve ser corrigido: segurança se aprende melhor com fonte confiável.
