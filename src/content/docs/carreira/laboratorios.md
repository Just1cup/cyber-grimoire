---
title: Laboratórios práticos
description: "Como montar um ambiente seguro para praticar detecção e investigação sem risco, com roteiros prontos e o cenário de uma empresa fictícia (Hanabi Pay) para treinar como num caso real."
nivel: intermediario
prerequisitos:
  - deteccao/panorama
  - investigacao/metodologia
sidebar:
  order: 4
---

:::caution[Regras do laboratório]
Use ambientes isolados, contas e dados sintéticos. Simule técnicas com ferramentas feitas para isso (Atomic Red Team, Caldera) e nunca rode malware real fora de uma VM isolada e descartável. Honeypots expostos à internet exigem cuidado redobrado: isole-os de qualquer outra rede sua.
:::

## 1. SIEM doméstico com telemetria real

**Objetivo:** ver com os próprios olhos como cada técnica aparece nos logs.

- Suba o Elastic com o script oficial `start-local` (ou o Splunk Free, ou o Security Onion).
- Crie uma VM Windows com Sysmon e Elastic Agent (ou Splunk Universal Forwarder) e, se possível, um controlador de domínio de teste.
- Rode testes do **Atomic Red Team** (ex.: T1059.001, T1003.001, T1558.003) e encontre cada um no SIEM.
- **Entrega:** uma detecção escrita e testada para cada técnica simulada.

## 2. Correlação de IOCs

**Objetivo:** cruzar threat intel com telemetria.

- Ingerir feeds da abuse.ch (URLhaus, ThreatFox) pela integração de Threat Intelligence do Elastic, ou montar um MISP.
- Cruzar os indicadores com logs de DNS e proxy do laboratório (regras de *indicator match*).
- **Entrega:** um dashboard de correspondências e a análise de falsos positivos (domínios compartilhados, CDNs).

## 3. Honeypot em nuvem

**Objetivo:** observar ataques reais da internet com segurança.

- Uma VM pequena em qualquer provedor de nuvem, com T-Pot ou Cowrie (SSH/Telnet), em conta separada e sem nenhum segredo.
- Envie os logs para o seu SIEM e analise as origens (ASN, país, GreyNoise), as credenciais tentadas e os comandos executados.
- **Entrega:** relatório semanal com os padrões observados.

## 4. Datasets prontos

Sem infraestrutura? Use dados já gravados:

- **Splunk BOTS** (Boss of the SOC): cenários completos com perguntas.
- **OTRF Security-Datasets:** eventos de técnicas ATT&CK simuladas.
- **CyberDefenders** e **Blue Team Labs Online:** desafios com PCAP, logs e imagens forenses.

## 5. Cenário fictício: Hanabi Pay

**Hanabi Pay** é uma fintech fictícia criada para exercícios. Use os dados do seu laboratório e investigue estes casos como se fossem reais:

| Caso | Enredo | O que praticar |
|---|---|---|
| **HP-01: Fatura urgente** | Uma analista financeira recebe "fatura vencida" com link para página falsa de login da Microsoft. Duas horas depois, aparece uma regra de caixa de correio que encaminha e-mails com "pagamento" para um endereço externo. | Logs do Entra ID, roubo de sessão (AitM), `New-InboxRule`, escopo de BEC |
| **HP-02: Serviço barulhento** | A conta `svc_backup` faz logon em 12 servidores numa madrugada, logo depois de uma estação de TI pedir tickets RC4 para dezenas de SPNs. | Kerberoasting (4769), movimentação lateral (4624 tipo 3), contenção de identidade |
| **HP-03: Bucket esquecido** | Um bucket de armazenamento com relatórios de transações recebe `PutBucketPolicy` tornando-o público, seguido de downloads vindos de um ASN de VPS. | CloudTrail, chaves de acesso, impacto em dados e comunicação de incidente |

Para cada caso, entregue: linha do tempo, hipóteses consideradas, técnicas ATT&CK, contenção proposta, uma detecção nova e um [relatório](/investigacao/relatorios/) de uma página.
