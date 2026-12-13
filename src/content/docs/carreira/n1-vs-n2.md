---
title: Matriz de competências N1 vs N2
description: "Num SOC, o analista N1 faz a primeira triagem dos alertas e o N2 aprofunda a investigação. Esta página compara, competência por competência, o que se espera de cada nível."
nivel: basico
prerequisitos:
  - carreira/roadmap
sidebar:
  order: 2
---

**Em poucas palavras:** num SOC organizado por níveis, o **N1** recebe os alertas, faz a triagem e decide o que precisa de atenção; o **N2** investiga a fundo o que foi escalado, conduz a contenção e melhora as detecções. Esta página mostra como é o dia de cada um na Hanabi Pay e compara, competência por competência, o que se espera de cada nível. A primeira coluna da matriz mostra o que um iniciante, antes do primeiro emprego, já deveria saber ao terminar a Parte VIII deste livro.

Um analista **N1** monitora a fila de alertas, faz a triagem inicial e segue playbooks e procedimentos padrão. Ele decide rapidamente se um alerta é ruído, se pode ser fechado com justificativa ou se precisa ser escalado.

Um analista **N2** trabalha com mais autonomia: investiga os alertas escalados e os casos complexos, correlaciona fontes diferentes, determina escopo e causa raiz, conduz a contenção junto com as equipes responsáveis, cria e ajusta detecções e melhora os playbooks que o N1 usa.

A fronteira muda de organização para organização. Use a matriz abaixo como referência, não como contrato.

## Um dia na Hanabi Pay

**Júlia Andrade, N1.** Começa o turno lendo a passagem de plantão do turno anterior. Na fila, 23 alertas. Um "login de país incomum" de um vendedor: ela confere o calendário, o dispositivo e o histórico, confirma por telefone que ele está numa feira em Buenos Aires e fecha como benigno verdadeiro, com a justificativa escrita. Um "PowerShell codificado" no `FS01`: o processo pai é o agente de gerenciamento, o comando é o mesmo de todos os dias, e existe uma exceção documentada que deveria tê-lo filtrado; ela fecha e abre um pedido de ajuste da regra. Um "acesso a domínio recém-registrado" a partir da estação de alguém do financeiro, com um download de `.zip`: ela coleta o contexto (quem, quando, de onde veio o link, o que o EDR mostra), não encontra explicação legítima e **escala** para o N2, com tudo anotado.

**Bruno Tanaka, N2.** Recebe o caso da Júlia, encontra um processo filho estranho na estação, confirma que é malicioso, isola a máquina com autorização e procura o mesmo domínio e o mesmo hash no resto da empresa. À tarde, dedica duas horas a uma caçada planejada ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)) e revisa a regra que a Júlia pediu para ajustar. No fim do dia, atualiza o playbook de phishing com um passo que faltou.

Repare na diferença: a Júlia decide **se** algo merece investigação, rapidamente e com justificativa; o Bruno decide **o que aconteceu** e **o que fazer**, e melhora o sistema para que a próxima triagem seja mais fácil. Os dois trabalhos dependem um do outro: um N1 que escala tudo afoga o N2; um que fecha tudo deixa ataques passarem.

| Competência | Iniciante (fim deste livro) | N1 | N2 |
|---|---|---|---|
| **Monitoramento e triagem** | Explica a diferença entre evento, alerta e incidente e lê um alerta sem tirar conclusões além dos dados. | Interpreta alertas pré-definidos e aplica o playbook. | Cria e ajusta regras, define limiares e critérios de severidade. |
| **Análise de logs** | Desmonta um log campo a campo, reconstrói o evento em palavras e diz o que ele prova e o que não prova. | Busca indicadores simples (IP, hash, usuário, domínio). | Correlaciona várias fontes e reconstrói a sequência de TTPs do adversário. |
| **Redes e protocolos** | Explica endereço IP, porta, DNS, o handshake TCP e o caminho de uma requisição até um site. | Conhece IP, TCP/UDP, DNS e HTTP no nível básico. | Analisa tráfego em detalhe (PCAP, Zeek, TLS/SNI, JA3/JA4), reconhece C2 e exfiltração. |
| **Sistemas operacionais** | Usa a linha de comando do Windows e do Linux, entende processos, permissões e onde ficam os logs. | Lê alertas de EDR e conhece o básico de Windows e Linux. | Domina artefatos do Windows (eventos, registro, Sysmon) e do Linux (journald, auditd, persistência). |
| **Identidade** | Explica autenticação, autorização, MFA e o básico de Kerberos e do Active Directory. | Reconhece eventos de logon e falha de autenticação. | Investiga abusos de Kerberos (Kerberoasting, Golden/Silver Ticket), DCSync, AD CS e Entra ID. |
| **Vulnerabilidades** | Explica vulnerabilidade, exploit, CVE e CVSS, e por que CVSS não é risco. | Usa CVSS e o boletim do fornecedor para priorizar. | Combina CVSS, EPSS e KEV com o contexto do ativo e cria detecções para exploração. |
| **Ferramentas do SOC** | Sabe o que fazem SIEM, EDR, NDR e SOAR, e o que cada um enxerga. | Opera SIEM e EDR conforme a rotina. | Integra novas fontes de log, constrói dashboards e consultas avançadas. |
| **Detecção** | Lê uma consulta simples linha por linha e entende falso positivo e falso negativo. | Aplica regras Sigma e consultas existentes. | Escreve detecções (SPL, KQL, ES\|QL, AQL, Sigma), testa e mede falsos positivos. |
| **Hunting e CTI** | Conhece o ATT&CK e a Pirâmide da Dor; sabe consultar um indicador em fontes públicas sem expor dados. | Verifica IOCs recebidos. | Conduz caçadas baseadas em hipóteses, mapeadas em ATT&CK, e transforma achados em detecções. |
| **Malware e DFIR** | Sabe por que não executar arquivos suspeitos, o que é um hash e o que é a ordem de volatilidade. | Identifica malware comum pelo EDR. | Faz análise estática e dinâmica básica, coleta evidências e monta linhas do tempo. |
| **Nuvem** | Explica responsabilidade compartilhada e plano de controle e de dados. | Acompanha alertas de serviços de nuvem. | Investiga CloudTrail, Activity Log, Entra ID e audit logs de Kubernetes. |
| **Automação** | Escreve um script curto em Bash ou Python que lê um arquivo e conta algo. | Executa scripts prontos. | Escreve automações (APIs de EDR/SIEM, parsers, enriquecimento de IOC). |
| **Raciocínio investigativo** | Separa observação, hipótese, evidência e conclusão. | Considera mais de uma explicação antes de fechar um alerta. | Usa técnicas estruturadas (ACH), declara o nível de confiança e as lacunas. |
| **Comunicação** | Escreve um resumo claro, separando fato de inferência. | Registra o caso seguindo o template. | Escreve relatórios técnicos e executivos e comunica risco à gestão. |

:::tip[Como usar a matriz]
Dê uma nota de 0 a 5 a cada linha na [autoavaliação](/carreira/autoavaliacao/): ela calcula o resultado na hora e guarda o histórico no seu navegador. As linhas com nota até 2 viram prioridade no seu [roadmap](/carreira/roadmap/).
:::

## Fontes

- NIST. [NICE Framework (SP 800-181 Rev. 1)](https://csrc.nist.gov/pubs/sp/800/181/r1/final), com os papéis de trabalho de defesa e de resposta a incidentes.
- MITRE. [11 Strategies of a World-Class Cybersecurity Operations Center](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center), 2022.
- CISA. [Cybersecurity Workforce Training Guide](https://www.cisa.gov/resources-tools/resources/cybersecurity-workforce-training-guide).
