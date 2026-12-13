---
title: Raciocínio analítico e vieses
description: "Investigar é pensar bem. Técnicas para testar várias explicações ao mesmo tempo, modelos que descrevem as etapas de uma invasão e os vieses que fazem bons analistas chegarem a conclusões erradas."
nivel: intermediario
prerequisitos:
  - investigacao/metodologia
sidebar:
  order: 2
---

Ferramenta boa não compensa raciocínio ruim. A maior parte dos erros em investigação vem de conclusões precipitadas, não de falta de dados.

## Métodos estruturados

- **Análise de Hipóteses Concorrentes (ACH):** técnica de Richards Heuer (CIA). Liste todas as hipóteses plausíveis e todas as evidências numa matriz e procure as evidências que **refutam** cada hipótese, não as que a confirmam. A hipótese com menos evidência contrária vence, provisoriamente.
- **Checagem de premissas-chave:** liste o que você está assumindo sem verificar ("esse log está completo", "esse host não tem acesso à internet", "o horário está em UTC") e verifique cada item.
- **Linha do tempo:** ordenar os fatos expõe causalidade impossível e lacunas.
- **Modelos de intrusão:** Cyber Kill Chain (Lockheed Martin), **Diamond Model** (adversário, infraestrutura, capacidade e vítima) e ATT&CK ajudam a perceber o que está faltando.
- **Pre-mortem:** antes de fechar o caso, pergunte: "se daqui a um mês descobrirmos que estávamos errados, qual teria sido o motivo?"

## Vieses cognitivos mais perigosos no SOC

| Viés | Como aparece | Antídoto |
|---|---|---|
| **Confirmação** | Procurar só o que confirma a primeira hipótese | ACH; buscar ativamente evidência contrária |
| **Ancoragem** | O título do alerta ou a primeira informação define a investigação inteira | Reler os dados brutos; formular hipóteses alternativas antes de concluir |
| **Disponibilidade** | "Parece aquele ransomware da semana passada" | Comparar com os dados, não com a memória |
| **Retrospectiva** | Depois do incidente, tudo parece óbvio | Avaliar decisões com a informação disponível na hora |
| **Fadiga de alertas** | Fechar como falso positivo porque "sempre é" | Rodízio de filas; tuning das regras ruidosas |
| **Autoridade** | Aceitar a conclusão de alguém sênior sem checar | Toda conclusão precisa apontar para evidência |

## Pensamento crítico na prática

- **Questione a fonte:** o log está completo? O relógio está sincronizado? O parser extraiu o campo certo?
- **Pense no contrafactual:** "se isso não fosse um ataque, o que eu esperaria ver? E se fosse?"
- **Calibre a confiança:** use linguagem que diga quanto você tem certeza ("confirmado", "provável", "possível"). "Não encontramos evidência de exfiltração" é diferente de "não houve exfiltração", principalmente se não havia log de rede.
- **Ausência de evidência:** só significa algo se a evidência existiria caso o fato tivesse acontecido.
