---
title: Comunicação e relatórios técnicos
description: "Como escrever um relatório de incidente que qualquer pessoa entenda: estrutura, resumo para a diretoria, linha do tempo dos fatos e dicas de escrita clara."
nivel: intermediario
prerequisitos:
  - investigacao/metodologia
sidebar:
  order: 4
---

**Em poucas palavras:** a investigação só termina quando alguém consegue **agir** com base nela. Para isso, o que foi descoberto precisa chegar a cada pessoa no formato que ela entende: a diretoria quer saber o impacto e o que precisa decidir; a equipe de TI quer saber o que corrigir; outro analista quer as evidências e as consultas. Este capítulo mostra como estruturar um relatório de incidente, como escrever com clareza e precisão e como fica o relatório do caso HP-02 da Hanabi Pay.

Uma investigação excelente com um relatório confuso tem o valor de uma investigação ruim: ninguém consegue agir com base nela.

## Comunicação durante o incidente

O relatório final não é a única comunicação. Durante o incidente, a liderança precisa de **atualizações curtas e regulares**, mesmo quando não há novidade. Um formato simples para cada atualização:

- **Situação:** o que sabemos agora (com o nível de confiança).
- **Ações:** o que foi feito desde a última atualização.
- **Próximos passos:** o que será feito, e quando será a próxima atualização.
- **Decisões necessárias:** o que a liderança precisa autorizar.

Dois cuidados: se houver suspeita de que o e-mail corporativo está comprometido, combine um **canal alternativo** (telefone, um aplicativo fora do ambiente da empresa), porque o atacante pode estar lendo; e mantenha um **registro** (diário do incidente) com o horário de cada decisão e de quem a tomou. Ele será a base da linha do tempo da resposta.

## Escreva para quem vai ler

| Público | Quer saber | Formato |
|---|---|---|
| Executivos | Impacto no negócio, risco atual, decisões necessárias | Resumo executivo de meia página, sem jargão |
| Gestão de TI e segurança | Escopo, causa raiz, ações e prazos | Seções técnicas resumidas e plano de ação |
| Analistas e times técnicos | Evidências, indicadores, consultas, linha do tempo | Detalhe técnico completo e apêndices |

Use **BLUF** (*bottom line up front*): a conclusão vem primeiro, a justificativa depois.

## Exemplo: o resumo executivo do caso HP-02

> **Resumo executivo (TLP:AMBER)**
>
> Entre 3 e 8 de dezembro de 2026, um atacante controlou a estação de um analista de TI da Hanabi Pay, obteve a senha de uma conta de serviço de backup e a usou para acessar 12 servidores internos. O acesso inicial foi um e-mail de phishing. O incidente foi detectado por uma caçada proativa na manhã de 8 de dezembro e contido no mesmo dia, às 10h05 (horário de Brasília).
>
> **Impacto:** não há evidência de acesso a dados de clientes nem de transações. Essa conclusão se apoia nos logs de acesso aos bancos de dados e ao servidor de arquivos, que não mostram atividade da conta comprometida nesses sistemas. Os backups ficaram desativados por 4 horas durante a contenção.
>
> **Situação atual:** atacante removido; credenciais afetadas trocadas; monitoramento reforçado por 30 dias.
>
> **Decisões necessárias:** aprovar o projeto de migração das contas de serviço para contas gerenciadas (gMSA) e a desativação do protocolo RC4, com investimento estimado de 80 horas da equipe de infraestrutura.

Repare: em cinco parágrafos curtos, a diretoria sabe o que houve, o tamanho do problema, em que se apoia a conclusão sobre os dados de clientes, como as coisas estão e o que ela precisa decidir. Nenhuma sigla técnica é necessária para entender.

## Estrutura recomendada

1. **Resumo executivo:** o que aconteceu, impacto, situação atual (contido? erradicado?) e o que se pede à liderança.
2. **Contexto:** como o incidente foi detectado e quando.
3. **Escopo e impacto:** sistemas, contas e dados afetados; o que foi descartado e com base em quê.
4. **Linha do tempo:** tabela em UTC com data/hora, evento, fonte da evidência e nível de confiança.
5. **Análise técnica:** vetor inicial, técnicas observadas (mapeadas em ATT&CK), causa raiz.
6. **Ações de resposta:** contenção, erradicação e recuperação, com responsáveis e horários.
7. **Recomendações:** priorizadas, cada uma com responsável e prazo sugeridos.
8. **Apêndices:** indicadores (IOCs), consultas executadas, lista de evidências e cadeia de custódia.

## Exemplo de linha do tempo

A linha do tempo técnica do caso HP-02, com as fontes e a confiança de cada linha:

| Data/hora (UTC) | Evento | Fonte | Confiança |
|---|---|---|---|
| 2026-12-03 14:15 | `rafael.lima` baixa `Comprovante_12-2026.zip` de link recebido por e-mail | Proxy, gateway de e-mail | Confirmado |
| 2026-12-03 14:22 | Primeira execução de `RuntimeBroker.exe` a partir de `AppData\Local\Temp` na `HNB-IT-07` | Prefetch, EDR | Confirmado |
| 2026-12-03 14:23 em diante | Conexões periódicas da `HNB-IT-07` para `192.0.2.200`, a cada cerca de 60 s | EDR, proxy | Confirmado |
| 2026-12-07 23:57 | O falso `RuntimeBroker.exe` inicia `powershell.exe` com comando codificado | EDR, memória | Confirmado |
| 2026-12-07 23:58–23:59 | Pedidos de tickets de serviço RC4 para 37 SPNs | Evento 4769 no `DC01` | Confirmado |
| 2026-12-08 (madrugada) | Quebra offline da senha da `svc_backup` | Inferido pelo logon seguinte | Provável |
| 2026-12-08 03:10–03:40 | `svc_backup` faz logon tipo 3 em 12 servidores a partir de `10.20.30.7` | Evento 4624 nos servidores | Confirmado |
| 2026-12-08 03:25 e 03:31 | Serviço novo criado em dois servidores | Evento 7045, EDR | Confirmado |
| 2026-12-08 12:10 | Caçada identifica os pedidos de ticket anômalos | SIEM | Confirmado |
| 2026-12-08 13:05 | Contenção: `HNB-IT-07` isolada, `svc_backup` desativada, `192.0.2.200` bloqueado | Diário do incidente | Confirmado |

*(Exemplo fictício. Os horários de 12:10 e 13:05 UTC correspondem a 9h10 e 10h05 em Brasília.)*

Repare na linha "Provável": a quebra da senha não deixou rastro em nenhum sistema da empresa, porque aconteceu fora dela. A linha existe porque o logon seguinte só é explicável se a senha foi descoberta. Isso é uma **inferência**, e o relatório diz isso.

## Boas práticas

- Separe **fato** de **inferência** e indique o nível de confiança.
- Seja preciso: horário com fuso, nome exato do host, hash completo.
- Evite culpar pessoas; foque em processos e controles.
- Recomendações devem ser **acionáveis** ("habilitar AES e remover RC4 das contas de serviço X e Y"), não genéricas ("melhorar a segurança").
- Classifique o documento com TLP e restrinja a distribuição, porque relatórios de incidente contêm informação sensível.

### Escrever com precisão

| Impreciso | Preciso |
|---|---|
| "Um servidor foi acessado de madrugada" | "A conta `svc_backup` fez logon de rede (tipo 3) no `FS01` às 03:14 UTC de 08/12/2026, a partir de `10.20.30.7`" |
| "O usuário clicou num link malicioso e infectou a máquina" | "Em 03/12 às 14:15 UTC, `rafael.lima` baixou um arquivo `.zip` de um link recebido por e-mail; às 14:22, um executável contido nele foi executado" |
| "Não houve vazamento" | "Não encontramos evidência de acesso a dados de clientes; os logs de acesso a `SQL01` e `FS01` cobrem todo o período e não mostram atividade da conta comprometida" |
| "Recomendamos melhorar a segurança das contas" | "Migrar `svc_backup` e `svc_sql` para gMSA até 31/01/2027 (responsável: Infraestrutura)" |

Note a segunda linha: "o usuário clicou e infectou" atribui culpa e não diz nada verificável; a versão precisa descreve o que aconteceu, com horário e fonte. Relatórios que culpam pessoas ensinam as pessoas a esconder erros, e incidentes escondidos são descobertos tarde.

## Exercícios

1. Reescreva no estilo BLUF: "Recebemos um alerta às 14h. Começamos a investigar. Depois de analisar os logs do proxy e do EDR, vimos que a máquina estava se comunicando com um servidor externo. Por isso, isolamos a máquina. Concluímos que era um malware."
2. Por que o resumo executivo do HP-02 explica **em que se apoia** a conclusão sobre os dados de clientes?
3. Na linha do tempo, por que a quebra da senha está marcada como "Provável", e não "Confirmado"?
4. Transforme em recomendação acionável: "É preciso melhorar a detecção de ataques ao Active Directory."
5. Por que um relatório de incidente deve ter classificação TLP e distribuição restrita?

<details>
<summary>Respostas comentadas</summary>

1. Exemplo: "Uma estação do setor X foi infectada por malware que se comunicava com um servidor externo; a máquina foi isolada às 14h40 e não há sinal de que o malware tenha se espalhado. O alerta chegou às 14h; a análise dos logs do proxy e do EDR confirmou a comunicação." A conclusão e a situação atual vêm primeiro; o caminho, depois.
2. Porque é a afirmação mais importante para a diretoria (ela define se há obrigação de comunicar a ANPD e os clientes) e porque "não há evidência" só vale se a evidência existiria caso o acesso tivesse acontecido. Dizer quais logs cobrem o período mostra que a ausência tem valor.
3. Porque nenhuma fonte registrou a quebra: ela aconteceu fora do ambiente da empresa, no computador do atacante. Ela é deduzida a partir do logon posterior com a senha correta. Marcar como "Confirmado" seria apresentar uma inferência como fato.
4. Exemplo: "Criar e testar até 31/01/2027 as regras de detecção para Kerberoasting (T1558.003), DCSync (T1003.006) e criação de serviços remotos (T1543.003) nos controladores de domínio, com os eventos 4769, 4662 e 7045 enviados ao SIEM (responsável: Engenharia de detecção)."
5. Porque ele contém informações que ajudariam um atacante: falhas que ainda podem não estar corrigidas, nomes de contas privilegiadas, lacunas de monitoramento. Também pode conter dados pessoais e informações com implicações jurídicas. A etiqueta TLP diz a cada leitor com quem ele pode compartilhar o documento.

</details>

## Fontes

- NIST. [SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), 2025.
- FIRST. [Traffic Light Protocol (TLP) 2.0](https://www.first.org/tlp/).
- SANS Institute. [Incident Handler's Handbook](https://www.sans.org/white-papers/33901/).
- Office of the Director of National Intelligence. [Intelligence Community Directive 203: Analytic Standards](https://www.dni.gov/files/documents/ICD/ICD-203.pdf), 2015.
- CISA. [Federal Government Cybersecurity Incident and Vulnerability Response Playbooks](https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks), 2021.
