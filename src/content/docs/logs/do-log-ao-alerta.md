---
title: Do log ao alerta
description: "Como milhões de registros isolados viram entendimento: o caminho dos logs até o SIEM, a normalização que permite comparar fontes diferentes, o enriquecimento com contexto, a correlação entre eventos, a montagem de linhas do tempo, a busca de padrões e, por fim, como um alerta nasce, o que ele significa e por que a maioria não é um ataque."
nivel: intermediario
prerequisitos:
  - logs/logs-e-telemetria
  - fundamentos/identidade-e-autenticacao
sidebar:
  order: 2
---

**Em poucas palavras:** um log sozinho quase nunca conta uma história. Uma falha de login é normal; trinta falhas seguidas de um sucesso, vindas de um IP estrangeiro, às 3h, numa conta de administrador, é outra coisa. Transformar registros isolados em entendimento exige quatro movimentos: **normalizar** (dar o mesmo nome às mesmas coisas), **enriquecer** (acrescentar contexto), **correlacionar** (ligar eventos entre si) e **reconhecer padrões**. Quando um padrão merece a atenção de uma pessoa, uma regra gera um **alerta**. Este capítulo percorre esse caminho e prepara o terreno para as partes de detecção e investigação.

## O caminho de um log

```text
 Fontes             Coleta           Processamento                  Armazenamento      Uso
┌──────────┐    ┌───────────┐    ┌───────────────────────────┐    ┌────────────┐    ┌──────────────────┐
│ Windows  │──► │ agentes   │──► │ parsing → normalização →  │──► │   SIEM     │──► │ busca             │
│ Linux    │    │ syslog    │    │ enriquecimento            │    │ (índices)  │    │ correlação        │
│ firewall │    │ APIs      │    │                           │    │            │    │ regras → alertas  │
│ nuvem    │    └───────────┘    └───────────────────────────┘    └────────────┘    │ painéis, caçadas  │
│ EDR      │                                                                        └──────────────────┘
└──────────┘
```

Você já conhece as primeiras etapas, de [Logs, eventos e telemetria](/logs/logs-e-telemetria/). O lugar onde tudo isso se junta é o **SIEM**, uma plataforma que recebe os logs de todas as fontes, guarda por um período definido (a **retenção**), permite buscar e cruzar os dados e executa **regras de detecção** continuamente. O [Panorama de ferramentas](/deteccao/panorama/) compara o SIEM com EDR, XDR, NDR e SOAR; aqui o foco é o que acontece com os dados.

## Normalizar: falar a mesma língua

### O problema

Na Hanabi Pay, três fontes registram o "IP de quem tentou entrar":

| Fonte | Como o campo aparece no log bruto |
|---|---|
| Firewall `FW01` | `src=203.0.113.77` |
| Windows, evento 4625 | `<Data Name="IpAddress">203.0.113.77</Data>` |
| SSH no Linux | `... from 203.0.113.77 port 52144 ssh2`, no meio da frase |

Para perguntar "o que mais esse IP fez em toda a empresa?", o analista precisaria conhecer o nome do campo em cada fonte e escrever uma busca diferente para cada uma.

### A solução

A **normalização** mapeia cada campo para um **esquema comum**. No Elastic, o esquema é o **ECS** (_Elastic Common Schema_). Os mesmos três eventos, normalizados:

| Conceito | Campo ECS | Firewall | Windows 4625 | SSH |
|---|---|---|---|---|
| Quando | `@timestamp` | `2026-12-13T06:12:08Z` | `2026-12-13T06:12:09Z` | `2026-12-13T06:12:11Z` |
| IP de origem | `source.ip` | `203.0.113.77` | `203.0.113.77` | `203.0.113.77` |
| Porta de destino | `destination.port` | `3389` | — | `22` |
| Usuário | `user.name` | — | `administrador` | `root` |
| Tipo de evento | `event.category` | `network` | `authentication` | `authentication` |
| Resultado | `event.outcome` | `failure` | `failure` | `failure` |
| Quem registrou | `observer.name` / `host.name` | `FW01` | `HNB-WS-118` | `SRV-API01` |

*(Eventos fictícios.)*

Agora uma única busca, `source.ip: 203.0.113.77`, devolve os três. E uma regra escrita para `event.category: authentication AND event.outcome: failure` funciona para Windows, Linux e nuvem ao mesmo tempo.

Repare num detalhe da tabela: o evento do Windows veio de `HNB-WS-118`, uma **estação**, com origem na **internet**. Pela regra do ambiente, estações não recebem conexões de fora. Isso só salta aos olhos porque os campos estão lado a lado e porque você conhece o ambiente.

## Enriquecer: acrescentar o que o log não sabe

O log do firewall diz `src=10.20.10.42`. Para o analista, a pergunta imediata é "de quem é esse computador?". O **enriquecimento** acrescenta essa resposta ao evento, automaticamente, a partir de outras fontes:

| Fonte de enriquecimento | Acrescenta | Exemplo |
|---|---|---|
| **Inventário de ativos** (CMDB, EDR) | Nome do computador, dono, setor, criticidade | `10.20.10.42` → `HNB-WS-042`, Marina Costa, financeiro, criticidade média |
| **Diretório de usuários** (AD, Entra ID) | Cargo, departamento, gestor, se é conta privilegiada | `adm.rafael` → conta administrativa, TI |
| **GeoIP e ASN** | País, cidade aproximada, organização dona do IP | `203.0.113.45` → Holanda, provedor de VPS |
| **Threat intel** | Se o IP, domínio ou hash aparece em listas de indicadores | `192.0.2.200` → listado como servidor de comando e controle |

Um evento enriquecido, em JSON (simplificado):

```json
{
  "@timestamp": "2026-12-13T13:32:45Z",
  "event": { "category": "network", "action": "deny", "outcome": "failure" },
  "source": { "ip": "10.20.10.42", "port": 52143 },
  "destination": { "ip": "203.0.113.10", "port": 443,
                   "geo": { "country_iso_code": "US" }, "as": { "organization": { "name": "Exemplo Hospedagem" } } },
  "host": { "name": "HNB-WS-042", "owner": "marina.costa", "department": "Financeiro" },
  "observer": { "name": "FW01" }
}
```

**Cuidados com o enriquecimento:**

- **GeoIP é aproximado** e erra com frequência, sobretudo para IPs de nuvem, VPN e telefonia móvel. "Login da Holanda" pode ser um provedor de VPN usado por alguém no Brasil.
- **O enriquecimento reflete o momento em que foi feito.** Se o inventário estava desatualizado, o dono atribuído ao computador pode estar errado.
- **Uma correspondência com threat intel não é uma condenação.** Listas têm falsos positivos, como IPs de CDN e domínios compartilhados.

## Correlacionar: ligar eventos entre si

**Correlação** é relacionar eventos que, juntos, significam algo que nenhum deles significa sozinho. Há três formas principais de fazer isso.

### Pela mesma entidade

Uma **entidade** é algo sobre o qual os eventos falam: um usuário, um computador, um IP, um arquivo (pelo hash), um domínio. Juntar tudo o que se sabe sobre uma entidade é o primeiro passo de qualquer investigação: "o que mais a conta `svc_backup` fez hoje?", "com quem mais o IP `203.0.113.45` falou?".

Os identificadores comuns que permitem essa junção são: IP e porta, nome de usuário, nome do computador, Logon ID do Windows, `uid` do Zeek, hash de arquivo. É por isso que a normalização é tão importante: sem ela, o mesmo usuário aparece como `marina.costa`, `HANABI\marina.costa` e `marina.costa@hanabipay.example`, e uma busca por um deles não acha os outros.

### Pelo tempo

Eventos próximos no tempo podem estar relacionados. "O que aconteceu na estação da Marina nos 10 minutos antes e depois do alerta?" é uma pergunta de correlação temporal. **Proximidade no tempo não é causa**, como você viu em [Pensar como investigador](/comece-aqui/pensar-como-investigador/), mas é onde se procura a causa.

### Pela sequência

Algumas histórias têm uma ordem característica. Exemplo clássico: **muitas falhas de login seguidas de um sucesso, da mesma origem**:

```text
06:12:08Z  4625  falha    user=administrador  src=203.0.113.77  host=HNB-WS-118
06:12:09Z  4625  falha    user=administrador  src=203.0.113.77  host=HNB-WS-118
   ... (212 falhas em 9 minutos) ...
06:21:40Z  4624  SUCESSO  user=administrador  src=203.0.113.77  host=HNB-WS-118  LogonType=10
06:22:15Z  4688  processo cmd.exe → whoami              host=HNB-WS-118
```

*(Eventos fictícios.)*

Cada linha, sozinha, é comum. A sequência conta uma história: alguém na internet adivinhou a senha do administrador local de uma estação por RDP (tipo 10), entrou e logo rodou `whoami`. Uma regra de **sequência** (falhas → sucesso → comando de reconhecimento, mesma origem, numa janela de tempo) detecta esse padrão.

## Montar uma linha do tempo

A **linha do tempo** é a ferramenta central da investigação: todos os eventos relevantes, de todas as fontes, numa única lista ordenada, **em UTC**. Ela mostra o que veio antes (causa possível), o que veio depois (consequência possível) e onde há buracos.

Veja como os registros do caso **HP-01** da [Hanabi Pay](/comece-aqui/hanabi-pay/), espalhados por cinco fontes, viram uma história:

| UTC (18/11/2026) | Fonte | Registro original | Hora no registro | O que significa |
|---|---|---|---|---|
| 15:41:02 | Gateway de e-mail | Entrega para `marina.costa` de "Fatura vencida - ação necessária", remetente externo | 15:41:02 UTC | O e-mail de phishing chegou |
| 15:45:58 | `PROXY01` | `CONNECT login-microsoftonline.example:443 marina.costa` | epoch | A Marina acessou o site falso |
| 15:46:41 | Entra ID (_sign-in logs_) | Login de `marina.costa`, MFA cumprido, IP `203.0.113.45` (Holanda) | 15:46:41 UTC | O proxy do atacante repassou a autenticação da Marina à Microsoft |
| 15:47:10 | Entra ID | Novo login com a mesma sessão, IP `203.0.113.45`, aplicativo OfficeHome | 15:47:10 UTC | O atacante usou o cookie roubado |
| 17:50:33 | Auditoria do Microsoft 365 | `New-InboxRule`: encaminhar mensagens com "pagamento" para endereço externo; cliente `203.0.113.45` | 17:50:33 UTC | O atacante criou a regra de desvio |

*(Linha do tempo fictícia e simplificada.)*

**O que a linha do tempo revela:**

- A sequência e-mail → clique → login de outro país em menos de 1 minuto → regra de caixa de correio é a assinatura de um phishing com proxy reverso, seguida de preparação para fraude de pagamento (BEC).
- **Uma ausência importante:** não há nenhum login da Marina a partir do IP da empresa (`198.51.100.10`) nesse intervalo, embora ela estivesse no escritório acessando o site. Quem falou com a Microsoft foi o servidor do atacante. Essa ausência é evidência, porque, se ela tivesse feito login de verdade, o registro existiria.
- **Lacunas a preencher:** o que o atacante fez entre 15h47 e 17h50? Quais e-mails ele leu? (Para isso, os registros de acesso a itens da caixa de correio, como o `MailItemsAccessed`, se disponíveis no licenciamento.)

Montar uma linha do tempo exige converter todos os horários para UTC antes de ordenar. Se o proxy registrasse em horário de Brasília e o Entra ID em UTC, sem conversão, o clique pareceria acontecer **três horas depois** do login, e a história ficaria impossível.

## Reconhecer padrões

Boa parte da detecção e da caça a ameaças consiste em comparar o que acontece com o que é **esperado**. Os padrões mais usados:

| Padrão | Pergunta | Exemplo |
|---|---|---|
| **Linha de base** (_baseline_) | O que é normal para esta entidade? | A Marina faz login das 8h às 19h, da estação dela, no Brasil |
| **Limite** (_threshold_) | Passou de uma quantidade razoável? | Mais de 20 falhas de login em 5 minutos |
| **Raridade** | O que aparece pouquíssimas vezes no ambiente? | Um executável que roda em 1 das 400 estações; um processo pai incomum |
| **Primeira vez** (_first seen_) | Isso nunca tinha acontecido antes? | Primeiro login de uma conta a partir de um país; primeiro uso de uma ferramenta administrativa por um usuário |
| **Periodicidade** | Acontece em intervalos regulares demais? | Conexões a cada 5 minutos para o mesmo destino (beaconing) |
| **Viagem impossível** | Dois lugares distantes em pouco tempo? | Login em São Paulo às 15h e em Amsterdã às 15h20 |

A técnica da **raridade** tem um nome no meio: contar ocorrências e olhar a "cauda" (_stack counting_ ou _long tail analysis_). Liste todos os processos que fizeram conexões de rede em todas as estações, conte quantas máquinas tiveram cada um e olhe os que aparecem em uma ou duas. O que é legítimo costuma estar em muitas máquinas; o que é estranho costuma ser raro.

## Do padrão ao alerta

### O que é uma regra de detecção

Uma **regra de detecção** é uma consulta que o SIEM (ou o EDR) executa continuamente e que gera um **alerta** quando encontra resultados. Os tipos mais comuns:

| Tipo de regra | Como funciona | Exemplo |
|---|---|---|
| **Correspondência simples** | Um evento com certas características | Processo `powershell.exe` com `-enc` cujo pai é `WINWORD.EXE` |
| **Limite** | Contagem acima de um valor numa janela de tempo | Mais de 20 eventos 4625 para a mesma conta em 5 minutos |
| **Sequência** | Eventos numa ordem, dentro de um intervalo | Falhas → sucesso → `whoami` |
| **Correspondência de indicadores** | Um campo bate com uma lista de threat intel | `destination.ip` presente na lista de servidores de C2 |
| **Anomalia** | Desvio em relação ao comportamento aprendido | Volume de envio de dados 50 vezes acima do normal para aquele servidor |
| **Novo termo** | Um valor nunca visto antes para uma entidade | Primeiro login de `adm.rafael` a partir de um computador novo |

### A anatomia de um alerta

Um bom alerta traz mais que um título:

```text
Regra:        Muitos tickets Kerberos RC4 pedidos por uma única conta
Severidade:   Alta
Quando:       2026-12-07T23:58:12Z a 23:59:57Z
Entidades:    usuário rafael.lima · host HNB-IT-07 (10.20.30.7)
Evidência:    37 eventos 4769 com TicketEncryptionType 0x17 para 37 SPNs distintos
Técnica:      MITRE ATT&CK T1558.003 (Kerberoasting)
O que fazer:  ver o playbook "Kerberoasting"
```

*(Alerta fictício, do caso HP-02.)*

Leia o alerta como você leu o log de firewall: **o que ele afirma** (37 pedidos de ticket RC4 em dois minutos) e **o que ele supõe** (que é Kerberoasting). A suposição é provável, mas precisa ser verificada: que processo fez os pedidos? A conta costuma fazer isso? Houve uso estranho de alguma das contas de serviço depois?

### Por que a maioria dos alertas não é um ataque

Depois da triagem, todo alerta recebe uma classificação:

| Classificação | Significado | Exemplo |
|---|---|---|
| **Verdadeiro positivo** | A regra disparou e havia atividade maliciosa | O Kerberoasting do caso HP-02 |
| **Benigno verdadeiro** | A regra acertou o comportamento, mas ele era legítimo e autorizado | Um teste de invasão contratado; um administrador usando uma ferramenta de diagnóstico |
| **Falso positivo** | A regra disparou sem que o comportamento procurado tivesse acontecido | Uma regra de "consulta DNS longa" disparando para um serviço de antivírus que usa nomes longos |
| **Falso negativo** | Havia atividade maliciosa e a regra **não** disparou | O mais perigoso, porque ninguém fica sabendo |

Regras muito sensíveis pegam mais ataques, mas também geram muitos falsos positivos, e um SOC afogado em alertas começa a fechá-los sem olhar: é a **fadiga de alertas**. Regras muito restritas são silenciosas, mas deixam passar ataques. Encontrar o equilíbrio, documentar e medir é o trabalho da [Engenharia de detecção](/deteccao/engenharia-de-deteccao/).

### Do alerta ao incidente

Um alerta é o começo de uma pergunta. A triagem decide se ele é um falso positivo, um benigno verdadeiro ou algo a investigar. Se a investigação confirmar que houve comprometimento, ou risco iminente dele, nasce um **incidente**, com responsável, prioridade e um processo de resposta. Esse caminho é o tema da [Parte VIII: Investigação e resposta](/investigacao/).

## Na prática: correlação simples na linha de comando

**Problema:** no `SRV-API01`, descobrir se algum IP que errou muitas senhas de SSH acabou conseguindo entrar.

**Passo 1: contar as falhas por IP.**

```bash
grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head -5
```

| Etapa | O que faz |
|---|---|
| `grep "Failed password" /var/log/auth.log` | Mantém só as linhas de senha errada |
| `awk '{print $(NF-3)}'` | O `awk` divide cada linha em palavras; `NF` é o número de palavras, então `$(NF-3)` é a quarta palavra contando do fim. Numa linha que termina em `from 203.0.113.77 port 52144 ssh2`, ela é o IP |
| `sort \| uniq -c \| sort -rn \| head -5` | Conta as ocorrências de cada IP e mostra os 5 mais frequentes, como em [Logs, eventos e telemetria](/logs/logs-e-telemetria/) |

Saída de exemplo:

```text
   1873 203.0.113.77
    402 192.0.2.31
     12 10.20.30.7
      3 198.51.100.200
      1 203.0.113.140
```

**Passo 2: ver se algum desses IPs teve sucesso.**

```bash
grep "Accepted" /var/log/auth.log | grep -E "203\.0\.113\.77|192\.0\.2\.31"
```

`grep -E` permite usar `|` como "ou" dentro do padrão. Se a saída vier vazia, nenhum dos dois IPs barulhentos entrou. Se vier algo como:

```text
2026-12-13T04:02:51.118204+00:00 SRV-API01 sshd[7311]: Accepted password for deploy from 192.0.2.31 port 40112 ssh2
```

...a história muda completamente: depois de 402 tentativas, `192.0.2.31` **acertou a senha** da conta `deploy`. O servidor deve ser tratado como comprometido, e as próximas perguntas são o que essa conta fez depois (`auditd`, histórico de comandos, processos e conexões) e por que ela aceitava senha pela internet.

**Observação sobre os 12 erros de `10.20.30.7`:** é a estação do Rafael. Doze erros de um administrador conhecido, de dentro da rede, provavelmente são digitação ou uma chave mal configurada. Mas "provavelmente" não é "certamente": vale confirmar com ele.

**Limitações:** essa correlação olha só um servidor e um arquivo, que gira e some. No SIEM, a mesma ideia vira uma regra de sequência que roda sobre todos os servidores continuamente. Você vai escrevê-la em [Linguagens de consulta](/deteccao/linguagens-de-consulta/).

## Exercícios

1. Por que a normalização é necessária para correlacionar eventos de fontes diferentes? Dê um exemplo com o campo "usuário".
2. Um alerta diz "login de país incomum" para a conta da Carla (CISO), vindo de Lisboa. Que enriquecimentos e correlações ajudariam a decidir se é suspeito?
3. Na linha do tempo do HP-01, por que a **ausência** de login da Marina a partir do IP da empresa é uma evidência importante?
4. Um processo `updater.exe` aparece fazendo conexões de rede em 1 das 400 estações. Por que isso chama atenção? E por que não basta para concluir que é malicioso?
5. Classifique: (a) uma regra de "uso de PsExec" dispara quando o Rafael administra um servidor durante uma mudança aprovada; (b) um ransomware cifra o `FS01` e nenhuma regra dispara; (c) uma regra de "tunelamento DNS" dispara para um serviço de verificação de e-mail.
6. Por que horários em fusos diferentes podem tornar uma linha do tempo "impossível"?

<details>
<summary>Respostas comentadas</summary>

1. Porque cada fonte nomeia e formata os campos de um jeito. O mesmo usuário aparece como `marina.costa` no Linux, `HANABI\marina.costa` no Windows e `marina.costa@hanabipay.example` no Entra ID. Sem normalizar para um campo comum, como `user.name`, com o valor num formato padrão, uma busca pelo usuário não encontra todos os eventos dele.
2. Enriquecimentos: ASN do IP (provedor de hotel? VPN? servidor alugado?), se a Carla tem viagem registrada, se o dispositivo é gerenciado pela empresa. Correlações: logins anteriores (viagem impossível em relação ao último login no Brasil?), se o MFA foi cumprido e com qual método, o que a conta fez depois (novas regras de e-mail, novo método de MFA, downloads em massa) e se outras contas logaram do mesmo IP.
3. Porque, se a Marina tivesse feito login direto na Microsoft, haveria um registro com o IP da empresa. Ela estava no escritório e acessou o site naquele momento, mas a Microsoft só viu o IP do atacante. Isso mostra que a autenticação passou por um intermediário: a assinatura do phishing com proxy reverso. A ausência só tem valor porque o registro **existiria** se o fato tivesse acontecido.
4. Chama atenção pela **raridade**: software legítimo e corporativo costuma estar em muitas máquinas. Mas não basta, porque pode ser um programa instalado por um único usuário com autorização, ou uma ferramenta específica daquele setor. É preciso verificar o hash, a assinatura, a origem do arquivo e os destinos das conexões.
5. (a) **Benigno verdadeiro:** a regra detectou corretamente o uso de PsExec, que era legítimo. (b) **Falso negativo:** havia atividade maliciosa e nenhuma detecção. (c) **Falso positivo** em relação ao comportamento procurado (não havia tunelamento), causado por um serviço legítimo; pede ajuste da regra.
6. Porque a mesma hora escrita em fusos diferentes representa instantes diferentes. Se uma fonte está em UTC e outra em UTC−3 e ninguém converte, eventos podem parecer acontecer antes das suas causas: um login antes do clique que o provocou, por exemplo. Toda linha do tempo deve ser montada numa única referência, normalmente UTC.

</details>

## Fontes

- NIST. [SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final).
- CISA, ASD e parceiros. [Best Practices for Event Logging and Threat Detection](https://www.cisa.gov/resources-tools/resources/best-practices-event-logging-and-threat-detection), 2024.
- Elastic. [Elastic Common Schema (ECS) Reference](https://www.elastic.co/docs/reference/ecs) e [Detection rule types](https://www.elastic.co/docs/solutions/security/detect-and-alert/about-detection-rules).
- Microsoft Learn. [Sign-in logs in Microsoft Entra ID](https://learn.microsoft.com/entra/identity/monitoring-health/concept-sign-ins), [Search the audit log](https://learn.microsoft.com/purview/audit-search) e [Phishing investigation playbook](https://learn.microsoft.com/security/operations/incident-response-playbook-phishing).
- MITRE ATT&CK. [T1110 Brute Force](https://attack.mitre.org/techniques/T1110/), [T1558.003 Kerberoasting](https://attack.mitre.org/techniques/T1558/003/), [T1114.003 Email Forwarding Rule](https://attack.mitre.org/techniques/T1114/003/), [T1557 Adversary-in-the-Middle](https://attack.mitre.org/techniques/T1557/).
- GNU. [Gawk: The GNU Awk User's Guide](https://www.gnu.org/software/gawk/manual/gawk.html).
