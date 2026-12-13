---
title: Notas de revisão
description: "A lista de correções técnicas feitas no texto original antes da publicação, para mostrar com transparência o que mudou e por quê."
nivel: basico
sidebar:
  order: 4
---

O Cyber Grimoire nasceu de um rascunho que passou por revisão técnica antes da publicação. Esta página registra o que foi corrigido, para transparência e como exercício: reconhecer informação errada também é competência de analista.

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
