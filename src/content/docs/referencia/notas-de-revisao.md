---
title: Notas de revisão
description: "O histórico de revisões do grimório: a revisão pedagógica que o reorganizou para quem parte do zero e as correções técnicas feitas em cada versão, para mostrar com transparência o que mudou e por quê."
nivel: basico
sidebar:
  order: 4
---

O Cyber Grimoire nasceu de um rascunho que passou por revisão técnica antes da publicação, e continua sendo revisado. Esta página registra o que mudou e o que foi corrigido, para transparência e como exercício: reconhecer informação errada também é competência de analista.

## Revisão pedagógica de 13/12/2026

Uma revisão completa reorganizou o grimório para quem parte do zero. O conteúdo técnico das versões anteriores foi preservado e redistribuído; o que mudou foi a ordem, a profundidade e a forma de explicar.

### Estrutura

- O livro passou de 8 para **11 partes**, ordenadas por dependência: Comece aqui, Computação, Redes, Sistemas e identidade, Logs e telemetria, Ameaças e vulnerabilidades, Ferramentas e detecção, Investigação e resposta, Nuvem e automação, Carreira e prática, Referência.
- Cada capítulo ganhou um **nível de profundidade** (Fundamental, Básico, Intermediário, Avançado ou Especializado) e uma lista de **pré-requisitos**, verificada automaticamente: nenhum capítulo pode depender de outro que venha depois dele.
- Novos capítulos: Hanabi Pay, Pensar como investigador, Como um computador funciona, Sistemas operacionais, Dados, codificação e hashes, Programação para analistas, Redes do zero, Modelos de camadas e protocolos, A jornada de uma requisição, Pacotes e análise de tráfego, Segurança de rede, Identidade e autenticação, Criptografia aplicada, Logs, eventos e telemetria, Do log ao alerta e Como ataques acontecem.
- O antigo capítulo "Redes e protocolos" foi dividido entre os capítulos novos de redes, criptografia e identidade; o endereço antigo redireciona para Redes do zero.
- Uma empresa fictícia única, a **Hanabi Pay**, passou a ligar os exemplos de todos os capítulos, com três casos (HP-01, HP-02 e HP-03) investigados em detalhe ao longo do livro.
- Todo comando, consulta, expressão regular e regra passou a ser explicado parte por parte, com saída de exemplo, interpretação e limitações. Todo capítulo ganhou exercícios com respostas comentadas e uma lista de fontes.
- O glossário passou de 78 para 139 termos.

### Correções técnicas

- **RDAP com `curl`:** o `rdap.org` responde com um redirecionamento (HTTP 302) para o registro regional. Sem a opção `-L`, o `curl` não segue o redirecionamento e o `jq` não recebe nada. Os exemplos foram corrigidos para `curl -sL`.
- **Expressão regular de SSH:** o parser de exemplo usa o formato de data tradicional do syslog (`Dec 13 04:01:12`) e não reconhece o formato ISO 8601 que o Ubuntu 24.04 usa por padrão em `/var/log/auth.log`. A limitação foi testada e documentada junto do exemplo.
- **Exemplo de relatório:** a linha do tempo de exemplo tinha datas sem relação com os demais casos; foi alinhada ao caso HP-02.
- **Links da documentação do Splunk:** os endereços `docs.splunk.com` foram atualizados para `help.splunk.com`.
- **Tabela de processos do Windows:** acrescentado o `RuntimeBroker.exe` (pai `svchost.exe`, em `System32`), usado no caso HP-02 como exemplo de disfarce.

## Revisão de 12/12/2026

### Fundamentos

- **Sysmon:** os IDs estavam errados ("467" para processo, "4624" como evento do Sysmon). Corrigido: 1 = criação de processo, 3 = rede, 7 = imagem carregada, 19/20/21 = WMI. O Sysmon não registra logons.
- **Evento 4672:** não é específico da `krbtgt`; indica privilégios especiais atribuídos a um logon.
- **Wireshark:** o filtro `tcp.port == 443 and http` não funciona em tráfego cifrado. Substituído por filtros de handshake TLS/SNI.
- **TLS:** BEAST não é ataque de downgrade. Exemplos de downgrade corrigidos para POODLE, FREAK e Logjam.
- **DCSync/DCShadow:** abusam da replicação do **AD DS**, não do AD CS.
- **"PASS-TICKET (forjar golden/silver tickets)":** Pass-the-Ticket é reutilizar um ticket roubado. Forjar tickets é Golden/Silver Ticket. Separados.
- **Entra ID:** a tabela `UserSignInLogs` não existe; os nomes corretos são `SigninLogs`, `AADNonInteractiveUserSignInLogs` e `AuditLogs`.
- Acrescentados os eventos de Kerberos (4768, 4769, 4771), DCSync (4662 com GUIDs) e AD CS (4886/4887), que faltavam para tornar as detecções aplicáveis.

### Ferramentas e consultas

- **"SentinelOne Cortex XDR":** produtos de fornecedores diferentes. SentinelOne Singularity e Palo Alto Cortex XDR.
- **KQL:** o rascunho tratava "KQL (Azure/Elastic)" como uma linguagem só. Kusto Query Language (Microsoft) e Kibana Query Language (Elastic) são linguagens distintas.
- **ES|QL:** o exemplo estava em SQL. ES|QL é uma linguagem de pipes (`FROM ... | WHERE ... | STATS ...`).
- **Sentinel:** a consulta usava a tabela `Event` e o campo `ProcessName`. Corrigido para `SecurityEvent` com `NewProcessName`, e acrescentado o advanced hunting do Defender (`DeviceProcessEvents`).
- **Splunk:** removida a menção a "taints (Blackboard)", que não é recurso do Splunk.
- **Elastic:** alertas são feitos pelo motor nativo de regras de detecção (ElastAlert é um projeto de terceiros); a coleta é feita pelo Elastic Agent/Fleet.
- **Nomes atualizados:** Azure Sentinel → Microsoft Sentinel; Splunk Phantom → Splunk SOAR; Azure Defender → Microsoft Defender for Cloud.
- **PowerShell:** `Get-EventLog` substituído por `Get-WinEvent`.
- **Regex:** grupos nomeados em Python usam `(?P<nome>...)`; a diferença foi documentada.
- Exemplos de Sigma, YARA, AQL e Suricata reescritos para serem válidos e executáveis.

### Vulnerabilidades

- **CWE-787** é "escrita fora dos limites" (out-of-bounds write), não "buffer overflow" genérico.
- **"SANS Top 25"** → CWE Top 25 (MITRE/CISA).
- **OWASP Top 10:** explicitada a edição (2025) e a mudança de numeração em relação a 2021.
- Removido o **SecurityFocus**, que foi desativado.
- O "catálogo de CVEs recentes" era um modelo sem conteúdo: foi transformado numa ficha de análise reutilizável.

### Investigação, CTI e DFIR

- **Ciclo de IR:** faltava a fase de **preparação**. Incluído o modelo do SP 800-61r2 e a reorganização da Rev. 3 em torno do CSF 2.0.
- **Ciclo "KREP" de hunting** e framework **"PAPA"** de análise não existem. Substituídos por frameworks reais: Hunting Loop (Sqrrl), PEAK (Splunk), TaHiTI, ACH e Diamond Model.
- **D3FEND:** táticas atualizadas (Model, Harden, Detect, Isolate, Deceive, Evict, Restore).
- **TAXII:** é REST sobre HTTPS; a menção a AMQP foi removida.
- **Blocklists:** malwaredomains (desativado) e CIRA substituídos por abuse.ch e Spamhaus.
- **"Figura 1" (matriz D3FEND):** a imagem não existia no rascunho; substituída por link para a matriz oficial.
- **The DFIR Report** não é ferramenta forense; agora aparece como fonte de casos, e as ferramentas reais (KAPE, Velociraptor, Plaso, Volatility 3) foram listadas.
- **Linux:** removida a afirmação de que arquivos apagados ficam em `/var/log/wtmp`.

### Casos reais

- **"SolarWinds/Belarus APT29 – DCShadow":** o APT29 é ligado ao SVR da **Rússia**, e o caso não envolveu DCShadow. Reescrito: comprometimento do build do Orion (SUNBURST) e Golden SAML.
- **Sliver** não é um backdoor: é um framework de C2 open source, adotado por adversários.

### Carreira e fontes

- **"GIAC GREI"** não existe → GIAC GREM. **CCNA Security** foi descontinuada → Cisco CyberOps Associate.
- Removidos itens sem fonte verificável: "AWS Retrain the Trainer", "SFWeekly", "SANS ICS Sicherheitsbericht", "SANS CSP" e "ISSA modelo".
- **US-CERT** foi incorporado à CISA. **CISM** (gestão) saiu do roadmap técnico inicial.
- **NIST CSF** não tem revisão anual; a referência foi corrigida.
- **Hanabi Pay:** o rascunho citava um "documento original HTML" indisponível. O cenário foi reescrito como exercício autocontido.
- Removidos marcadores de citação sem fonte (`[51]`, `[71]`).
