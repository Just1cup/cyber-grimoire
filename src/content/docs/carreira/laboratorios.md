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

**Em poucas palavras:** ler sobre um ataque e vê-lo nos logs são coisas muito diferentes. Um laboratório é um ambiente seu, isolado, onde você pode gerar atividade (normal e maliciosa, simulada), ver o que cada ação deixa nos registros e treinar a investigação sem risco para ninguém. Este capítulo começa com um laboratório mínimo, que roda num computador comum, e avança até um SIEM com telemetria real, honeypots e os casos da Hanabi Pay.

## Do que você precisa

| Recurso | Mínimo | Confortável | Observação |
|---|---|---|---|
| Memória RAM | 8 GB | 16 a 32 GB | Cada VM Windows pede pelo menos 4 GB; o Elastic, outros 4 GB |
| Disco | 100 GB livres | SSD com 250 GB ou mais | Logs e imagens de VM crescem rápido |
| Virtualizador | VirtualBox (gratuito) | VMware Workstation ou Hyper-V, ou KVM no Linux | Snapshots são essenciais: tire um antes de cada teste |
| Sistemas | Uma VM Linux | Linux + Windows 10/11 + Windows Server como controlador de domínio | A Microsoft oferece versões de avaliação gratuitas do Windows e do Windows Server |

Sem computador para isso? Comece pelos **datasets prontos** (seção 4), que só exigem um navegador.

:::caution[Regras do laboratório]
Use ambientes isolados, contas e dados sintéticos. Simule técnicas com ferramentas feitas para isso (Atomic Red Team, Caldera) e nunca rode malware real fora de uma VM isolada e descartável. Honeypots expostos à internet exigem cuidado redobrado: isole-os de qualquer outra rede sua.
:::

## 0. Primeiro laboratório: os seus próprios logs

**Objetivo:** perder o medo dos logs, olhando atividade que você mesmo gerou.

1. Crie uma VM Linux (Ubuntu Server, por exemplo) e ative o SSH.
2. Da sua máquina, tente entrar com uma senha errada três vezes e depois com a certa.
3. Na VM, leia o resultado: `sudo grep sshd /var/log/auth.log | tail -20` ou `sudo journalctl -u ssh --since "10 minutes ago"`.
4. Identifique cada tentativa, o IP de origem, o usuário e o resultado, e conte as falhas com o script de [Programação para analistas](/computacao/programacao/).
5. Repita com `sudo` e com a criação de um usuário (`sudo adduser teste`), e encontre os registros correspondentes.

**Entrega:** uma tabela com cada ação que você fez, o horário, o registro que ela gerou e o que cada campo significa. É o mesmo exercício do log de firewall, agora com dados reais.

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

**Hanabi Pay** é uma fintech fictícia criada para exercícios ([apresentação completa](/comece-aqui/hanabi-pay/)). Os três casos aparecem ao longo do livro, cada um investigado em detalhe num capítulo; aqui, a proposta é **reproduzi-los** no seu laboratório e investigar como se fossem reais:

| Caso | Enredo | O que praticar |
|---|---|---|
| **HP-01: Fatura urgente** | Uma analista financeira recebe "fatura vencida" com link para página falsa de login da Microsoft. Duas horas depois, aparece uma regra de caixa de correio que encaminha e-mails com "pagamento" para um endereço externo. | Logs do Entra ID, roubo de sessão (AitM), `New-InboxRule`, escopo de BEC |
| **HP-02: Serviço barulhento** | A conta `svc_backup` faz logon em 12 servidores numa madrugada, logo depois de uma estação de TI pedir tickets RC4 para dezenas de SPNs. | Kerberoasting (4769), movimentação lateral (4624 tipo 3), contenção de identidade |
| **HP-03: Bucket esquecido** | Um bucket de armazenamento com relatórios de transações recebe `PutBucketPolicy` tornando-o público, seguido de downloads vindos de um ASN de VPS. | CloudTrail, chaves de acesso, impacto em dados e comunicação de incidente |

Onde cada caso está investigado no livro: HP-01 em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/) e [Do log ao alerta](/logs/do-log-ao-alerta/#montar-uma-linha-do-tempo); HP-02 em [Metodologia de investigação](/investigacao/metodologia/#o-caso-hp-02-do-alerta-ao-encerramento) e [Comunicação e relatórios](/investigacao/relatorios/); HP-03 em [Segurança em nuvem](/nuvem-automacao/nuvem/#o-caso-hp-03-do-alerta-à-contenção). Tente investigar **antes** de ler a versão do livro e compare depois.

Como reproduzir: o HP-02 se reproduz por completo num laboratório com controlador de domínio (crie uma conta de serviço com SPN e senha fraca e rode o teste T1558.003 do Atomic Red Team); o HP-01 exige um locatário de teste do Microsoft 365 (o programa de desenvolvedores da Microsoft já ofereceu ambientes de teste, verifique as condições atuais); o HP-03 se reproduz numa conta AWS própria, no nível gratuito, com um bucket **sem dados reais** e o CloudTrail ligado.

Para cada caso, entregue: linha do tempo, hipóteses consideradas, técnicas ATT&CK, contenção proposta, uma detecção nova e um [relatório](/investigacao/relatorios/) de uma página.

## Fontes

- Elastic. [Run Elasticsearch locally (start-local)](https://www.elastic.co/docs/deploy-manage/deploy/self-managed/local-development-installation-quickstart).
- Microsoft. [Sysmon](https://learn.microsoft.com/sysinternals/downloads/sysmon) e [Evaluation Center](https://www.microsoft.com/en-us/evalcenter).
- Red Canary. [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team); MITRE. [Caldera](https://caldera.mitre.org/).
- Splunk. [Boss of the SOC (BOTS) datasets](https://github.com/splunk/botsv3); OTRF. [Security-Datasets](https://github.com/OTRF/Security-Datasets).
- Telekom Security. [T-Pot](https://github.com/telekom-security/tpotce); Cowrie. [Cowrie SSH/Telnet honeypot](https://github.com/cowrie/cowrie).
- abuse.ch. [URLhaus](https://urlhaus.abuse.ch/) e [ThreatFox](https://threatfox.abuse.ch/).
