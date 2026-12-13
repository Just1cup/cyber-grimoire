---
title: Linguagens de consulta
description: "Cada ferramenta de segurança tem sua linguagem para buscar nos logs. Este capítulo mostra, lado a lado e com exemplos comentados, as do Splunk (SPL), da Microsoft (KQL), do Elastic (KQL, ES|QL e EQL) e do QRadar (AQL), além dos formatos de regra Sigma e YARA e das expressões regulares."
nivel: intermediario
prerequisitos:
  - deteccao/plataformas
sidebar:
  order: 3
---

Os exemplos abaixo resolvem problemas reais e foram escritos para serem executados. **Os nomes de campo dependem do parser** de cada ambiente: adapte antes de rodar.

O cenário comum a vários exemplos é encontrar **força bruta**: muitas falhas de logon (evento 4625) da mesma origem.

## SPL (Splunk)

```text
index=wineventlog sourcetype="WinEventLog:Security" EventCode=4625
| stats count AS falhas, dc(user) AS usuarios_distintos BY src_ip
| where falhas > 10
| sort - falhas
```

`usuarios_distintos` alto com poucas falhas por usuário indica **password spraying**. Muitas falhas num único usuário indicam força bruta clássica.

Kerberoasting (tickets de serviço com cifra RC4):

```text
index=wineventlog EventCode=4769 Ticket_Encryption_Type=0x17 Service_Name!="*$" Service_Name!="krbtgt"
| stats dc(Service_Name) AS spns, values(Service_Name) AS servicos BY Account_Name, Client_Address
| where spns > 3
```

## KQL: Kusto Query Language (Microsoft Sentinel / Defender XDR)

```kusto
SecurityEvent
| where TimeGenerated > ago(1d)
| where EventID == 4625
| summarize Falhas = count(), Usuarios = dcount(TargetUserName) by IpAddress
| where Falhas > 10
| order by Falhas desc
```

PowerShell com comando codificado (Defender XDR, advanced hunting):

```kusto
DeviceProcessEvents
| where Timestamp > ago(7d)
| where FileName in~ ("powershell.exe", "pwsh.exe")
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine
```

## KQL: Kibana Query Language (Elastic)

É apenas um **filtro**, sem agregação:

```text
event.code : "4625" and not user.name : *$
process.name : ("powershell.exe" or "pwsh.exe") and process.command_line : *-enc*
```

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

## EQL (Elastic)

Feita para **sequências**. Exemplo: Word gerando PowerShell no mesmo host em até 5 minutos.

```text
sequence by host.id with maxspan=5m
  [process where process.name == "WINWORD.EXE"]
  [process where process.parent.name == "WINWORD.EXE" and process.name in ("powershell.exe", "cmd.exe")]
```

## AQL (IBM QRadar)

```sql
SELECT sourceip, username, QIDNAME(qid) AS evento, COUNT(*) AS total
FROM events
WHERE LOGSOURCETYPENAME(devicetype) = 'Microsoft Windows Security Event Log'
  AND username IS NOT NULL
GROUP BY sourceip, username, qid
ORDER BY total DESC
LAST 24 HOURS
```

## Sigma

Formato aberto e genérico de regras, convertido para a linguagem de cada SIEM com o `sigma-cli` (pySigma).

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

```bash
sigma convert -t splunk -p splunk_windows regra.yml
```

:::note[Limitação documentada]
O PowerShell aceita qualquer abreviação não ambígua de parâmetro (`-e`, `-en`, `-enco`...). A regra acima não cobre todas; documente lacunas como essa junto da regra.
:::

## YARA

YARA identifica **arquivos e memória** por padrões; não é linguagem de busca em logs.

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

```bash
yara -r regra.yar /caminho/para/amostras
```

## Regex

Usada para extrair campos em parsers e scripts. Atenção à sintaxe de grupos nomeados: PCRE e .NET aceitam `(?<nome>...)`, enquanto Python usa `(?P<nome>...)`.

```text
^(?<data>\w{3}\s+\d+\s[\d:]+)\s(?<host>\S+)\ssshd\[\d+\]:\sFailed password for (invalid user )?(?<usuario>\S+) from (?<ip>[\d.]+)
```

:::tip[Biblioteca de consultas]
Mantenha um repositório interno de consultas comentadas: propósito, fonte de dados, técnica ATT&CK, falsos positivos esperados e data da última validação.
:::
