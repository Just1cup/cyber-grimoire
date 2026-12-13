---
title: Plataformas mais usadas
description: "Uma visita guiada às ferramentas mais usadas no mercado (Splunk, Elastic, Microsoft Sentinel e Defender XDR, QRadar, CrowdStrike, Zeek e Sysmon): para que serve cada uma e o que você encontra nelas no dia a dia."
nivel: intermediario
prerequisitos:
  - deteccao/panorama
sidebar:
  order: 2
---

**Em poucas palavras:** o capítulo anterior apresentou as **categorias** de ferramentas. Este apresenta os **produtos** que você mais vai encontrar em vagas e em SOCs reais, com o vocabulário de cada um. Não é preciso dominar todos: os conceitos se repetem. Quem entende bem um SIEM aprende outro em semanas. O que muda é o nome das coisas e a linguagem de consulta.

## Como comparar plataformas

Antes de olhar produto por produto, estas são as perguntas que valem para qualquer um:

| Pergunta | Por que importa |
|---|---|
| **Onde ficam os dados?** | Na nuvem do fornecedor, na nuvem da empresa ou nos próprios servidores. Afeta custo, privacidade, LGPD e quem administra |
| **Como os dados são organizados?** | Índices, tabelas, _sourcetypes_. É o que você escreve no começo de cada consulta |
| **Qual o esquema de campos?** | ECS, CIM, ASIM. Define se o campo se chama `source.ip`, `src_ip` ou `IpAddress` |
| **Qual a linguagem de consulta?** | SPL, KQL, ES\|QL, AQL. É a sua ferramenta de trabalho diária |
| **Como se cobra?** | Por volume ingerido por dia, por máquina, por usuário. Influencia quais logs a empresa decide guardar, e portanto o que você vai conseguir ver |
| **Que regras vêm prontas?** | Bibliotecas de detecção mantidas pelo fornecedor poupam meses de trabalho |

:::note[Sobre os nomes]
Fornecedores renomeiam produtos com frequência: o Azure Sentinel virou Microsoft Sentinel, o Microsoft 365 Defender virou Defender XDR, o Chronicle virou Google SecOps. Na dúvida, procure a documentação oficial atual.
:::

## Splunk

SIEM consolidado, com a linguagem **SPL** (Search Processing Language). O Splunk Enterprise Security acrescenta notable events, correlação e frameworks de risco (RBA, Risk-Based Alerting). Os dados são organizados em índices e *sourcetypes*, e o Common Information Model (CIM) normaliza campos entre fontes. Na tela, o analista trabalha numa barra de busca onde escreve SPL, e os resultados aparecem como eventos, tabelas ou gráficos. Desde 2024, o Splunk pertence à Cisco. Exemplos em [Linguagens de consulta](/deteccao/linguagens-de-consulta/#spl-splunk).

## Elastic Security

Elasticsearch + Kibana, com coleta pelo **Elastic Agent** gerenciado pelo Fleet (as integrações substituíram boa parte dos Beats). Oferece:

- **KQL (Kibana Query Language)** para filtros rápidos e **Lucene** como alternativa;
- **EQL** para sequências de eventos;
- **ES|QL**, linguagem de pipes para agregação e análise;
- motor nativo de **regras de detecção** (centenas de regras prontas e mantidas pela Elastic) e o **Elastic Defend** como EDR.

Os campos seguem o Elastic Common Schema (ECS): `process.name`, `user.name`, `source.ip`, `event.code`...

Os dados ficam em **índices** e **data streams** com nomes que indicam a origem, como `logs-system.security-default` (eventos de segurança do Windows) ou `logs-zeek.connection-default`. Na tela, o **Discover** do Kibana mostra os eventos brutos com filtros; a área **Security** reúne alertas, regras, linhas do tempo de investigação e a visão de cada host e usuário. Pode ser instalado nos próprios servidores (como na Hanabi Pay) ou contratado como serviço em nuvem.

**Na Hanabi Pay:** o `SIEM01` roda Elastic Security. Uma busca por eventos de logon com falha na estação da Marina, no Discover, usando KQL:

```text
event.code : "4625" and host.name : "HNB-WS-042"
```

A linguagem de cada filtro é explicada em [Linguagens de consulta](/deteccao/linguagens-de-consulta/).

## Microsoft Sentinel e Defender XDR

- **Microsoft Sentinel** (antigo Azure Sentinel): SIEM em nuvem sobre o Log Analytics, consultado com **KQL (Kusto Query Language)**. Tabelas comuns: `SecurityEvent`, `SigninLogs`, `AuditLogs`, `AzureActivity`, `CommonSecurityLog`.
- **Microsoft Defender XDR**: o *advanced hunting* também usa KQL, com tabelas como `DeviceProcessEvents`, `DeviceNetworkEvents`, `DeviceLogonEvents`, `EmailEvents` e `IdentityLogonEvents`. Consultas podem virar **regras de detecção personalizadas**.

Os nomes das tabelas dizem a origem: `Device...` vem do Defender for Endpoint, `Email...` do Defender for Office 365, `Identity...` do Defender for Identity (que monitora o Active Directory), `SigninLogs` e `AuditLogs` do Entra ID. Na Hanabi Pay, o caso **HP-01** foi investigado com as tabelas de login do Entra ID e os registros de auditoria do Exchange Online.

:::caution[Dois "KQL" diferentes]
**Kusto Query Language** (Microsoft) e **Kibana Query Language** (Elastic) têm a mesma sigla e nada mais em comum. A primeira é uma linguagem completa de pipes; a segunda é só um filtro.
:::

## IBM QRadar

SIEM com a linguagem **AQL** (Ariel Query Language), de sintaxe parecida com SQL. Trabalha com *offenses* (agrupamento de eventos relacionados), regras de correlação e *building blocks*. Os eventos são classificados por QID (identificador de evento normalizado) e por tipo de fonte de log.

## Google SecOps

O antigo **Chronicle**, SIEM em nuvem do Google, com a linguagem **YARA-L** para regras (inspirada no YARA, mas aplicada a eventos) e o modelo de dados **UDM** (_Unified Data Model_). Destaca-se pela retenção longa incluída no preço.

## CrowdStrike Falcon

EDR/XDR nativo em nuvem, com agente leve. Investigação pelo console e por consultas (Event Search / Advanced Event Search), Threat Graph para correlação, Real Time Response para coleta e remediação remotas e APIs para integração com SIEM e SOAR.

## Zeek e Suricata

- **Zeek:** monitor de rede que transforma tráfego em logs ricos por protocolo e permite scripts próprios para detecções específicas.
- **Suricata:** IDS/IPS por assinaturas (compatível com boa parte das regras do Snort), com saída em `eve.json` e extração de metadados de protocolos.

O Security Onion é uma distribuição gratuita que integra os dois e serve muito bem como laboratório.

## Security Onion, Wazuh e outras opções gratuitas

Para estudar e para empresas pequenas, há plataformas gratuitas e abertas: o **Security Onion** (citado acima), o **Wazuh** (SIEM e agente de endpoint de código aberto, baseado no OSSEC, com detecção de intrusão em host, inventário e verificação de conformidade) e as versões gratuitas do **Elastic** e do **Splunk** (esta com limite de volume diário). Os laboratórios sugeridos em [Laboratórios](/carreira/laboratorios/) usam várias delas.

## Sysmon

Ferramenta gratuita da Microsoft (Sysinternals) que gera telemetria detalhada de processos, rede, arquivos, registro e WMI no Windows. É uma das fontes de maior valor por custo para alimentar qualquer SIEM. Detalhes dos eventos em [Windows para defensores](/fundamentos/windows/#sysmon-mais-olhos-no-windows). Existe também o Sysmon for Linux.

## Tradução rápida entre plataformas

O mesmo conceito tem nomes diferentes em cada produto:

| Conceito | Splunk | Elastic | Microsoft Sentinel | QRadar |
|---|---|---|---|---|
| Onde os dados ficam | índice (`index`) | índice ou data stream | tabela do Log Analytics | banco Ariel (`events`, `flows`) |
| Tipo de fonte | `sourcetype` | `data_stream.dataset` | nome da tabela | tipo de fonte de log |
| Esquema comum | CIM | ECS | ASIM | QID e categorias |
| Linguagem de busca | SPL | KQL (filtro), ES\|QL, EQL | KQL (Kusto) | AQL |
| Agrupamento de alertas | _notable event_ / _finding_ | alerta e caso | incidente | _offense_ |
| Regras prontas | Security Content | Detection Rules | Content Hub | apps do App Exchange |

## Exercícios

1. Você entra num SOC que usa Microsoft Sentinel, mas só conhece Elastic. Que conceitos você já sabe e o que precisa aprender?
2. Por que o modelo de cobrança por volume de dados ingeridos afeta o trabalho do analista?
3. Qual a diferença entre o KQL do Kibana e o KQL do Sentinel?
4. Na Hanabi Pay, em quais tabelas do Microsoft Defender XDR e do Sentinel você buscaria: (a) o processo que fez os pedidos de ticket do caso HP-02; (b) o login do atacante no caso HP-01?

<details>
<summary>Respostas comentadas</summary>

1. Os conceitos são os mesmos: fontes de dados, normalização, regras, alertas e incidentes, investigação. Precisa aprender a linguagem (KQL do Kusto), os nomes das tabelas (`SecurityEvent`, `SigninLogs`, `Device...`) e o esquema ASIM. A lógica das consultas (filtrar, agrupar, contar) se transfere.
2. Porque a empresa, para economizar, pode deixar de enviar fontes "caras" e volumosas ao SIEM (DNS, proxy, Sysmon completo) ou reduzir a retenção. O analista fica sem essas fontes justamente quando precisa delas numa investigação. Saber o que **não** está no SIEM é tão importante quanto saber o que está.
3. O da Elastic (_Kibana Query Language_) é apenas um filtro de eventos, sem agregação nem transformação. O da Microsoft (_Kusto Query Language_) é uma linguagem completa, com pipes, agregações, junções e funções. Só a sigla é igual.
4. (a) `DeviceProcessEvents` (processos na `HNB-IT-07`) e, para o lado do controlador de domínio, `SecurityEvent` com `EventID == 4769` ou `IdentityLogonEvents`/`IdentityDirectoryEvents` do Defender for Identity. (b) `SigninLogs`, filtrando pela conta `marina.costa` e pelo IP `203.0.113.45`, e `AADNonInteractiveUserSignInLogs` para os logins feitos com o cookie roubado.

</details>

## Fontes

- Splunk. [Splunk Enterprise Security documentation](https://help.splunk.com/en/splunk-enterprise-security-8) e [Common Information Model](https://help.splunk.com/en/splunk-enterprise/common-information-model).
- Elastic. [Elastic Security documentation](https://www.elastic.co/docs/solutions/security) e [ECS Reference](https://www.elastic.co/docs/reference/ecs).
- Microsoft Learn. [Microsoft Sentinel documentation](https://learn.microsoft.com/azure/sentinel/) e [Advanced hunting schema](https://learn.microsoft.com/defender-xdr/advanced-hunting-schema-tables).
- IBM. [QRadar Ariel Query Language](https://www.ibm.com/docs/en/qradar-common?topic=aql-ariel-query-language).
- Google Cloud. [Google Security Operations documentation](https://cloud.google.com/chronicle/docs).
- CrowdStrike. [Falcon Platform](https://www.crowdstrike.com/platform/).
- Zeek. [Documentation](https://docs.zeek.org/); OISF. [Suricata documentation](https://docs.suricata.io/); Security Onion Solutions. [Security Onion documentation](https://docs.securityonion.net/); Wazuh. [Documentation](https://documentation.wazuh.com/).
- Microsoft Learn. [Sysmon](https://learn.microsoft.com/sysinternals/downloads/sysmon).
