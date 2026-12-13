---
title: SIEM, EDR, XDR, NDR, SOAR e UEBA
description: "O que é um SOC e como ele se organiza; SIEM, EDR, XDR, NDR, SOAR e UEBA explicados do zero, com o problema que cada um resolve, de onde tira os dados e o que enxerga e não enxerga; e como essas ferramentas trabalham juntas na Hanabi Pay para detectar e responder a ataques."
nivel: basico
prerequisitos:
  - logs/do-log-ao-alerta
sidebar:
  order: 1
---

**Em poucas palavras:** a defesa de uma empresa usa várias ferramentas, cada uma especializada num tipo de dado. O **EDR** vigia o que acontece dentro de cada computador; o **NDR** vigia a rede; o **SIEM** junta os logs de tudo num só lugar para buscar, correlacionar e alertar; o **SOAR** automatiza as respostas repetitivas; o **UEBA** aprende o comportamento normal e aponta desvios; o **XDR** tenta reunir várias dessas funções numa só plataforma. Nenhuma enxerga tudo. Este capítulo explica o que cada uma faz, por que existe e como elas se encaixam no trabalho de um SOC.

## Antes das ferramentas: o SOC

Um **SOC** (_Security Operations Center_, "centro de operações de segurança") é a equipe, os processos e as ferramentas responsáveis por **monitorar** o ambiente, **detectar** ameaças e **responder** a incidentes, em geral de forma contínua. Pode ser interno, terceirizado (um MSSP ou um serviço de MDR) ou misto.

A organização mais comum é por níveis, que você vai estudar em [N1 vs N2](/carreira/n1-vs-n2/):

| Nível | Papel | Na Hanabi Pay |
|---|---|---|
| **N1** | Triagem: recebe os alertas, coleta contexto, descarta falsos positivos, escala o que é suspeito | Júlia Andrade |
| **N2** | Investigação aprofundada, contenção, caça a ameaças | Bruno Tanaka |
| **N3 / especialistas** | Resposta a incidentes complexos, análise de malware, forense, engenharia de detecção | Terceirizado, sob demanda |
| **Gestão** | Prioridades, métricas, comunicação com a diretoria | Carla Mendes (CISO) |

As ferramentas existem para que essas pessoas consigam **ver** o que acontece e **agir** rápido. A regra que guia tudo: **visibilidade vem antes de detecção**. Não se detecta o que não se registra.

## As categorias, uma a uma

### SIEM: o lugar onde todos os logs se encontram

**O problema:** os logs estão espalhados por centenas de sistemas, em formatos diferentes, e somem com o tempo. Ninguém consegue correlacionar à mão o login no controlador de domínio com a conexão no firewall e o e-mail recebido.

**A solução:** o **SIEM** (_Security Information and Event Management_, "gerenciamento de informações e eventos de segurança") recebe os logs de todas as fontes, normaliza, guarda, permite buscar e executa regras de detecção continuamente. O nome junta duas categorias dos anos 1990 e 2000: SIM (guardar e analisar logs para auditoria) e SEM (correlacionar eventos em tempo real). Todo o caminho está em [Do log ao alerta](/logs/do-log-ao-alerta/).

**Enxerga:** tudo o que for enviado a ele, e só isso. **Não enxerga:** fontes que não foram configuradas, ou que pararam de enviar dados sem ninguém perceber.

**Na Hanabi Pay:** o `SIEM01`, com Elastic Security, recebe logs do Windows e do Sysmon, do Linux, do `FW01`, do `PROXY01`, do Zeek, do Microsoft 365 e Entra ID e da AWS.

### EDR: o que acontece dentro de cada computador

**O problema:** antivírus tradicionais comparam arquivos com uma lista de malwares conhecidos. Atacantes passaram a usar malware novo a cada ataque, ou nenhum malware: só PowerShell, ferramentas do sistema e credenciais roubadas.

**A solução:** o **EDR** (_Endpoint Detection and Response_, "detecção e resposta em endpoints") é um agente instalado em cada estação e servidor que registra **comportamentos**: cada processo criado (com quem o criou e a linha de comando), cada conexão de rede, cada arquivo e chave de registro alterados. Com isso, ele detecta padrões suspeitos e permite **responder** à distância: isolar a máquina da rede, encerrar um processo, coletar arquivos. O termo surgiu por volta de 2013.

**Enxerga:** em detalhe, o que acontece nas máquinas onde está instalado. **Não enxerga:** máquinas sem agente (impressoras, câmeras, equipamentos de rede, dispositivos pessoais, sistemas antigos) e, em geral, o tráfego entre outras máquinas.

**Na Hanabi Pay:** Microsoft Defender for Endpoint em todas as estações e servidores Windows e Linux, complementado pelo Sysmon.

### NDR: o que passa pela rede

**O problema:** há dispositivos sem agente, atacantes que desativam o EDR e comunicações que só aparecem na rede (beaconing, movimentação lateral, exfiltração).

**A solução:** o **NDR** (_Network Detection and Response_, "detecção e resposta em rede") analisa cópias do tráfego obtidas por espelhamento de porta (SPAN) ou TAP ([Pacotes e análise de tráfego](/redes/pacotes-e-trafego/)), ou registros de fluxo, e detecta anomalias e ameaças. Descende dos IDS dos anos 1990 e 2000 ([Segurança de rede](/redes/seguranca-de-rede/)).

**Enxerga:** quem falou com quem, quando, quanto, por qual protocolo, e o conteúdo do que não é cifrado. **Não enxerga:** o conteúdo do tráfego cifrado (vê apenas metadados como SNI, certificados e JA3/JA4) e o que não passa pelo ponto de captura.

**Na Hanabi Pay:** Zeek na saída para a internet, antes do NAT.

### XDR: juntar os sinais de vários lugares

**O problema:** com EDR, proteção de e-mail, proteção de identidade e segurança de nuvem em consoles separados, um único ataque gera alertas em quatro telas, e ninguém liga os pontos.

**A solução:** o **XDR** (_Extended Detection and Response_, "detecção e resposta estendidas") é uma plataforma que correlaciona automaticamente os sinais do endpoint com e-mail, identidade, nuvem e rede, agrupando alertas relacionados num **incidente** só. O termo apareceu por volta de 2018. Na prática, cada fabricante define XDR do seu jeito, e as melhores integrações costumam ser com os próprios produtos dele.

**Na Hanabi Pay:** o Defender for Endpoint faz parte do Microsoft Defender XDR, que também recebe sinais do Microsoft 365 e do Entra ID.

### SOAR: automatizar o repetitivo

**O problema:** cada alerta de phishing exige os mesmos dez passos: extrair os links, consultar a reputação, ver quem mais recebeu o e-mail, apagar das caixas, bloquear o remetente. Com 200 alertas por dia, o analista vira um copiador de dados entre telas.

**A solução:** o **SOAR** (_Security Orchestration, Automation and Response_, "orquestração, automação e resposta de segurança") executa **playbooks**, sequências de passos automatizados que conversam com as outras ferramentas por APIs. Ele faz o trabalho mecânico e deixa a decisão para a pessoa. A automação está detalhada em [Automação](/nuvem-automacao/automacao/).

**Cuidado:** automatizar uma ação de contenção errada (bloquear um IP de CDN, isolar o servidor de pagamentos) causa um incidente feito pela própria defesa. Ações de alto impacto devem pedir aprovação humana.

### UEBA: aprender o normal e apontar o desvio

**O problema:** regras fixas não pegam um atacante que usa uma conta válida, de um jeito "quase normal".

**A solução:** o **UEBA** (_User and Entity Behavior Analytics_, "análise de comportamento de usuários e entidades") constrói uma linha de base do comportamento de cada usuário, computador e aplicação (horários, locais, volumes, sistemas acessados) e aponta desvios, normalmente com uma pontuação de risco. Hoje costuma ser um módulo do SIEM ou do XDR, e não um produto separado.

**Cuidado:** "incomum" não é "malicioso". Uma viagem, uma mudança de cargo ou um projeto novo geram desvios legítimos.

## Resumo das categorias

| Categoria | Função | Fonte de dados | Exemplos |
|---|---|---|---|
| **SIEM** | Centraliza, normaliza e correlaciona logs; gera alertas por regras | Tudo que for enviado: endpoints, rede, identidade, nuvem, aplicações | Splunk Enterprise Security, Microsoft Sentinel, Elastic Security, IBM QRadar, Google SecOps |
| **EDR** | Telemetria profunda de endpoint e resposta: isolar host, matar processo, coletar artefatos | Agente no host (processos, arquivos, rede, registro) | Microsoft Defender for Endpoint, CrowdStrike Falcon, SentinelOne Singularity, Elastic Defend |
| **XDR** | Correlaciona EDR com e-mail, identidade, nuvem e rede numa única plataforma | Sensores do próprio fornecedor e integrações | Microsoft Defender XDR, Palo Alto Cortex XDR, CrowdStrike Falcon Insight XDR |
| **NDR** | Analisa tráfego para detectar ameaças e anomalias | Espelhamento de porta/TAP, flow logs | Zeek, Suricata, Corelight, Darktrace, Vectra |
| **SOAR** | Orquestra e automatiza resposta com playbooks | APIs das outras ferramentas | Splunk SOAR (antigo Phantom), Cortex XSOAR, Tines, Shuffle (open source) |
| **UEBA** | Modela o comportamento normal de usuários e entidades e aponta desvios | Logs de identidade, acesso e atividade | Microsoft Sentinel UEBA, Exabeam, Securonix |

Outras siglas que aparecem no dia a dia: **IDS/IPS** (detecção e prevenção de intrusão na rede), **WAF** (firewall de aplicação web), **CASB** (controle do uso de serviços de nuvem), **CSPM** e **CNAPP** (postura e proteção de ambientes de nuvem, em [Nuvem](/nuvem-automacao/nuvem/)), **DLP** (prevenção de vazamento de dados), **TIP** (plataforma de threat intelligence, como o MISP) e **MDR** (detecção e resposta gerenciadas, um serviço terceirizado).

## Como elas se encaixam

<figure class="figura">
<a href="/figuras/panorama-ferramentas.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/panorama-ferramentas-vertical.svg">
<img src="/figuras/panorama-ferramentas.svg" width="1010" height="648" loading="lazy" alt="Figura 1, como as ferramentas se encaixam. Quatro fontes, Endpoints (EDR/Sysmon), Rede (Zeek/Suricata), Identidade (AD/Entra) e Nuvem e SaaS, convergem para o SIEM/XDR, que junta e correlaciona os dados. Por baixo, UEBA e threat intel enriquecem esses dados com contexto. Do SIEM, o fluxo segue para Alertas, depois para o Analista e por fim para o SOAR (resposta automatizada). Nota: visibilidade vem antes de detecção; se o log não chega ao SIEM, nenhuma regra resolve.">
</picture>
</a>
</figure>

- **Visibilidade vem antes de detecção.** Se o log não chega ao SIEM, nenhuma regra resolve. Mantenha um inventário de fontes e verifique a ingestão continuamente: uma fonte que para de enviar dados em silêncio é um ponto cego.
- **Normalização** (Elastic Common Schema, Splunk CIM, ASIM no Sentinel) permite escrever uma regra que funcione para várias fontes.
- **Retenção:** defina quanto tempo cada tipo de log fica disponível para busca. Muitas intrusões são descobertas meses depois do acesso inicial.

### Um ataque visto por cada ferramenta

O que cada ferramenta da Hanabi Pay veria no caso **HP-02** (Kerberoasting seguido de movimentação lateral):

| Etapa | EDR (Defender) | NDR (Zeek, na saída) | SIEM (Elastic) | UEBA |
|---|---|---|---|---|
| `rafael.lima` pede 37 tickets RC4 na `HNB-IT-07` | O processo que fez os pedidos e a linha de comando | **Nada**: o tráfego Kerberos é interno e não passa pela saída | Os 37 eventos 4769 do `DC01`, e a regra que gera o alerta | Volume de pedidos fora do padrão da conta |
| Quebra offline da senha | Talvez nada, se feita em outra máquina, fora da rede | Nada | Nada | Nada |
| `svc_backup` faz logon em 12 servidores | Logons e processos em cada servidor com agente | Nada, pelo mesmo motivo | Eventos 4624 tipo 3 de uma estação, em sequência | Conta de serviço usada a partir de uma estação, pela primeira vez |

Duas lições: **nenhuma ferramenta viu tudo**, e há uma etapa (a quebra da senha) que **nenhuma** ferramenta da empresa enxerga. O sensor de rede, na posição em que está, não ajuda neste caso: para ver tráfego interno, seria preciso um sensor entre as VLANs. Saber o que cada ferramenta enxerga e não enxerga é o que permite planejar a cobertura.

## Medir a cobertura

Uma pergunta que o SOC deve saber responder a qualquer momento é "**o que nós conseguimos ver e detectar?**". Três ferramentas ajudam:

- **Inventário de fontes de log**, com o responsável, a retenção e a data do último evento recebido de cada uma.
- **Mapa de cobertura do ATT&CK**, marcando as técnicas para as quais há regras ativas ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)).
- **Testes**: simular técnicas de ataque de forma controlada (com ferramentas como o Atomic Red Team) e verificar se o alerta disparou, assunto de [Engenharia de detecção](/deteccao/engenharia-de-deteccao/).

## Exercícios

1. Qual a diferença entre um EDR e um antivírus tradicional?
2. Na Hanabi Pay, uma impressora de rede começa a fazer conexões para um IP externo às 3h. Qual ferramenta tem mais chance de perceber? Por quê?
3. Por que o Zeek da Hanabi Pay não ajuda a detectar o Kerberoasting do caso HP-02? O que mudaria isso?
4. Um gestor sugere: "vamos automatizar no SOAR o isolamento de qualquer máquina com alerta de severidade média". Que riscos você apontaria?
5. O SIEM não mostra nenhum evento do `FS01` nas últimas 6 horas. Que hipóteses você levantaria antes de concluir que "está tudo calmo"?

<details>
<summary>Respostas comentadas</summary>

1. O antivírus tradicional compara arquivos com assinaturas de malwares conhecidos e bloqueia o que reconhece. O EDR registra o **comportamento** de forma contínua (processos, conexões, alterações), detecta padrões suspeitos mesmo sem malware conhecido e permite investigar e responder à distância. Muitos produtos atuais combinam as duas funções.
2. O **NDR** (ou o firewall e o SIEM, a partir dos logs de conexão), porque impressoras não têm agente de EDR. A conexão passa pela saída para a internet, onde está o Zeek, e pelo `FW01`.
3. Porque o Kerberoasting gera tráfego **interno**, entre a `HNB-IT-07` e o `DC01`, e o Zeek está na saída para a internet. Mudaria com um sensor de rede entre as VLANs ou no segmento dos controladores de domínio. De qualquer forma, o melhor sinal desse ataque é o evento 4769 nos controladores de domínio.
4. Alertas médios têm muitos falsos positivos: a automação isolaria máquinas legítimas, inclusive servidores críticos, causando indisponibilidade. Também pode ser usada contra a empresa por um atacante que provoque alertas de propósito. Melhor: automatizar a coleta de contexto e o enriquecimento, e pedir aprovação humana para ações de contenção, com exceções para ativos críticos.
5. O servidor pode estar desligado ou fora da rede; o agente de coleta pode ter parado; a fonte pode estar chegando atrasada; o nome do host pode ter mudado na normalização; os logs podem ter sido apagados ou a auditoria desativada, o que é por si só um sinal de alerta. A ausência de eventos de uma fonte que costuma enviar milhares por hora deve gerar, ela mesma, um alerta.

</details>

## Fontes

- NIST. [SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management](https://csrc.nist.gov/pubs/sp/800/61/r3/final), 2025.
- CISA, ASD e parceiros. [Guidance for SIEM and SOAR Implementation](https://www.cisa.gov/resources-tools/resources/guidance-siem-and-soar-implementation), 2025.
- MITRE. [11 Strategies of a World-Class Cybersecurity Operations Center](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center), 2022.
- Microsoft Learn. [What is Microsoft Defender XDR?](https://learn.microsoft.com/defender-xdr/microsoft-365-defender) e [Microsoft Defender for Endpoint](https://learn.microsoft.com/defender-endpoint/microsoft-defender-endpoint).
- Elastic. [Elastic Security documentation](https://www.elastic.co/docs/solutions/security).
- Red Canary. [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team).
