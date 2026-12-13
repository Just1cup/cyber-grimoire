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

## O que é inteligência, e o que não é

### O problema

Todos os dias são publicados centenas de relatórios, listas de indicadores e avisos de falhas. Uma equipe que tenta ler tudo não lê nada direito; uma que bloqueia todo IP de toda lista bloqueia também serviços legítimos. **Informação não é inteligência.** Inteligência é informação **analisada**, **relevante para uma decisão** e **entregue a quem decide**, a tempo.

A ideia vem da inteligência militar e governamental, que há décadas trabalha com fontes, níveis de confiança e consumidores definidos. Ela chegou à segurança da informação nos anos 2000, quando empresas começaram a enfrentar grupos persistentes e perceberam que conhecer o adversário ajudava a prever os seus próximos passos.

### Os três níveis

| Nível | Pergunta | Quem usa | Exemplo na Hanabi Pay |
|---|---|---|---|
| **Estratégico** | Que ameaças importam para o negócio, e quanto investir? | Diretoria, CISO | "Grupos de ransomware estão atacando empresas de pagamento na América Latina; fraude por BEC cresceu no setor" |
| **Operacional** | Como um grupo ou campanha específica age? | Líderes de SOC, caçadores, resposta a incidentes | "O grupo X entra por phishing com proxy reverso e cria regras de encaminhamento de e-mail em menos de 2 horas" |
| **Tático** | Que indicadores e comportamentos procurar agora? | Analistas, regras de detecção | "Domínio `login-microsoftonline.example`, IP `203.0.113.45`; regra para `New-InboxRule` com encaminhamento externo" |

### O ciclo de inteligência

O trabalho de inteligência segue um ciclo, que começa por uma pergunta e não por um feed:

1. **Requisitos:** o que precisamos saber? (Por exemplo: "quais técnicas os grupos que atacam fintechs usam para acesso inicial?")
2. **Coleta:** reunir fontes: relatórios, feeds, os próprios incidentes da empresa, comunidades do setor.
3. **Processamento:** organizar, traduzir, remover duplicatas, normalizar.
4. **Análise:** responder à pergunta, com nível de confiança e lacunas declaradas ([Pensar como investigador](/comece-aqui/pensar-como-investigador/)).
5. **Disseminação:** entregar no formato certo para cada público: um parágrafo para a diretoria, uma regra para o SIEM.
6. **Feedback:** a resposta foi útil? Que nova pergunta surgiu?

### IOC e IOA

- **IOC** (_Indicator of Compromise_, "indicador de comprometimento"): um dado observável associado a uma atividade maliciosa conhecida: hash de arquivo, IP, domínio, URL, nome de arquivo. Responde "isto já foi visto num ataque?".
- **IOA** (_Indicator of Attack_, "indicador de ataque"): um **comportamento** que indica ataque em andamento, independentemente das ferramentas: o Word criando PowerShell codificado, uma conta pedindo dezenas de tickets RC4. Responde "isto se parece com o que atacantes fazem?".

IOCs são fáceis de usar e de compartilhar, mas envelhecem rápido. IOAs exigem mais trabalho e duram mais. A Pirâmide da Dor, mais abaixo, explica por quê.

## MITRE ATT&CK

**O que é:** uma base de conhecimento **pública e gratuita**, mantida pela organização sem fins lucrativos MITRE, que cataloga o que atacantes reais fazem depois de entrar num ambiente. Cada comportamento ganha um nome e um código, o que cria uma língua comum entre analistas, ferramentas e relatórios do mundo todo. Está disponível em [attack.mitre.org](https://attack.mitre.org/).

O ATT&CK organiza esse conhecimento em três camadas:

- **Táticas:** o **objetivo** do atacante naquele momento. Exemplos: acesso inicial (entrar), execução (rodar código), persistência (continuar lá depois de um reinício), movimento lateral (pular para outras máquinas).
- **Técnicas:** **como** ele alcança o objetivo. Exemplo: para roubar credenciais, uma técnica é o _Kerberoasting_, código **T1558.003**.
- **Procedimentos:** a forma **concreta** como um grupo específico usou a técnica, observada em casos reais.

O ATT&CK foi criado em 2013, num projeto interno do MITRE que emulava atacantes numa rede de testes e precisava de um vocabulário para descrever o que eles faziam depois de entrar. Publicado em 2015, virou referência mundial. Além da matriz **Enterprise** (Windows, Linux, macOS, nuvem, redes), há matrizes para **Mobile** e **ICS** (sistemas industriais).

**Como ler a página de uma técnica.** Na página da [T1558.003](https://attack.mitre.org/techniques/T1558/003/), você encontra: a descrição do comportamento; os **procedimentos**, com grupos e ferramentas que já usaram a técnica; as **mitigações** (por exemplo, senhas fortes em contas de serviço); e a **detecção**, com as fontes de dados e os sinais a procurar (no caso, pedidos de ticket com criptografia RC4 no evento 4769). É um roteiro pronto para escrever uma regra ou planejar uma caçada.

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

Aplicado ao caso **HP-01** da Hanabi Pay: bloquear o IP `203.0.113.45` e o domínio `login-microsoftonline.example` resolve **esse** ataque, mas o atacante troca os dois em minutos. Detectar o **comportamento**, como um login cujo IP difere do IP do dispositivo que iniciou a autenticação, seguido de uma regra de encaminhamento externo de e-mail, pega a próxima campanha, com outros IPs e outros domínios.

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

### Exemplo: pivotando a partir do caso HP-01

No caso **HP-01**, o único indicador inicial era o domínio do link: `login-microsoftonline.example`. *(Resultados fictícios.)*

| Passo | Consulta | Resultado | O que se aprende |
|---|---|---|---|
| 1 | RDAP do domínio | Registrado em 16/11/2026, dois dias antes do e-mail | Domínios recém-criados são um sinal clássico de phishing |
| 2 | DNS passivo do domínio | Apontou para `192.0.2.80` | Achou o servidor da página falsa |
| 3 | DNS passivo reverso de `192.0.2.80` | Mais 6 domínios no mesmo IP: `sharepoint-docs.example`, `outlook-verify.example`... | A mesma infraestrutura serve uma campanha maior |
| 4 | Certificate Transparency (crt.sh) | Certificados emitidos para os 7 domínios no mesmo dia, pela mesma autoridade gratuita | Confirma o agrupamento |
| 5 | Busca na empresa | O proxy mostra que outras duas pessoas do financeiro acessaram `sharepoint-docs.example` | **O incidente é maior do que se pensava** |

O passo 5 é o que transforma pesquisa em defesa: os indicadores encontrados voltam para o SIEM, revelam outras vítimas e viram bloqueios. Um cuidado: IPs de hospedagem compartilhada e de CDN servem milhares de sites legítimos. "Estar no mesmo IP" é uma pista, não uma prova de ligação.

:::caution[Cuidado ao pesquisar]
Consultar um domínio no navegador pode avisar o atacante (o servidor dele registra o acesso) e expor quem investiga. Prefira serviços de consulta passiva e, se precisar acessar o site, use um ambiente isolado. Nunca envie a serviços públicos arquivos ou dados internos da empresa: um anexo enviado ao VirusTotal fica disponível para outros assinantes.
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

### Uma caçada do começo ao fim, na Hanabi Pay

**1. Hipótese.** Depois de ler um relatório sobre grupos de ransomware que fazem Kerberoasting ([Como ataques acontecem](/ameacas/como-ataques-acontecem/)), Bruno Tanaka (N2) escreve:

> "Se alguém estiver fazendo Kerberoasting na Hanabi Pay, uma conta vai pedir tickets de serviço com criptografia RC4 para muitos SPNs diferentes em pouco tempo, coisa que contas comuns não fazem."

**2. Dados necessários.** Eventos 4769 dos controladores de domínio `DC01` e `DC02`. Antes de começar, ele confirma que a auditoria de "Kerberos Service Ticket Operations" está ativa e que os eventos dos últimos 30 dias estão no SIEM.

**3. Linha de base.** Quantos SPNs distintos uma conta costuma pedir por hora? E quais contas usam RC4 legitimamente (sistemas antigos)? Sem essa resposta, qualquer resultado é impossível de interpretar.

**4. Execução.** A busca agrupa os eventos 4769 com `TicketEncryptionType = 0x17` por conta e por janela de 10 minutos, contando os SPNs distintos. A consulta, linha por linha, está em [Linguagens de consulta](/deteccao/linguagens-de-consulta/).

**5. Resultado.** Duas contas aparecem: a `svc_scanner`, um sistema de inventário antigo que pede tickets RC4 para 8 serviços toda madrugada, todos os dias (comportamento conhecido, documentado), e a `rafael.lima`, com **37 SPNs em 2 minutos**, às 23h58 de 07/12, a partir da `HNB-IT-07`. A segunda nunca tinha feito isso antes.

**6. Resultado da caçada.** A atividade da `rafael.lima` vira o incidente **HP-02** ([Hanabi Pay](/comece-aqui/hanabi-pay/)). A caçada gera também: uma regra de detecção permanente, com a `svc_scanner` como exceção documentada; um pedido para migrar o sistema de inventário para AES; e uma tarefa para trocar as senhas das contas de serviço por gMSA.

**Toda caçada termina com algo concreto**, encontre ou não um invasor: uma detecção nova, um ajuste na coleta de logs, uma lacuna documentada ou um incidente aberto.

## Exercícios

1. Classifique como estratégica, operacional ou tática: (a) uma lista de 200 hashes de um infostealer; (b) um relatório anual sobre ameaças ao setor financeiro; (c) a descrição de como um grupo se move lateralmente com uma ferramenta de acesso remoto comercial.
2. Qual a diferença entre IOC e IOA? Dê um exemplo de cada no caso HP-02.
3. Por que bloquear o IP `203.0.113.45` não basta para proteger a Hanabi Pay de uma nova campanha do mesmo grupo?
4. Você recebeu um relatório marcado `TLP:AMBER`. Pode encaminhá-lo para um amigo que trabalha em outro banco? E para o time de TI da própria empresa?
5. Escreva uma hipótese de caçada testável para "atacantes usando RDP entre estações". Que dados você precisaria?
6. Uma caçada de duas semanas não encontrou nenhum invasor. Ela foi inútil? Por quê?

<details>
<summary>Respostas comentadas</summary>

1. (a) **Tática**: indicadores para uso imediato em ferramentas. (b) **Estratégica**: apoia decisões de negócio e investimento. (c) **Operacional**: descreve o modo de agir de um grupo, útil para caçadas e detecções.
2. IOC é um dado ligado a um ataque conhecido; IOA é um comportamento típico de ataque. No HP-02, um IOC seria o nome ou hash de uma ferramenta de Kerberoasting encontrada na `HNB-IT-07`; um IOA é o comportamento de pedir tickets RC4 para 37 SPNs em 2 minutos, que funciona com qualquer ferramenta.
3. Porque IPs ficam na base da Pirâmide da Dor: trocar de servidor custa pouco ao atacante. A próxima campanha virá de outro IP e outro domínio. O que se repete é o comportamento (phishing com proxy reverso, regra de encaminhamento), que pede detecções comportamentais.
4. Para o amigo em outro banco, **não**: `TLP:AMBER` restringe à sua organização e aos clientes dela, quando necessário. Para o time de TI da empresa, **sim**, na medida da necessidade. Se fosse `TLP:AMBER+STRICT`, apenas dentro da organização; se fosse `TLP:GREEN`, poderia compartilhar com a comunidade do setor.
5. Exemplo: "Se um atacante estiver se movendo lateralmente por RDP, veremos logons tipo 10 (evento 4624) em estações, vindos de outras estações, o que não acontece no uso normal da Hanabi Pay, onde o suporte acessa estações a partir da rede de TI." Dados: eventos 4624 das estações com `LogonType=10` e IP de origem, o mapa de faixas de rede e, se houver, os logs de firewall interno.
6. Não. Uma caçada sem achados ainda produz: confirmação (com o nível de confiança devido) de que aquela técnica não foi vista; lacunas de coleta descobertas; uma linha de base do comportamento normal; e, idealmente, uma regra de detecção automática para que a mesma pergunta seja feita todos os dias sem esforço humano.

</details>

## Fontes

- MITRE. [ATT&CK](https://attack.mitre.org/), [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) e [D3FEND](https://d3fend.mitre.org/).
- Bianco, D. [The Pyramid of Pain](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html), 2013.
- OASIS. [STIX 2.1 e TAXII 2.1](https://oasis-open.github.io/cti-documentation/).
- FIRST. [Traffic Light Protocol (TLP) 2.0](https://www.first.org/tlp/).
- MISP Project. [misp-project.org](https://www.misp-project.org/).
- NIST. [SP 800-150: Guide to Cyber Threat Information Sharing](https://csrc.nist.gov/pubs/sp/800/150/final), 2016.
- Splunk SURGe. [PEAK Threat Hunting Framework](https://www.splunk.com/en_us/blog/security/peak-threat-hunting-framework.html); FI-ISAC NL. [TaHiTI Threat Hunting Methodology](https://www.betaalvereniging.nl/en/safety/tahiti/).
- Microsoft Learn. [Event 4769: A Kerberos service ticket was requested](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769).
