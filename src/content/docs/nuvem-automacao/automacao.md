---
title: Automação no SOC
description: "Pequenos scripts poupam horas de trabalho repetitivo. Exemplos prontos e explicados em Python, PowerShell e Bash, com expressões regulares, chamadas de API e Git, para automatizar tarefas comuns do analista."
nivel: intermediario
prerequisitos:
  - nuvem-automacao/programacao
sidebar:
  order: 2
---

Automatize o que é repetitivo e determinístico (enriquecimento, coleta, formatação) para sobrar tempo para o que exige julgamento.

## Python

Bibliotecas úteis: `requests` (APIs), `pandas` (planilhas e CSVs de log), `yara-python`, `splunk-sdk`, `msticpy` (notebooks de investigação da Microsoft) e `pySigma`.

Consulta de hash na API v3 do VirusTotal, com chave lida do ambiente, timeout e tratamento de erros:

```python
import os
import sys
import requests

API = "https://www.virustotal.com/api/v3/files/{}"

def consultar_hash(sha256: str) -> dict | None:
    resp = requests.get(
        API.format(sha256),
        headers={"x-apikey": os.environ["VT_API_KEY"]},
        timeout=15,
    )
    if resp.status_code == 404:
        return None  # hash desconhecido pelo VirusTotal
    resp.raise_for_status()  # 401 = chave inválida, 429 = limite de requisições
    return resp.json()["data"]["attributes"]["last_analysis_stats"]

if __name__ == "__main__":
    for h in sys.argv[1:]:
        print(h, consultar_hash(h) or "desconhecido")
```

:::caution
A API pública do VirusTotal tem limite baixo de requisições por minuto e as consultas ficam visíveis para a plataforma. Nunca coloque a chave no código nem no repositório.
:::

Resumo rápido de um CSV exportado do SIEM:

```python
import pandas as pd

df = pd.read_csv("falhas_logon.csv", parse_dates=["timestamp"])
print(df.groupby("source_ip")["user"].agg(["count", "nunique"]).sort_values("count", ascending=False).head(20))
```

## PowerShell

`Get-WinEvent` substitui o antigo `Get-EventLog` (que não existe no PowerShell 7):

```powershell
# Falhas de logon nas últimas 24h, agrupadas por IP de origem
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) } |
  ForEach-Object {
    $dados = ([xml]$_.ToXml()).Event.EventData.Data
    [pscustomobject]@{
      Hora    = $_.TimeCreated
      Usuario = ($dados | Where-Object Name -eq 'TargetUserName').'#text'
      IP      = ($dados | Where-Object Name -eq 'IpAddress').'#text'
    }
  } | Group-Object IP | Sort-Object Count -Descending | Select-Object Count, Name
```

Outros comandos úteis: `Get-MpThreatDetection` (detecções do Defender), `Get-ScheduledTask`, `Get-CimInstance Win32_Service`, `Get-NetTCPConnection`.

## Bash

```bash
# IPs com mais falhas de senha no SSH
grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head

# O mesmo em sistemas que só usam o journal
journalctl -u ssh --since today | grep "Failed password" | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head

# Consultar uma API com curl e jq
curl -s -H "Accept: application/json" "https://rdap.org/ip/8.8.8.8" | jq '.name, .country'
```

## Regex

Essencial para parsers. Em Python, grupos nomeados usam `(?P<nome>...)`:

```python
import re

LINHA = re.compile(
    r"Failed password for (?:invalid user )?(?P<usuario>\S+) from (?P<ip>[\d.]+) port (?P<porta>\d+)"
)
m = LINHA.search("Failed password for invalid user admin from 203.0.113.7 port 52144 ssh2")
print(m.groupdict())  # {'usuario': 'admin', 'ip': '203.0.113.7', 'porta': '52144'}
```

Teste expressões em regex101.com (selecionando o "sabor" certo: PCRE, Python, .NET...) antes de colocá-las em produção.

## APIs das ferramentas

Quase toda ferramenta de segurança tem API REST: Splunk (`/services/search/jobs`), Microsoft Sentinel e Defender (Microsoft Graph / Azure Resource Manager), Elastic (`_search`, `_query` para ES|QL), QRadar (`/api/ariel/searches`), EDRs e plataformas de CTI. Boas práticas:

- credenciais em cofre ou variável de ambiente, com o menor privilégio possível;
- timeout, retentativa com backoff e respeito aos limites de requisição;
- logs das ações automatizadas (quem, o quê, quando), principalmente das que alteram estado (bloquear, isolar, desabilitar conta).

## Git e testes

- Versione scripts, regras e playbooks em Git; mudanças passam por pull request.
- Escreva testes para parsers e funções de enriquecimento (por exemplo, com `pytest` e linhas de log de exemplo).
- Valide automações de ponta a ponta com **alertas sintéticos**: gere o evento num laboratório e confirme que o alerta dispara e que o playbook executa o que deveria.
