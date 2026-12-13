---
title: Comunicação e relatórios técnicos
description: "Como escrever um relatório de incidente que qualquer pessoa entenda: estrutura, resumo para a diretoria, linha do tempo dos fatos e dicas de escrita clara."
nivel: intermediario
prerequisitos:
  - investigacao/metodologia
sidebar:
  order: 4
---

Uma investigação excelente com um relatório confuso tem o valor de uma investigação ruim: ninguém consegue agir com base nela.

## Escreva para quem vai ler

| Público | Quer saber | Formato |
|---|---|---|
| Executivos | Impacto no negócio, risco atual, decisões necessárias | Resumo executivo de meia página, sem jargão |
| Gestão de TI e segurança | Escopo, causa raiz, ações e prazos | Seções técnicas resumidas e plano de ação |
| Analistas e times técnicos | Evidências, indicadores, consultas, linha do tempo | Detalhe técnico completo e apêndices |

Use **BLUF** (*bottom line up front*): a conclusão vem primeiro, a justificativa depois.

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

| Data/hora (UTC) | Evento | Fonte | Confiança |
|---|---|---|---|
| 2026-03-02 13:41 | Usuário abre anexo `.iso` recebido por e-mail | Gateway de e-mail, EDR | Confirmado |
| 2026-03-02 13:42 | `rundll32.exe` carrega DLL do volume montado e conecta a domínio externo | EDR, proxy | Confirmado |
| 2026-03-02 15:10 | Pedidos de tickets de serviço RC4 para 14 SPNs | Evento 4769 no DC | Confirmado |
| 2026-03-02 (?) | Quebra offline da senha de conta de serviço | Inferido pelo logon seguinte | Provável |
| 2026-03-03 02:05 | Logon da conta de serviço em servidor de arquivos a partir da estação comprometida | Evento 4624 tipo 3 | Confirmado |

*(Exemplo fictício.)*

## Boas práticas

- Separe **fato** de **inferência** e indique o nível de confiança.
- Seja preciso: horário com fuso, nome exato do host, hash completo.
- Evite culpar pessoas; foque em processos e controles.
- Recomendações devem ser **acionáveis** ("habilitar AES e remover RC4 das contas de serviço X e Y"), não genéricas ("melhorar a segurança").
- Classifique o documento com TLP e restrinja a distribuição, porque relatórios de incidente contêm informação sensível.
