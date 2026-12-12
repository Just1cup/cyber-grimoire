---
title: Threat intelligence e threat hunting
description: MITRE ATT&CK e D3FEND, STIX/TAXII, fontes de inteligência e caça a ameaças baseada em hipóteses.
sidebar:
  order: 2
---

## MITRE ATT&CK

Base de conhecimento de **táticas** (o objetivo do adversário: acesso inicial, execução, persistência...), **técnicas** (como ele atinge o objetivo, ex.: T1558.003 Kerberoasting) e **procedimentos** (a implementação concreta observada em campo). Use o ATT&CK para:

- mapear a cobertura das suas detecções (ATT&CK Navigator);
- estruturar hipóteses de hunting;
- descrever incidentes numa linguagem comum.

## MITRE D3FEND

Catálogo de **contramedidas defensivas**, organizado nas táticas Model, Harden, Detect, Isolate, Deceive, Evict e Restore, com relações explícitas com as técnicas do ATT&CK. Exemplos: monitoramento de integridade de arquivos, execução em sandbox, análise de tráfego. Explore a matriz em [d3fend.mitre.org](https://d3fend.mitre.org/).

## Pirâmide da Dor

Proposta por David Bianco, mostra o custo, para o adversário, de você detectar cada tipo de indicador:

1. Hashes (trivial de trocar)
2. Endereços IP
3. Domínios
4. Artefatos de rede e de host
5. Ferramentas
6. **TTPs** (o mais difícil de mudar)

Detecções baseadas em comportamento (TTP) duram mais que listas de IOC.

## STIX e TAXII

- **STIX 2.1:** formato JSON para representar inteligência: `indicator`, `malware`, `attack-pattern`, `intrusion-set`, `threat-actor`, `sighting` e `relationship`.
- **TAXII 2.1:** protocolo REST sobre HTTPS para publicar e consumir coleções STIX.
- **MISP:** plataforma open source de compartilhamento de inteligência, muito usada por CERTs e ISACs.
- **TLP 2.0:** `TLP:RED`, `TLP:AMBER+STRICT`, `TLP:AMBER`, `TLP:GREEN` e `TLP:CLEAR` definem com quem a informação pode ser compartilhada. Respeite sempre.

## Fontes e técnicas de pivotagem

| Técnica | Para quê | Exemplos |
|---|---|---|
| DNS passivo | Histórico de resoluções de um domínio/IP | VirusTotal, SecurityTrails, CIRCL |
| RDAP/WHOIS | Dono, registrador e data de criação | rdap.org, registros regionais (LACNIC, ARIN...) |
| ASN | Quem opera o bloco de IP | bgp.he.net, RIPEstat |
| Certificate Transparency | Descobrir domínios e subdomínios pelos certificados emitidos | crt.sh, Censys |
| Reputação | Histórico de abuso | AbuseIPDB, GreyNoise, VirusTotal |
| Feeds | IOCs de malware e C2 | abuse.ch (URLhaus, ThreatFox, MalwareBazaar, Feodo Tracker), Spamhaus |
| Relatórios | TTPs de grupos e campanhas | Mandiant, Microsoft Threat Intelligence, Unit 42, Talos, The DFIR Report |

:::note
As APIs da abuse.ch passaram a exigir uma chave de autenticação (Auth-Key) gratuita. Integrações antigas sem chave param de funcionar.
:::

## Threat hunting

Hunting é a busca **proativa** por atividade maliciosa que as detecções existentes não pegaram. O ponto de partida é uma hipótese testável, por exemplo:

> "Se houver malware fazendo beaconing na rede, vamos ver conexões de saída para o mesmo destino em intervalos quase regulares, com pouca variação no tamanho dos pacotes."

Frameworks reais para estruturar o trabalho:

- **Hunting Loop** (Sqrrl): criar hipótese → investigar com ferramentas → descobrir padrões e TTPs → informar e enriquecer as análises.
- **PEAK** (Splunk SURGe): Prepare, Execute, Act with Knowledge. Distingue hunts baseadas em hipótese, em baseline (anomalias) e em modelos (ML).
- **TaHiTI:** metodologia criada por instituições financeiras holandesas, integrada ao processo de CTI.

Ideias de hipóteses para começar:

- Beaconing: conexões periódicas para um mesmo destino (Zeek `conn.log`, proxy).
- Processos do Office ou do navegador gerando `powershell.exe`, `cmd.exe`, `wscript.exe` ou `mshta.exe`.
- Executáveis rodando de `%TEMP%`, `%APPDATA%`, `C:\Users\Public` ou `C:\ProgramData`.
- Tarefas agendadas e serviços criados fora das janelas de mudança.
- Muitos pedidos 4769 com RC4 vindos de uma única conta (Kerberoasting).
- Logons RDP de estação para estação.

Toda hunt, positiva ou não, deve terminar com algo concreto: uma detecção nova, um ajuste de logging, uma lacuna documentada ou um incidente aberto.
