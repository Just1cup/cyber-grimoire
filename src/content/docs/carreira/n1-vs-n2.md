---
title: Matriz de competências N1 vs N2
description: "Num SOC, o analista N1 faz a primeira triagem dos alertas e o N2 aprofunda a investigação. Esta página compara, competência por competência, o que se espera de cada nível."
nivel: basico
prerequisitos:
  - carreira/roadmap
sidebar:
  order: 2
---

Um analista **N1** monitora a fila de alertas, faz a triagem inicial e segue playbooks e procedimentos padrão. Ele decide rapidamente se um alerta é ruído, se pode ser fechado com justificativa ou se precisa ser escalado.

Um analista **N2** trabalha com mais autonomia: investiga os alertas escalados e os casos complexos, correlaciona fontes diferentes, determina escopo e causa raiz, conduz a contenção junto com as equipes responsáveis, cria e ajusta detecções e melhora os playbooks que o N1 usa.

A fronteira muda de organização para organização. Use a matriz abaixo como referência, não como contrato.

| Competência | N1 | N2 |
|---|---|---|
| **Monitoramento e triagem** | Interpreta alertas pré-definidos e aplica o playbook. | Cria e ajusta regras, define limiares e critérios de severidade. |
| **Análise de logs** | Busca indicadores simples (IP, hash, usuário, domínio). | Correlaciona várias fontes e reconstrói a sequência de TTPs do adversário. |
| **Redes e protocolos** | Conhece IP, TCP/UDP, DNS e HTTP no nível básico. | Analisa tráfego em detalhe (PCAP, Zeek, TLS/SNI, JA3/JA4), reconhece C2 e exfiltração. |
| **Sistemas operacionais** | Lê alertas de EDR e conhece o básico de Windows e Linux. | Domina artefatos do Windows (eventos, registro, Sysmon) e do Linux (journald, auditd, persistência). |
| **Identidade** | Reconhece eventos de logon e falha de autenticação. | Investiga abusos de Kerberos (Kerberoasting, Golden/Silver Ticket), DCSync, AD CS e Entra ID. |
| **Vulnerabilidades** | Usa CVSS e o boletim do fornecedor para priorizar. | Combina CVSS, EPSS e KEV com o contexto do ativo e cria detecções para exploração. |
| **Ferramentas do SOC** | Opera SIEM e EDR conforme a rotina. | Integra novas fontes de log, constrói dashboards e consultas avançadas. |
| **Detecção** | Aplica regras Sigma e consultas existentes. | Escreve detecções (SPL, KQL, ES\|QL, AQL, Sigma), testa e mede falsos positivos. |
| **Hunting e CTI** | Verifica IOCs recebidos. | Conduz caçadas baseadas em hipóteses, mapeadas em ATT&CK, e transforma achados em detecções. |
| **Malware e DFIR** | Identifica malware comum pelo EDR. | Faz análise estática e dinâmica básica, coleta evidências e monta linhas do tempo. |
| **Nuvem** | Acompanha alertas de serviços de nuvem. | Investiga CloudTrail, Activity Log, Entra ID e audit logs de Kubernetes. |
| **Automação** | Executa scripts prontos. | Escreve automações (APIs de EDR/SIEM, parsers, enriquecimento de IOC). |
| **Comunicação** | Registra o caso seguindo o template. | Escreve relatórios técnicos e executivos e comunica risco à gestão. |

:::tip[Como usar a matriz]
Marque cada linha com a nota da [autoavaliação](/carreira/autoavaliacao/) (0 a 5). As linhas com nota até 2 viram prioridade no seu [roadmap](/carreira/roadmap/).
:::
