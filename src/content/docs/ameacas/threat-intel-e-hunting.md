---
title: Threat intelligence e threat hunting
description: Como a defesa estuda quem ataca. O MITRE ATT&CK e o D3FEND são catálogos gratuitos das técnicas de ataque e das defesas para cada uma; o STIX e o TAXII são padrões para trocar essas informações. Com isso, você aprende a caçar ameaças partindo de uma hipótese.
nivel: intermediario
prerequisitos:
  - ameacas/como-ataques-acontecem
  - logs/do-log-ao-alerta
sidebar:
  order: 3
---

**Em poucas palavras:** _threat intelligence_ (inteligência de ameaças, ou CTI) é estudar **quem ataca, como e com quais ferramentas**, para que a defesa se prepare antes do ataque chegar. _Threat hunting_ (caça a ameaças) é usar esse conhecimento para procurar ativamente, nos seus próprios logs, sinais de um invasor que os alertas automáticos ainda não pegaram.

Neste capítulo você vai conhecer os catálogos que organizam esse conhecimento (ATT&CK e D3FEND), entender por que alguns indicadores valem mais que outros (a Pirâmide da Dor), ver como as empresas trocam informação entre si (STIX, TAXII, MISP e TLP), onde pesquisar um indicador suspeito e, por fim, como planejar uma caçada.

## MITRE ATT&CK

**O que é:** uma base de conhecimento **pública e gratuita**, mantida pela organização sem fins lucrativos MITRE, que cataloga o que atacantes reais fazem depois de entrar num ambiente. Cada comportamento ganha um nome e um código, o que cria uma língua comum entre analistas, ferramentas e relatórios do mundo todo. Está disponível em [attack.mitre.org](https://attack.mitre.org/).

O ATT&CK organiza esse conhecimento em três camadas:

- **Táticas:** o **objetivo** do atacante naquele momento. Exemplos: acesso inicial (entrar), execução (rodar código), persistência (continuar lá depois de um reinício), movimento lateral (pular para outras máquinas).
- **Técnicas:** **como** ele alcança o objetivo. Exemplo: para roubar credenciais, uma técnica é o _Kerberoasting_, código **T1558.003**.
- **Procedimentos:** a forma **concreta** como um grupo específico usou a técnica, observada em casos reais.

**Para que serve no dia a dia:**

- **Mapear a sua cobertura:** marcar quais técnicas as suas regras de detecção já pegam e onde estão os buracos. A ferramenta gratuita [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) faz esse mapa visual.
- **Planejar caçadas:** escolher uma técnica e perguntar "se alguém fizesse isso aqui, onde eu veria?".
- **Descrever incidentes** de um jeito que qualquer outro time entenda: "o atacante usou T1059.001 (PowerShell)" dispensa explicações.

## MITRE D3FEND

**O que é:** o "lado da defesa" do ATT&CK. Também mantido pelo MITRE e gratuito, o D3FEND cataloga **contramedidas**, ou seja, as técnicas que a defesa pode usar, e liga cada uma às técnicas de ataque que ela ajuda a combater. Explore a matriz em [d3fend.mitre.org](https://d3fend.mitre.org/).

As contramedidas são organizadas em sete táticas defensivas:

| Tática | O que significa | Exemplo |
|---|---|---|
| **Model** | Conhecer o que você precisa proteger | Inventário de máquinas e contas |
| **Harden** | Dificultar o ataque | Exigir MFA, aplicar correções |
| **Detect** | Perceber o ataque | Monitorar a integridade de arquivos |
| **Isolate** | Conter o ataque | Executar anexos numa sandbox |
| **Deceive** | Enganar o atacante | Contas e arquivos-isca (honeytokens) |
| **Evict** | Expulsar o atacante | Encerrar sessões, trocar credenciais |
| **Restore** | Voltar ao normal | Restaurar a partir de backup |

**Na prática:** quando um relatório diz que um grupo usa determinada técnica do ATT&CK, o D3FEND ajuda a responder "e o que eu faço para me proteger disso?".

## Pirâmide da Dor

Nem todo indicador vale o mesmo. A **Pirâmide da Dor**, proposta pelo pesquisador David Bianco, ordena os tipos de indicador pelo **trabalho que dá ao atacante trocá-los** quando você passa a detectá-los:

1. **Hashes** de arquivos: trivial de trocar, basta alterar um byte do malware.
2. **Endereços IP:** fácil, basta alugar outro servidor.
3. **Domínios:** simples, embora custe um pouco mais.
4. **Artefatos de rede e de máquina:** rastros específicos, como um caminho de arquivo ou um padrão de requisição. Trocá-los já incomoda.
5. **Ferramentas:** obriga o atacante a desenvolver ou comprar outras.
6. **TTPs** (táticas, técnicas e procedimentos): o **modo de operar**. É o mais difícil de mudar, porque exige reaprender a atacar.

**A lição:** listas de IOC (hashes, IPs, domínios) ajudam, mas vencem rápido. Detecções baseadas em **comportamento**, no topo da pirâmide, duram muito mais.

## STIX e TAXII

Para a inteligência circular entre empresas, governos e fornecedores, todos precisam falar o mesmo "idioma". É para isso que existem os padrões abertos [STIX e TAXII](https://oasis-open.github.io/cti-documentation/), mantidos pelo consórcio OASIS e gratuitos para qualquer um usar:

- **STIX 2.1** é o **formato** dos dados: define, em JSON, como descrever um indicador (`indicator`), um malware (`malware`), uma técnica de ataque (`attack-pattern`), um grupo (`intrusion-set`, `threat-actor`), um avistamento (`sighting`) e as relações entre eles (`relationship`).
- **TAXII 2.1** é o **transporte**: um protocolo sobre HTTPS para publicar e baixar coleções de dados STIX, como um "feed" automático.

Duas peças completam o cenário:

- **MISP:** plataforma [open source](https://www.misp-project.org/) onde organizações guardam e compartilham inteligência. É muito usada por CERTs (times de resposta a incidentes) e ISACs (grupos de compartilhamento de um mesmo setor, como o financeiro).
- **TLP 2.0:** etiquetas de cor, definidas pelo [FIRST](https://www.first.org/tlp/), que dizem **com quem** uma informação pode ser repassada: `TLP:RED` (só para quem recebeu), `TLP:AMBER+STRICT` (só dentro da sua organização), `TLP:AMBER` (sua organização e clientes, quando necessário), `TLP:GREEN` (sua comunidade) e `TLP:CLEAR` (público). **Respeite sempre** a etiqueta recebida.

## Fontes e técnicas de pivotagem

**Pivotar** é partir de um indicador que você já tem (um domínio, um IP) para descobrir outros ligados a ele: quem registrou o domínio, que outros sites estão no mesmo servidor, que certificados foram emitidos. É assim que um único IP suspeito pode revelar toda a infraestrutura de uma campanha.

| Técnica | O que responde | Onde consultar |
|---|---|---|
| DNS passivo | Para quais IPs um domínio já apontou, e quais domínios já usaram um IP | VirusTotal, SecurityTrails, CIRCL |
| RDAP/WHOIS | Quem registrou o domínio, por qual registrador e quando | rdap.org, registros regionais (LACNIC, ARIN...) |
| ASN | Qual provedor ou empresa opera aquele bloco de IPs | bgp.he.net, RIPEstat |
| Certificate Transparency | Quais domínios e subdomínios receberam certificados TLS | crt.sh, Censys |
| Reputação | Se o IP ou domínio já foi denunciado por abuso | AbuseIPDB, GreyNoise, VirusTotal |
| Feeds | Listas atualizadas de IOCs de malware e servidores de C2 | abuse.ch (URLhaus, ThreatFox, MalwareBazaar, Feodo Tracker), Spamhaus |
| Relatórios | As TTPs de grupos e campanhas, descritas por quem investigou | Mandiant, Microsoft Threat Intelligence, Unit 42, Talos, The DFIR Report |

:::note
As APIs da abuse.ch passaram a exigir uma chave de autenticação (Auth-Key) gratuita. Integrações antigas sem chave param de funcionar.
:::

## Threat hunting

**O que é:** a busca **proativa** por atividade maliciosa que as detecções automáticas não pegaram. Em vez de esperar um alerta, o analista parte do princípio de que um invasor **pode já estar lá** e vai procurar.

Uma boa caçada começa com uma **hipótese testável**: uma frase que diz o que você espera encontrar e onde. Por exemplo:

> "Se houver malware se comunicando com o atacante (_beaconing_), vamos ver conexões de saída para o mesmo destino em intervalos quase regulares, com pouca variação no tamanho dos pacotes."

Métodos reconhecidos para organizar o trabalho:

- **Hunting Loop** (Sqrrl): criar a hipótese → investigar com as ferramentas → descobrir padrões e TTPs → transformar o aprendizado em análises e detecções. E recomeçar.
- **PEAK** (Splunk SURGe): _Prepare, Execute, Act with Knowledge_ (preparar, executar, agir com o conhecimento). Separa três tipos de caçada: a partir de **hipótese**, a partir do **comportamento normal** (procurando anomalias) e a partir de **modelos** (com aprendizado de máquina).
- **TaHiTI** (_Targeted Hunting integrating Threat Intelligence_): metodologia criada por instituições financeiras holandesas que liga a caçada diretamente ao trabalho de inteligência.

Ideias de hipóteses para começar:

- **Beaconing:** conexões periódicas para um mesmo destino (logs `conn.log` do Zeek ou do proxy).
- **Office ou navegador abrindo linha de comando:** processos como `powershell.exe`, `cmd.exe`, `wscript.exe` ou `mshta.exe` criados pelo Word, Excel ou navegador.
- **Programas rodando de pastas temporárias:** executáveis em `%TEMP%`, `%APPDATA%`, `C:\Users\Public` ou `C:\ProgramData`.
- **Persistência fora de hora:** tarefas agendadas e serviços criados fora das janelas de mudança.
- **Kerberoasting:** muitos pedidos de ticket de serviço (evento 4769) com criptografia RC4 vindos de uma única conta.
- **RDP entre estações:** logons de área de trabalho remota de um computador comum para outro, algo raro no uso normal.

**Toda caçada termina com algo concreto**, encontre ou não um invasor: uma detecção nova, um ajuste na coleta de logs, uma lacuna documentada ou um incidente aberto.
