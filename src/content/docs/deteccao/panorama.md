---
title: SIEM, EDR, XDR, NDR, SOAR e UEBA
description: "SIEM, EDR, XDR, NDR, SOAR e UEBA: o que cada tipo de ferramenta de segurança faz, de onde tira os dados e como elas trabalham juntas para detectar e responder a ataques."
nivel: basico
prerequisitos:
  - logs/do-log-ao-alerta
sidebar:
  order: 1
---

| Categoria | Função | Fonte de dados | Exemplos |
|---|---|---|---|
| **SIEM** | Centraliza, normaliza e correlaciona logs; gera alertas por regras | Tudo que for enviado: endpoints, rede, identidade, nuvem, aplicações | Splunk Enterprise Security, Microsoft Sentinel, Elastic Security, IBM QRadar, Google SecOps |
| **EDR** | Telemetria profunda de endpoint e resposta: isolar host, matar processo, coletar artefatos | Agente no host (processos, arquivos, rede, registro) | Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne Singularity, Elastic Defend |
| **XDR** | Correlaciona EDR com e-mail, identidade, nuvem e rede numa única plataforma | Sensores do próprio fornecedor e integrações | Microsoft Defender XDR, Palo Alto Cortex XDR, CrowdStrike Falcon Insight XDR |
| **NDR** | Analisa tráfego para detectar ameaças e anomalias | Espelhamento de porta/TAP, flow logs | Zeek, Suricata, Corelight, Darktrace, Vectra |
| **SOAR** | Orquestra e automatiza resposta com playbooks | APIs das outras ferramentas | Splunk SOAR (antigo Phantom), Cortex XSOAR, Tines, Shuffle (open source) |
| **UEBA** | Modela o comportamento normal de usuários e entidades e aponta desvios | Logs de identidade, acesso e atividade | Microsoft Sentinel UEBA, Exabeam, Securonix |

## Como elas se encaixam

```text
 Endpoints (EDR/Sysmon) ─┐
 Rede (Zeek/Suricata) ───┼──► SIEM / XDR ──► Alertas ──► Analista ──► SOAR (resposta automatizada)
 Identidade (AD/Entra) ──┤        ▲
 Nuvem e SaaS ───────────┘        └── UEBA e threat intel enriquecem
```

- **Visibilidade vem antes de detecção.** Se o log não chega ao SIEM, nenhuma regra resolve. Mantenha um inventário de fontes e verifique a ingestão continuamente: uma fonte que para de enviar dados em silêncio é um ponto cego.
- **Normalização** (Elastic Common Schema, Splunk CIM, ASIM no Sentinel) permite escrever uma regra que funcione para várias fontes.
- **Retenção:** defina quanto tempo cada tipo de log fica disponível para busca. Muitas intrusões são descobertas meses depois do acesso inicial.
