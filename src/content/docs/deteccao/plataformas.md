---
title: Plataformas mais usadas
description: "Uma visita guiada às ferramentas mais usadas no mercado (Splunk, Elastic, Microsoft Sentinel e Defender XDR, QRadar, CrowdStrike, Zeek e Sysmon): para que serve cada uma e o que você encontra nelas no dia a dia."
nivel: intermediario
prerequisitos:
  - deteccao/panorama
sidebar:
  order: 2
---

## Splunk

SIEM consolidado, com a linguagem **SPL** (Search Processing Language). O Splunk Enterprise Security acrescenta notable events, correlação e frameworks de risco (RBA, Risk-Based Alerting). Os dados são organizados em índices e *sourcetypes*, e o Common Information Model (CIM) normaliza campos entre fontes. Exemplos em [Linguagens de consulta](/deteccao/linguagens-de-consulta/#spl-splunk).

## Elastic Security

Elasticsearch + Kibana, com coleta pelo **Elastic Agent** gerenciado pelo Fleet (as integrações substituíram boa parte dos Beats). Oferece:

- **KQL (Kibana Query Language)** para filtros rápidos e **Lucene** como alternativa;
- **EQL** para sequências de eventos;
- **ES|QL**, linguagem de pipes para agregação e análise;
- motor nativo de **regras de detecção** (centenas de regras prontas e mantidas pela Elastic) e o **Elastic Defend** como EDR.

Os campos seguem o Elastic Common Schema (ECS): `process.name`, `user.name`, `source.ip`, `event.code`...

## Microsoft Sentinel e Defender XDR

- **Microsoft Sentinel** (antigo Azure Sentinel): SIEM em nuvem sobre o Log Analytics, consultado com **KQL (Kusto Query Language)**. Tabelas comuns: `SecurityEvent`, `SigninLogs`, `AuditLogs`, `AzureActivity`, `CommonSecurityLog`.
- **Microsoft Defender XDR**: o *advanced hunting* também usa KQL, com tabelas como `DeviceProcessEvents`, `DeviceNetworkEvents`, `DeviceLogonEvents`, `EmailEvents` e `IdentityLogonEvents`. Consultas podem virar **regras de detecção personalizadas**.

:::caution[Dois "KQL" diferentes]
**Kusto Query Language** (Microsoft) e **Kibana Query Language** (Elastic) têm a mesma sigla e nada mais em comum. A primeira é uma linguagem completa de pipes; a segunda é só um filtro.
:::

## IBM QRadar

SIEM com a linguagem **AQL** (Ariel Query Language), de sintaxe parecida com SQL. Trabalha com *offenses* (agrupamento de eventos relacionados), regras de correlação e *building blocks*. Os eventos são classificados por QID (identificador de evento normalizado) e por tipo de fonte de log.

## CrowdStrike Falcon

EDR/XDR nativo em nuvem, com agente leve. Investigação pelo console e por consultas (Event Search / Advanced Event Search), Threat Graph para correlação, Real Time Response para coleta e remediação remotas e APIs para integração com SIEM e SOAR.

## Zeek e Suricata

- **Zeek:** monitor de rede que transforma tráfego em logs ricos por protocolo e permite scripts próprios para detecções específicas.
- **Suricata:** IDS/IPS por assinaturas (compatível com boa parte das regras do Snort), com saída em `eve.json` e extração de metadados de protocolos.

O Security Onion é uma distribuição gratuita que integra os dois e serve muito bem como laboratório.

## Sysmon

Ferramenta gratuita da Microsoft (Sysinternals) que gera telemetria detalhada de processos, rede, arquivos, registro e WMI no Windows. É uma das fontes de maior valor por custo para alimentar qualquer SIEM. Detalhes dos eventos em [Windows para defensores](/fundamentos/windows/#sysmon). Existe também o Sysmon for Linux.
