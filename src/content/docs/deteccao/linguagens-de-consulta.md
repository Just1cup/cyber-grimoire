---
title: Linguagens de consulta
description: "Como se pergunta algo a milhões de logs. A anatomia comum a toda consulta (de onde, filtrar, agrupar, contar, ordenar) e as linguagens do Splunk (SPL), da Microsoft (KQL), do Elastic (KQL, ES|QL e EQL) e do QRadar (AQL), cada consulta explicada linha por linha, com saída de exemplo e limitações; o caso HP-02 detectado em três linguagens; os formatos de regra Sigma e YARA; e expressões regulares do zero."
nivel: intermediario
prerequisitos:
  - deteccao/plataformas
  - computacao/programacao
sidebar:
  order: 3
---

**Em poucas palavras:** um SIEM com bilhões de eventos só é útil se você souber **perguntar**. Cada plataforma tem a sua linguagem, mas quase todas as consultas de segurança seguem a mesma lógica: **escolher a fonte**, **filtrar** os eventos que interessam, **agrupar e contar**, **filtrar de novo** pelo que é anormal e **ordenar**. Quem entende essa lógica numa linguagem aprende as outras rapidamente. Este capítulo apresenta as linguagens mais usadas lado a lado, com cada linha explicada, e termina com os formatos de regra (Sigma, YARA) e as expressões regulares.

Os exemplos abaixo resolvem problemas reais e foram escritos para serem executados. **Os nomes de campo dependem do parser** de cada ambiente: adapte antes de rodar.

## A anatomia de uma consulta

Imagine a pergunta: "**de quais IPs vieram mais de 10 falhas de login hoje?**". Em qualquer linguagem, a resposta tem estas etapas:

```text
 1. DE ONDE        os eventos de segurança do Windows
 2. FILTRAR        só o evento 4625 (falha de logon), só de hoje
 3. AGRUPAR/CONTAR quantas falhas por IP de origem
 4. FILTRAR DE NOVO só os IPs com mais de 10
 5. ORDENAR        do maior para o menor
```

A maioria das linguagens modernas usa **pipes** (`|`), a mesma ideia da linha de comando que você viu em [Sistemas operacionais](/computacao/sistemas-operacionais/): o resultado de cada etapa entra na seguinte. Ler uma consulta é ler essas etapas de cima para baixo.

Três operações aparecem em todas as linguagens e merecem atenção:

| Operação | O que faz | Exemplo de pergunta |
|---|---|---|
| **Contagem** (`count`) | Quantos eventos há em cada grupo | Quantas falhas cada IP gerou? |
| **Contagem distinta** (`dc`, `dcount`, `COUNT_DISTINCT`) | Quantos **valores diferentes** há em cada grupo | Quantos usuários **diferentes** cada IP tentou? |
| **Janela de tempo** (`bin`, `span`, `BUCKET`) | Agrupar em fatias de tempo | Quantas falhas por IP **a cada 5 minutos**? |

A contagem distinta é o que separa dois ataques parecidos: **força bruta** (muitas tentativas contra **uma** conta) e **password spraying** (poucas tentativas contra **muitas** contas, para não bloquear nenhuma), que você viu em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/).

O cenário comum a vários exemplos é encontrar **força bruta**: muitas falhas de logon (evento 4625) da mesma origem.

## SPL (Splunk)

A **SPL** (_Search Processing Language_) começa com uma busca por termos e campos e segue com comandos separados por pipes.

```text
index=wineventlog sourcetype="WinEventLog:Security" EventCode=4625
| stats count AS falhas, dc(user) AS usuarios_distintos BY src_ip
| where falhas > 10
| sort - falhas
```

| Linha | O que faz |
|---|---|
| `index=wineventlog sourcetype="WinEventLog:Security" EventCode=4625` | **De onde e filtro**: no índice `wineventlog`, só os eventos do log de Segurança do Windows com código 4625. Termos separados por espaço são combinados com "e" |
| `stats count AS falhas, dc(user) AS usuarios_distintos BY src_ip` | **Agrupar e contar**: para cada IP de origem (`BY src_ip`), conta os eventos (`count`) e os usuários distintos (`dc` = _distinct count_), dando nomes às colunas com `AS` |
| `where falhas > 10` | **Filtrar de novo**: só os grupos com mais de 10 falhas |
| `sort - falhas` | **Ordenar**: o `-` indica ordem decrescente |

Saída de exemplo *(fictícia)*:

| src_ip | falhas | usuarios_distintos |
|---|---|---|
| 203.0.113.77 | 212 | 1 |
| 192.0.2.31 | 96 | 48 |
| 10.20.10.88 | 14 | 1 |

**Interpretação:** `usuarios_distintos` alto com poucas falhas por usuário indica **password spraying**. Muitas falhas num único usuário indicam força bruta clássica. Na saída, `203.0.113.77` fez 212 tentativas contra uma só conta (força bruta); `192.0.2.31` tentou 48 contas, cerca de duas vezes cada (spraying); `10.20.10.88` é uma estação interna com 14 falhas numa conta, que pode ser só alguém que esqueceu a senha depois de trocá-la, ou um programa com a senha antiga salva.

**Limitações:** o limite de 10 é arbitrário e depende do ambiente; a consulta não diz se **alguma** tentativa deu certo (para isso, cruzar com o 4624); e ela olha o período escolhido no seletor de tempo, não "hoje" automaticamente.

### Kerberoasting em SPL

Kerberoasting (tickets de serviço com cifra RC4), a técnica do caso **HP-02**:

```text
index=wineventlog EventCode=4769 Ticket_Encryption_Type=0x17 Service_Name!="*$" Service_Name!="krbtgt"
| stats dc(Service_Name) AS spns, values(Service_Name) AS servicos BY Account_Name, Client_Address
| where spns > 3
```

| Linha | O que faz |
|---|---|
| `EventCode=4769` | Pedidos de ticket de serviço Kerberos ([Active Directory](/fundamentos/active-directory/)) |
| `Ticket_Encryption_Type=0x17` | Só os tickets cifrados com RC4, o tipo que se quebra offline com mais facilidade |
| `Service_Name!="*$"` | Exclui contas de computador (terminam em `$`), cujas senhas são longas e aleatórias, e por isso não interessam ao atacante |
| `Service_Name!="krbtgt"` | Exclui a conta `krbtgt` |
| `stats dc(Service_Name) AS spns, values(Service_Name) AS servicos BY Account_Name, Client_Address` | Para cada conta e IP de origem, conta quantos serviços distintos foram pedidos e lista quais (`values`) |
| `where spns > 3` | Só quem pediu mais de 3 serviços distintos |

Saída de exemplo para a Hanabi Pay:

| Account_Name | Client_Address | spns | servicos |
|---|---|---|---|
| rafael.lima@CORP.HANABIPAY.EXAMPLE | ::ffff:10.20.30.7 | 37 | MSSQLSvc/sql01..., HTTP/srv-api01..., ... |

O formato `::ffff:10.20.30.7` é um endereço IPv4 escrito no formato IPv6, comum no evento 4769.

**Limitações:** atacantes cuidadosos pedem poucos tickets por vez, ou pedem AES quando a conta suporta, e sistemas antigos legítimos usam RC4. Por isso a regra precisa de uma linha de base e de exceções documentadas, como a da `svc_scanner` em [Threat intel e hunting](/ameacas/threat-intel-e-hunting/).

## KQL: Kusto Query Language (Microsoft Sentinel / Defender XDR)

A KQL da Microsoft começa pelo **nome da tabela** e encadeia operadores com pipes.

```kusto
SecurityEvent
| where TimeGenerated > ago(1d)
| where EventID == 4625
| summarize Falhas = count(), Usuarios = dcount(TargetUserName) by IpAddress
| where Falhas > 10
| order by Falhas desc
```

| Linha | O que faz |
|---|---|
| `SecurityEvent` | **De onde**: a tabela com eventos de segurança do Windows |
| `where TimeGenerated > ago(1d)` | Só as últimas 24 horas (`ago(1d)` = "um dia atrás") |
| `where EventID == 4625` | Só falhas de logon. Note o `==` para comparar |
| `summarize Falhas = count(), Usuarios = dcount(TargetUserName) by IpAddress` | Agrupa por IP, contando eventos e usuários distintos |
| `where Falhas > 10` | Só IPs com mais de 10 falhas |
| `order by Falhas desc` | Do maior para o menor |

Repare que é **a mesma consulta** do SPL, com outras palavras: `stats` virou `summarize`, `dc` virou `dcount`, `sort -` virou `order by ... desc`.

### PowerShell com comando codificado

PowerShell com comando codificado (Defender XDR, advanced hunting). Por que isso interessa está em [Dados, codificação e hashes](/computacao/dados-e-codificacao/): o `-EncodedCommand` esconde o comando em Base64.

```kusto
DeviceProcessEvents
| where Timestamp > ago(7d)
| where FileName in~ ("powershell.exe", "pwsh.exe")
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine
```

| Linha | O que faz |
|---|---|
| `DeviceProcessEvents` | Processos criados, registrados pelo Defender for Endpoint |
| `where Timestamp > ago(7d)` | Últimos 7 dias |
| `where FileName in~ ("powershell.exe", "pwsh.exe")` | O executável é o PowerShell antigo ou o novo. O `~` torna a comparação insensível a maiúsculas e minúsculas |
| `where ProcessCommandLine has_any ("-enc", "-EncodedCommand")` | A linha de comando contém algum desses termos. `has` procura **termos inteiros**, e é mais rápido que `contains`, que procura qualquer trecho |
| `project Timestamp, DeviceName, ...` | Escolhe as colunas a exibir. `InitiatingProcessFileName` é o **processo pai**, quem abriu o PowerShell |

**Interpretação:** a coluna mais importante costuma ser `InitiatingProcessFileName`. `WINWORD.EXE` ou `OUTLOOK.EXE` abrindo PowerShell codificado é muito suspeito; o agente de gerenciamento da empresa fazendo o mesmo pode ser rotina.

### Kerberoasting em KQL

```kusto
SecurityEvent
| where TimeGenerated > ago(1d)
| where EventID == 4769
| where TicketEncryptionType == "0x17" and ServiceName !endswith "$" and ServiceName != "krbtgt"
| summarize SPNs = dcount(ServiceName), Servicos = make_set(ServiceName, 50) by TargetAccount, IpAddress, bin(TimeGenerated, 10m)
| where SPNs > 3
```

As novidades: `!endswith "$"` exclui contas de computador; `make_set(..., 50)` lista até 50 valores distintos; e `bin(TimeGenerated, 10m)` agrupa em **janelas de 10 minutos**, de forma que a regra pega rajadas, e não o acúmulo de um dia inteiro. Os nomes exatos das colunas dependem de como o conector coleta o evento: confira no esquema da sua tabela.

## KQL: Kibana Query Language (Elastic)

É apenas um **filtro**, sem agregação:

```text
event.code : "4625" and not user.name : *$
process.name : ("powershell.exe" or "pwsh.exe") and process.command_line : *-enc*
```

| Trecho | O que faz |
|---|---|
| `event.code : "4625"` | O campo `event.code` (ECS) vale `4625`. Os dois-pontos significam "é igual a" ou "contém o termo" |
| `and not user.name : *$` | E o usuário **não** termina em `$` (exclui contas de computador). O `*` é curinga |
| `process.name : ("powershell.exe" or "pwsh.exe")` | O processo é um dos dois |
| `process.command_line : *-enc*` | A linha de comando contém `-enc` em qualquer posição |

É a linguagem da barra de busca do Kibana, usada para explorar eventos no Discover ou na linha do tempo. Para contar e agrupar, use ES|QL.

## ES|QL (Elastic)

Linguagem de pipes do Elasticsearch, para filtrar, transformar e agregar (não é SQL):

```text
FROM logs-system.security-*
| WHERE event.code == "4625"
| STATS falhas = COUNT(*), usuarios = COUNT_DISTINCT(user.name) BY source.ip
| WHERE falhas > 10
| SORT falhas DESC
| LIMIT 50
```

| Linha | O que faz |
|---|---|
| `FROM logs-system.security-*` | **De onde**: os data streams de eventos de segurança do Windows coletados pela integração System. O `*` cobre todos os _namespaces_ |
| `WHERE event.code == "4625"` | Só falhas de logon |
| `STATS falhas = COUNT(*), usuarios = COUNT_DISTINCT(user.name) BY source.ip` | Agrupa por IP de origem, contando eventos e usuários distintos |
| `WHERE falhas > 10` | Só IPs com mais de 10 falhas |
| `SORT falhas DESC` | Do maior para o menor |
| `LIMIT 50` | No máximo 50 linhas no resultado |

O período é escolhido no seletor de tempo do Kibana, ou com um filtro como `WHERE @timestamp > NOW() - 1 day`.

### O caso HP-02 em ES|QL, no SIEM da Hanabi Pay

Esta é a consulta usada na caçada de Bruno Tanaka:

```text
FROM logs-system.security-*
| WHERE event.code == "4769"
    AND winlog.event_data.TicketEncryptionType == "0x17"
    AND NOT winlog.event_data.ServiceName LIKE "*$"
    AND winlog.event_data.ServiceName != "krbtgt"
| EVAL janela = DATE_TRUNC(10 minutes, @timestamp)
| STATS spns = COUNT_DISTINCT(winlog.event_data.ServiceName),
        primeiro = MIN(@timestamp), ultimo = MAX(@timestamp)
    BY winlog.event_data.TargetUserName, source.ip, janela
| WHERE spns > 3
| SORT spns DESC
```

| Linha | O que faz |
|---|---|
| `WHERE event.code == "4769" AND ...` | Pedidos de ticket de serviço com RC4, excluindo contas de computador e `krbtgt`. Os campos específicos do evento ficam em `winlog.event_data`, com os nomes originais do Windows |
| `EVAL janela = DATE_TRUNC(10 minutes, @timestamp)` | Cria um campo novo com o horário "arredondado" para baixo, em fatias de 10 minutos: 23:58:12 vira 23:50:00 |
| `STATS spns = COUNT_DISTINCT(...), primeiro = MIN(...), ultimo = MAX(...) BY ...` | Para cada conta, IP e janela: quantos serviços distintos, o primeiro e o último pedido |
| `WHERE spns > 3` | Só rajadas com mais de 3 serviços |

Saída na Hanabi Pay *(fictícia)*:

| TargetUserName | source.ip | janela | spns | primeiro | ultimo |
|---|---|---|---|---|---|
| rafael.lima@CORP.HANABIPAY.EXAMPLE | 10.20.30.7 | 2026-12-07T23:50:00Z | 37 | 2026-12-07T23:58:12Z | 2026-12-07T23:59:57Z |
| svc_scanner@CORP.HANABIPAY.EXAMPLE | 10.20.20.70 | 2026-12-08T02:00:00Z | 8 | 2026-12-08T02:00:03Z | 2026-12-08T02:00:41Z |

**Limitação das janelas fixas:** uma rajada que começa às 23h58 e termina às 0h01 é dividida entre duas janelas, e cada metade pode ficar abaixo do limite. Regras de produção usam janelas deslizantes ou limites mais baixos com mais contexto.

## EQL (Elastic)

Feita para **sequências**. Exemplo: Word gerando PowerShell no mesmo host em até 5 minutos.

```text
sequence by host.id with maxspan=5m
  [process where process.name == "WINWORD.EXE"]
  [process where process.parent.name == "WINWORD.EXE" and process.name in ("powershell.exe", "cmd.exe")]
```

| Linha | O que faz |
|---|---|
| `sequence by host.id with maxspan=5m` | Procura uma **sequência** de eventos no **mesmo computador** (`by host.id`), todos dentro de 5 minutos |
| `[process where process.name == "WINWORD.EXE"]` | Primeiro passo: um evento de processo do Word |
| `[process where process.parent.name == "WINWORD.EXE" and process.name in (...)]` | Segundo passo, depois do primeiro: um processo cujo pai é o Word e que é PowerShell ou cmd |

A diferença para as outras linguagens é a **ordem**: o EQL só devolve resultados quando os passos acontecem na sequência pedida. É a forma natural de escrever as regras de sequência de [Do log ao alerta](/logs/do-log-ao-alerta/).

## AQL (IBM QRadar)

A AQL (_Ariel Query Language_) tem sintaxe parecida com SQL: `SELECT` (quais colunas), `FROM` (de onde), `WHERE` (filtro), `GROUP BY` (agrupar).

```sql
SELECT sourceip, username, QIDNAME(qid) AS evento, COUNT(*) AS total
FROM events
WHERE LOGSOURCETYPENAME(devicetype) = 'Microsoft Windows Security Event Log'
  AND username IS NOT NULL
GROUP BY sourceip, username, qid
ORDER BY total DESC
LAST 24 HOURS
```

| Linha | O que faz |
|---|---|
| `SELECT sourceip, username, QIDNAME(qid) AS evento, COUNT(*) AS total` | Colunas: IP, usuário, o nome legível do tipo de evento (a função `QIDNAME` traduz o código numérico QID) e a contagem |
| `FROM events` | Da tabela de eventos (a outra é `flows`, de tráfego de rede) |
| `WHERE LOGSOURCETYPENAME(devicetype) = '...'` | Só eventos vindos de fontes do tipo log de segurança do Windows |
| `AND username IS NOT NULL` | Só eventos com usuário preenchido |
| `GROUP BY sourceip, username, qid` | Um grupo para cada combinação de IP, usuário e tipo de evento |
| `ORDER BY total DESC` | Do mais frequente para o menos |
| `LAST 24 HOURS` | Período, nas últimas 24 horas |

Esta consulta é exploratória: mostra **quem faz o quê com mais frequência** nos eventos do Windows, um bom ponto de partida para conhecer a linha de base do ambiente.

## Lado a lado

| Etapa | SPL | KQL (Kusto) | ES\|QL | AQL |
|---|---|---|---|---|
| De onde | `index=...` | nome da tabela | `FROM ...` | `FROM events` |
| Filtrar | termos ou `where` | `where` | `WHERE` | `WHERE` |
| Agrupar e contar | `stats count BY campo` | `summarize count() by campo` | `STATS COUNT(*) BY campo` | `SELECT COUNT(*) ... GROUP BY` |
| Contagem distinta | `dc(campo)` | `dcount(campo)` | `COUNT_DISTINCT(campo)` | `UNIQUECOUNT(campo)` |
| Criar campo | `eval` | `extend` | `EVAL` | expressão no `SELECT` |
| Escolher colunas | `table` / `fields` | `project` | `KEEP` | `SELECT` |
| Ordenar | `sort - campo` | `order by campo desc` | `SORT campo DESC` | `ORDER BY campo DESC` |
| Limitar | `head 10` | `take 10` | `LIMIT 10` | `LIMIT 10` |

## Sigma

**O problema:** uma regra escrita em SPL não roda no Sentinel, e uma escrita em KQL não roda no Elastic. Cada empresa reescrevia as mesmas detecções na sua linguagem.

**A solução:** o **Sigma**, criado em 2017 por Florian Roth e Thomas Patzke, é um formato aberto e genérico de regras, convertido para a linguagem de cada SIEM com o `sigma-cli` (pySigma). Ele está para os logs como o Snort/Suricata está para o tráfego e o YARA para os arquivos. Há milhares de regras públicas no repositório SigmaHQ.

```yaml
title: PowerShell com comando codificado
id: b4a8adf0-ac6f-412f-8208-1456c877aeca
status: experimental
description: Detecta powershell.exe ou pwsh.exe executado com parâmetro de comando codificado em Base64.
references:
  - https://attack.mitre.org/techniques/T1059/001/
author: Cyber Grimoire
date: 2026-12-12
tags:
  - attack.execution
  - attack.t1059.001
logsource:
  category: process_creation
  product: windows
detection:
  selection_img:
    Image|endswith:
      - '\powershell.exe'
      - '\pwsh.exe'
  selection_cli:
    CommandLine|contains:
      - ' -enc '
      - ' -EncodedCommand '
      - ' -ec '
  condition: all of selection_*
falsepositives:
  - Ferramentas de gerenciamento (SCCM, Intune) e scripts administrativos que usam -EncodedCommand
level: medium
```

O arquivo está em **YAML**, um formato de texto em que a indentação (os espaços à esquerda) define a hierarquia. As partes:

| Campo | Para que serve |
|---|---|
| `title`, `id`, `status`, `description` | Identificação. O `id` é um UUID único; `status` indica a maturidade (`experimental`, `test`, `stable`) |
| `references`, `author`, `date`, `tags` | Documentação. As `tags` ligam a regra à tática e à técnica do ATT&CK |
| `logsource` | **Que tipo de log** a regra lê: criação de processos no Windows. O conversor traduz isso para a fonte certa (Sysmon evento 1, 4688, `DeviceProcessEvents`...) |
| `selection_img` | Primeira condição: o campo `Image` (caminho do executável) **termina com** (`\|endswith`) um dos valores. Itens de uma lista valem como "ou" |
| `selection_cli` | Segunda condição: a linha de comando **contém** (`\|contains`) um dos trechos |
| `condition: all of selection_*` | As duas seleções precisam ser verdadeiras ao mesmo tempo |
| `falsepositives`, `level` | O que pode disparar sem ser ataque, e a severidade |

Converter para Splunk:

```bash
sigma convert -t splunk -p splunk_windows regra.yml
```

`-t` (_target_) escolhe a linguagem de destino; `-p` (_pipeline_) aplica o mapeamento de nomes de campo do ambiente (por exemplo, `Image` vira o campo usado pelo Splunk). A saída é a consulta pronta, algo como `Image IN ("*\\powershell.exe", "*\\pwsh.exe") CommandLine IN ("* -enc *", ...)`, que você deve **revisar** antes de usar.

:::note[Limitação documentada]
O PowerShell aceita qualquer abreviação não ambígua de parâmetro (`-e`, `-en`, `-enco`...). A regra acima não cobre todas; documente lacunas como essa junto da regra.
:::

## YARA

YARA identifica **arquivos e memória** por padrões; não é linguagem de busca em logs. Criado por Victor Alvarez, da VirusTotal, é usado para classificar amostras de malware, varrer discos atrás de arquivos conhecidos e, dentro de EDRs e sandboxes, inspecionar a memória.

```text
rule SOC_PowerShell_Comando_Codificado
{
    meta:
        description = "Arquivo contendo chamada de PowerShell com comando codificado"
        author = "Cyber Grimoire"
        date = "2026-12-12"
    strings:
        $ps   = "powershell" ascii wide nocase
        $enc1 = "-EncodedCommand" ascii wide nocase
        $enc2 = /\s-e(nc?)?\s+[A-Za-z0-9+\/=]{40,}/ ascii wide nocase
    condition:
        filesize < 2MB and $ps and any of ($enc*)
}
```

| Parte | O que faz |
|---|---|
| `rule SOC_PowerShell_Comando_Codificado` | O nome da regra |
| `meta:` | Informações descritivas; não afetam a detecção |
| `$ps = "powershell" ascii wide nocase` | Um texto a procurar. `ascii` procura em 1 byte por caractere; `wide`, em UTF-16LE, 2 bytes por caractere, como o Windows grava muitos textos ([Dados, codificação e hashes](/computacao/dados-e-codificacao/)); `nocase` ignora maiúsculas e minúsculas |
| `$enc2 = /.../` | Uma expressão regular: espaço, `-e`, `-en` ou `-enc`, espaço, e 40 ou mais caracteres do alfabeto Base64 |
| `condition: filesize < 2MB and $ps and any of ($enc*)` | Dispara se o arquivo tem menos de 2 MB, contém "powershell" e contém pelo menos um dos padrões `$enc` |

Executar:

```bash
yara -r regra.yar /caminho/para/amostras
```

`-r` percorre as pastas recursivamente. A saída lista cada arquivo que casou, precedido do nome da regra: `SOC_PowerShell_Comando_Codificado /caminho/para/amostras/fatura.lnk`. Nenhuma saída significa nenhum arquivo correspondente.

## Regex

### O que é

Uma **expressão regular** (_regular expression_, ou **regex**) é um padrão que descreve textos. Em vez de procurar "o texto `admin`", procura-se "**qualquer** palavra depois de `user`" ou "**qualquer** endereço IPv4". Regex aparece em toda parte na segurança: parsers de log, regras Sigma e YARA, `grep`, consultas no SIEM e scripts ([Programação para analistas](/computacao/programacao/)).

### Os blocos básicos

| Símbolo | Significa | Exemplo | Casa com |
|---|---|---|---|
| `abc` | O texto literal | `sshd` | `sshd` |
| `.` | Qualquer caractere | `a.c` | `abc`, `a-c` |
| `\d` | Um dígito (0 a 9) | `\d\d` | `42` |
| `\w` | Letra, dígito ou `_` | `\w+` | `marina_costa` |
| `\s` | Espaço em branco | `a\sb` | `a b` |
| `\S` | Qualquer coisa que **não** seja espaço | `\S+` | `SRV-API01` |
| `[...]` | Um caractere do conjunto | `[\d.]` | um dígito ou um ponto |
| `+` | Uma ou mais vezes | `\d+` | `7`, `7311` |
| `*` | Zero ou mais vezes | `a*` | (vazio), `aaa` |
| `?` | Zero ou uma vez (opcional) | `https?` | `http`, `https` |
| `{n,m}` | Entre n e m vezes | `\d{1,3}` | `7`, `10`, `192` |
| `^` e `$` | Início e fim da linha | `^Dec` | linhas que começam com `Dec` |
| `(...)` | Grupo | `(invalid user )?` | o trecho inteiro, opcional |
| `\` | Torna literal um símbolo especial | `\.` | um ponto de verdade |

### Um parser de SSH, peça por peça

Usada para extrair campos em parsers e scripts. Atenção à sintaxe de grupos nomeados: PCRE e .NET aceitam `(?<nome>...)`, enquanto Python usa `(?P<nome>...)`.

```text
^(?<data>\w{3}\s+\d+\s[\d:]+)\s(?<host>\S+)\ssshd\[\d+\]:\sFailed password for (invalid user )?(?<usuario>\S+) from (?<ip>[\d.]+)
```

Aplicada à linha:

```text
Dec 13 04:01:12 SRV-API01 sshd[7290]: Failed password for invalid user admin from 203.0.113.77 port 52144 ssh2
```

| Trecho da regex | Casa com | Grupo |
|---|---|---|
| `^` | o início da linha | |
| `(?<data>\w{3}\s+\d+\s[\d:]+)` | `Dec 13 04:01:12`: três letras, espaço(s), dígitos, espaço, dígitos e dois-pontos | `data` |
| `\s(?<host>\S+)` | ` SRV-API01`: um espaço e tudo até o próximo espaço | `host` |
| `\ssshd\[\d+\]:` | ` sshd[7290]:`. Os colchetes têm barra porque, sem ela, seriam um conjunto | |
| `\sFailed password for ` | o texto literal | |
| `(invalid user )?` | `invalid user `, **se existir**: o `?` torna o grupo opcional | |
| `(?<usuario>\S+)` | `admin` | `usuario` |
| ` from (?<ip>[\d.]+)` | ` from 203.0.113.77`: dígitos e pontos | `ip` |

Resultado: `data=Dec 13 04:01:12`, `host=SRV-API01`, `usuario=admin`, `ip=203.0.113.77`. Sem o grupo opcional, a regex falharia nas linhas de usuários que **existem** (`Failed password for root from ...`), justamente as mais perigosas.

**Limitações, verificadas na prática:**

- Ela **não casa** com o formato de data ISO 8601 que o Ubuntu 24.04 usa por padrão em `/var/log/auth.log` (`2026-12-13T04:01:12.118204+00:00 SRV-API01 sshd[7290]: ...`, como em [Linux](/fundamentos/linux/)). No `SRV-API01` da Hanabi Pay, ela não encontraria **nada**, sem nenhum erro. Por isso, todo parser deve ser testado contra linhas reais do próprio ambiente.
- `[\d.]+` aceita "IPs" inválidos, como `999.1.1.1`, e não reconhece IPv6. Para extrair de logs confiáveis, isso costuma bastar; para validar uma entrada, não.

Testando em Python, que exige `(?P<nome>...)`:

```python
import re

padrao = re.compile(
    r'^(?P<data>\w{3}\s+\d+\s[\d:]+)\s(?P<host>\S+)\ssshd\[\d+\]:\s'
    r'Failed password for (invalid user )?(?P<usuario>\S+) from (?P<ip>[\d.]+)'
)
linha = "Dec 13 04:01:12 SRV-API01 sshd[7290]: Failed password for invalid user admin from 203.0.113.77 port 52144 ssh2"
m = padrao.search(linha)
print(m.groupdict() if m else "não casou")
```

Saída:

```text
{'data': 'Dec 13 04:01:12', 'host': 'SRV-API01', 'usuario': 'admin', 'ip': '203.0.113.77'}
```

O `r` antes das aspas cria uma _raw string_, em que a barra invertida não tem significado especial para o Python e chega intacta à regex.

:::caution[Regex lenta]
Certas regex, como `(a+)+$`, podem levar um tempo enorme em textos específicos, por causa da forma como o motor testa as alternativas. Isso se chama **ReDoS** e já derrubou serviços em produção. Em parsers que processam milhões de linhas, prefira padrões simples e ancorados (`^`), e teste com sites como o regex101.
:::

:::tip[Biblioteca de consultas]
Mantenha um repositório interno de consultas comentadas: propósito, fonte de dados, técnica ATT&CK, falsos positivos esperados e data da última validação.
:::

## Exercícios

1. Leia a consulta SPL abaixo em voz alta, etapa por etapa, e diga o que ela responde:
   `index=proxy action=allowed | stats sum(bytes_out) AS enviados BY src_ip, dest_host | where enviados > 500000000 | sort - enviados`
2. Traduza para KQL (Kusto) a consulta de força bruta em SPL do início do capítulo.
3. Uma regra de força bruta usa `count > 10` por IP em 24 horas. Por que ela pode não detectar um password spraying lento? Como você a mudaria?
4. Escreva uma regex que extraia o valor de `dst=` da linha `Dec 13 10:32:45 FW01 action=deny src=10.20.10.42 dst=203.0.113.10 sport=52143 dport=443 proto=TCP`.
5. Na regra Sigma, o que aconteceria se a `condition` fosse `1 of selection_*` em vez de `all of selection_*`?
6. Por que o YARA usa o modificador `wide` para procurar "powershell" em arquivos do Windows?

<details>
<summary>Respostas comentadas</summary>

1. "No índice do proxy, pegue os acessos permitidos; some os bytes **enviados** por cada par de estação e site; mantenha só os pares com mais de 500 MB enviados; ordene do maior para o menor." Responde: **quais máquinas enviaram muitos dados para quais destinos**, uma busca típica de exfiltração. Cuidado: backups em nuvem e chamadas de vídeo também enviam muito.
2. `SecurityEvent | where EventID == 4625 | summarize falhas = count(), usuarios_distintos = dcount(TargetUserName) by IpAddress | where falhas > 10 | order by falhas desc`, com o período escolhido no seletor ou com `where TimeGenerated > ago(1d)`.
3. Porque o spraying lento pode fazer, por exemplo, 1 tentativa por conta, em 200 contas, espalhadas por dias ou por vários IPs: nenhum IP passa de 10 num dia, ou ele passa, mas parece um IP com muitas falhas normais. Melhor contar **usuários distintos** por IP (`dc(user) > 20`) e também agrupar por senha errada em muitas contas ao mesmo tempo, quando a fonte permite (no Entra ID, por exemplo, pelo código de erro de senha errada em muitas contas a partir do mesmo ASN).
4. `dst=(?<dst>[\d.]+)` (ou `dst=(?P<dst>[\d.]+)` em Python), que casa `dst=` e captura dígitos e pontos que vêm depois: `203.0.113.10`. Com o `grep`: `grep -o 'dst=[0-9.]*'`, como em [Logs, eventos e telemetria](/logs/logs-e-telemetria/).
5. Bastaria **uma** das seleções ser verdadeira: qualquer execução de `powershell.exe`, com ou sem comando codificado, ou qualquer processo com ` -enc ` na linha de comando, dispararia. A regra geraria uma enxurrada de falsos positivos.
6. Porque o Windows armazena muitos textos em UTF-16LE, em que cada caractere ocupa 2 bytes (`p\0o\0w\0e\0...`). Procurar só em ASCII deixaria de encontrar esses textos. `ascii wide` procura nas duas formas.

</details>

## Fontes

- Splunk. [Search Reference](https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference).
- Microsoft Learn. [Kusto Query Language (KQL) overview](https://learn.microsoft.com/kusto/query/), [Advanced hunting schema](https://learn.microsoft.com/defender-xdr/advanced-hunting-schema-tables) e [Event 4769](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769).
- Elastic. [Kibana Query Language](https://www.elastic.co/docs/explore-analyze/query-filter/languages/kql), [ES|QL reference](https://www.elastic.co/docs/reference/query-languages/esql) e [EQL syntax](https://www.elastic.co/docs/reference/query-languages/eql/eql-syntax).
- IBM. [Ariel Query Language](https://www.ibm.com/docs/en/qradar-common?topic=aql-ariel-query-language).
- SigmaHQ. [Sigma specification](https://sigmahq.io/docs/basics/rules.html), [regras públicas](https://github.com/SigmaHQ/sigma) e [sigma-cli](https://github.com/SigmaHQ/sigma-cli).
- VirusTotal. [YARA documentation](https://yara.readthedocs.io/).
- Python. [re: Regular expression operations](https://docs.python.org/3/library/re.html); OWASP. [Regular expression Denial of Service (ReDoS)](https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS).
- MITRE ATT&CK. [T1558.003 Kerberoasting](https://attack.mitre.org/techniques/T1558/003/), [T1110.003 Password Spraying](https://attack.mitre.org/techniques/T1110/003/) e [T1059.001 PowerShell](https://attack.mitre.org/techniques/T1059/001/).
