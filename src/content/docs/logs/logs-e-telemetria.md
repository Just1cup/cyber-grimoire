---
title: Logs, eventos e telemetria
description: "O que é um log, quem o produz, onde fica e como é coletado; carimbos de tempo, campos e valores; logs estruturados e não estruturados; parsing, normalização e enriquecimento; a diferença entre evento, alerta e incidente. E um registro de firewall desmontado campo a campo, mostrando o que ele prova e o que ele não prova."
nivel: basico
prerequisitos:
  - redes/seguranca-de-rede
  - fundamentos/windows
  - fundamentos/linux
sidebar:
  order: 1
---

**Em poucas palavras:** um **log** é um registro escrito por um sistema sobre algo que aconteceu: um login, uma conexão bloqueada, um arquivo criado. Logs são a principal matéria-prima de quem defende: é com eles que se detecta um ataque, se reconstrói o que aconteceu e se prova o que foi feito. Mas um log não é a realidade: é o que um sistema **viu** e **decidiu anotar**, do jeito dele, com o relógio dele. Este capítulo ensina a ler logs com olhos de investigador: entender cada campo, reconstruir o evento em palavras e separar o que o registro prova do que ele apenas sugere.

## O que é um log

### O problema

Computadores fazem milhões de coisas por segundo, e ninguém está olhando. Quando algo dá errado (um sistema cai, um dado some, um invasor entra), a pergunta é sempre a mesma: **o que aconteceu?** Sem registros, a resposta é um palpite.

### A ideia

Um **log** (do inglês _logbook_, o diário de bordo dos navios) é uma anotação feita por um sistema, normalmente com **quando**, **onde**, **quem**, **o quê** e **com que resultado**. A analogia mais próxima é a **caixa-preta** de um avião: ela não impede o acidente, mas permite entender depois o que aconteceu, e cada informação gravada foi escolhida antes por alguém.

Os logs nasceram para **resolver problemas técnicos**: um programador queria saber por que o programa falhava. O primeiro padrão amplamente usado, o **syslog**, surgiu nos anos 1980, junto com o servidor de e-mail Sendmail, e virou a forma universal de equipamentos e sistemas Unix enviarem mensagens de log. Com o tempo, os logs ganharam outros usos:

| Uso | Pergunta que responde |
|---|---|
| **Operação** | Por que o sistema está lento ou fora do ar? |
| **Auditoria e conformidade** | Quem acessou os dados de cartão? Estamos cumprindo a LGPD e as normas do Banco Central? |
| **Segurança: detecção** | Há algo acontecendo agora que precisa de resposta? |
| **Segurança: investigação** | O que aconteceu, em que ordem, e até onde foi? |

### Evento, log e telemetria

Três palavras próximas:

- **Evento:** algo que aconteceu num sistema. "A Marina fez login às 9h05" é um evento.
- **Log** (ou registro): a **anotação** de um evento, num formato específico. Um evento pode gerar vários logs, em sistemas diferentes: o login da Marina gera registros na estação, no controlador de domínio e no SIEM.
- **Telemetria:** o fluxo contínuo de dados que um sistema envia sobre o próprio funcionamento. Na segurança, o termo é usado sobretudo para os dados detalhados que agentes como EDR e Sysmon coletam: cada processo, conexão, alteração de arquivo e de registro. Toda telemetria vira logs, mas a palavra sugere volume, continuidade e coleta automática.

## Quem produz logs

Praticamente tudo:

| Fonte | Exemplos | O que registra | Na Hanabi Pay |
|---|---|---|---|
| **Sistemas operacionais** | Windows, Linux | Logins, processos, serviços, erros | Todas as estações e servidores |
| **Equipamentos de rede** | Firewall, proxy, roteadores, VPN | Conexões permitidas e bloqueadas, sites acessados | `FW01`, `PROXY01` |
| **Aplicações** | Servidor web, banco de dados, ERP | Pedidos, erros, operações | Logs da API em `SRV-API01`, servidor web do `WEB01` |
| **Serviços de identidade** | Active Directory, Entra ID | Autenticações, alterações de contas | `DC01`, `DC02`, Entra ID |
| **Nuvem e SaaS** | AWS CloudTrail, Microsoft 365 | Ações administrativas, acessos a dados | Conta AWS, Microsoft 365 |
| **Ferramentas de segurança** | EDR, antivírus, IDS, Zeek | Telemetria detalhada e alertas | Defender for Endpoint, Zeek |

Cada fonte tem o seu formato, o seu vocabulário e o seu relógio. Esse é o primeiro desafio do trabalho com logs.

## Onde os logs ficam e como são coletados

### Armazenamento local

Cada sistema guarda os seus logs: o Windows em arquivos `.evtx`, o Linux em `/var/log` e no journal ([Windows](/fundamentos/windows/), [Linux](/fundamentos/linux/)). O espaço é limitado, então os logs **giram** (_rotation_): os mais antigos são compactados e, depois de um tempo, apagados. Um servidor movimentado pode sobrescrever o log de segurança em poucas horas.

### Coleta central

Deixar os logs só em cada máquina tem três problemas:

1. **Quem invade pode apagá-los.** Limpar logs locais é uma técnica comum (ATT&CK T1070), e o evento 1102 do Windows existe justamente para registrar isso.
2. **Não dá para olhar 400 máquinas uma a uma.**
3. **Não dá para ligar eventos de fontes diferentes**, como o login no controlador de domínio e a conexão no firewall.

Por isso os logs são **enviados** para um repositório central, normalmente um **SIEM** (_Security Information and Event Management_, "gerenciamento de informações e eventos de segurança"). Na Hanabi Pay, o `SIEM01`, com Elastic Security. As formas de envio:

| Forma | Como funciona | Exemplos |
|---|---|---|
| **Envio por syslog** | O equipamento envia cada linha pela rede, em tempo real | Firewalls, switches, proxies |
| **Agente** | Um programa instalado na máquina lê os logs e os envia | Elastic Agent, Splunk Universal Forwarder, Winlogbeat |
| **API** | O SIEM busca periodicamente os logs num serviço | Microsoft 365, Entra ID, AWS CloudTrail |

Cada forma tem atrasos e pontos de falha: um agente parado, uma API que mudou, uma fila cheia. Uma pergunta que todo analista deveria fazer antes de concluir "não há eventos" é: **essa fonte estava chegando ao SIEM naquele período?**

## O tempo nos logs

O carimbo de tempo (_timestamp_) é o campo mais importante de um log, porque toda investigação é uma **linha do tempo**. E é também o mais traiçoeiro.

- **Formatos diferentes:** `Dec 13 10:32:45` (syslog tradicional, sem ano e sem fuso), `2026-12-13T13:32:45Z` (ISO 8601 em UTC), `1797168765` (epoch). Os formatos estão explicados em [Dados, codificação e hashes](/computacao/dados-e-codificacao/).
- **Fusos horários:** um equipamento registra em horário de Brasília, outro em UTC. Sem converter tudo para uma mesma referência, a ordem dos eventos fica errada.
- **Relógios errados:** se o relógio de uma máquina estiver 7 minutos adiantado, os eventos dela parecem acontecer antes do que aconteceram. Por isso o NTP importa ([Modelos de camadas e protocolos](/redes/modelos-e-protocolos/)).
- **Hora do evento e hora da chegada:** um log pode ser gerado às 10h32 e chegar ao SIEM às 10h50, se o agente estava sem rede. Bons SIEMs guardam os dois: no Elastic, o `@timestamp` (quando o evento aconteceu) e o `event.ingested` (quando chegou).

:::tip[Regra de ouro]
Antes de comparar eventos de fontes diferentes, responda: **em que fuso está cada fonte? Os relógios estavam sincronizados? Estou olhando a hora do evento ou a hora da chegada?**
:::

## Campos e valores

Um log útil é formado por **campos**, cada um com um **nome** e um **valor**: `usuario=marina.costa`, `ip_origem=10.20.10.42`. Os campos permitem filtrar, contar e comparar. Quanto à organização desses campos, os logs se dividem em três tipos.

**Não estruturado:** texto livre, escrito para pessoas lerem.

```text
User marina.costa logged in from 10.20.10.42 using Kerberos at 09:05.
```

**Semiestruturado:** texto com um padrão reconhecível, como chave=valor, ou posições fixas.

```text
2026-12-13T12:05:41Z host=FS01 event=logon user=marina.costa src=10.20.10.42 auth=Kerberos
```

**Estruturado:** campos com nomes explícitos, num formato que programas leem sem ambiguidade, como JSON ou XML.

```json
{"@timestamp": "2026-12-13T12:05:41Z", "host": "FS01", "event": "logon",
 "user": "marina.costa", "source_ip": "10.20.10.42", "auth": "Kerberos"}
```

Os três dizem a mesma coisa. A diferença aparece quando você precisa responder "quantos logins cada usuário fez hoje?" em dez milhões de linhas: com o log estruturado, é uma consulta simples; com o texto livre, é preciso primeiro **extrair** os campos, e qualquer variação na frase quebra a extração.

## Do registro bruto ao dado útil: parsing, normalização e enriquecimento

Entre o log bruto e a consulta do analista, há três etapas:

1. **Parsing** (análise sintática): extrair os campos do texto. Para a linha do SSH `Failed password for invalid user admin from 203.0.113.77 port 52144`, o parser extrai `usuario=admin`, `ip=203.0.113.77`, `porta=52144`, `resultado=falha`. Normalmente com expressões regulares ([Programação para analistas](/nuvem-automacao/programacao/)) ou com parsers prontos do SIEM.
2. **Normalização:** dar o **mesmo nome** ao mesmo conceito, em todas as fontes. O firewall chama o IP de origem de `src`, o Windows de `IpAddress`, o SSH não chama de nada (está no meio da frase). Normalizado, todos viram, por exemplo, `source.ip`. Esquemas comuns de normalização são o **ECS** (_Elastic Common Schema_), o **ASIM** (do Microsoft Sentinel) e o **OCSF** (padrão aberto).
3. **Enriquecimento:** acrescentar contexto que o log original não tem: de quem é o computador `10.20.10.42` (a Marina, do financeiro), em que país está o IP `203.0.113.77`, a qual empresa ele pertence, se aparece numa lista de indicadores maliciosos.

O próximo capítulo, [Do log ao alerta](/logs/do-log-ao-alerta/), mostra essas etapas funcionando juntas e como elas permitem a **correlação**: ligar eventos de fontes diferentes.

:::caution[O parser também erra]
Se o parser extrair o campo errado, toda consulta construída sobre ele estará errada, sem nenhum aviso. Um exemplo clássico: um equipamento que muda o formato da linha depois de uma atualização, e o campo `usuario` passa a vir vazio. Quando um resultado parecer estranho, volte ao **log bruto** e confira.
:::

## Evento, alerta e incidente

Três palavras que o dia a dia de um SOC usa o tempo todo, e que não são sinônimos:

| Termo | Definição | Exemplo na Hanabi Pay | Quantidade típica |
|---|---|---|---|
| **Evento** | Qualquer ocorrência observável num sistema ou rede | A Marina fez login; o firewall bloqueou uma conexão | Milhões por dia |
| **Alerta** | Uma notificação gerada quando eventos atendem a uma regra que merece atenção humana | "Mais de 20 falhas de login em 5 minutos na conta `marina.costa`" | Dezenas ou centenas por dia |
| **Incidente** | Uma ocorrência que **de fato** compromete ou ameaça de forma iminente a confidencialidade, a integridade ou a disponibilidade, ou que viola políticas de segurança | A conta da Marina foi usada por um atacante para desviar pagamentos | Poucos por mês, idealmente |

A definição de incidente segue o NIST. Dois cuidados:

- **Nem todo alerta é incidente.** A maioria dos alertas, depois de analisada, revela atividade legítima ou um erro da regra. Decidir isso é a **triagem** ([Metodologia de investigação](/investigacao/metodologia/)).
- **Nem todo incidente começa com um alerta.** Muitos são descobertos por um usuário que estranhou algo, por um parceiro que avisou, ou numa caçada proativa ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)).

## Desmontando um log de firewall

Chegou a hora de aplicar tudo isso a um registro real de formato comum. Esta linha veio de um firewall qualquer:

```text
Dec 13 10:32:45 firewall-01 action=deny src=192.168.1.25 dst=203.0.113.10 sport=52143 dport=443 proto=TCP
```

*(Registro fictício. `192.168.1.25` é um endereço privado e `203.0.113.10` é um endereço reservado para documentação.)*

### Passo 1: campo por campo

| Campo | Valor | Significado | Cuidado |
|---|---|---|---|
| (data e hora) | `Dec 13 10:32:45` | 13 de dezembro, 10h32min45s | **Sem ano e sem fuso.** O ano se deduz pela data de coleta; o fuso depende da configuração do equipamento |
| (equipamento) | `firewall-01` | Nome do equipamento que registrou | Diz **onde** a decisão foi tomada, não onde está o usuário |
| `action` | `deny` | A conexão foi **bloqueada** | Alguns firewalls distinguem `deny` (descarta em silêncio) de `reject` (avisa a origem); o significado exato depende do fabricante |
| `src` | `192.168.1.25` | IP de **origem**: quem tentou iniciar a conexão | Endereço **privado**: a origem está **dentro** da rede ([Redes do zero](/redes/redes-do-zero/)) |
| `dst` | `203.0.113.10` | IP de **destino** | Endereço público, **fora** da rede |
| `sport` | `52143` | Porta de origem | Porta alta e temporária: típica de um **cliente** |
| `dport` | `443` | Porta de destino | Porta do HTTPS, ou de qualquer coisa que use a 443 |
| `proto` | `TCP` | Protocolo de transporte | Uma tentativa de conexão TCP ([Modelos de camadas e protocolos](/redes/modelos-e-protocolos/)) |

### Passo 2: reconstruir o evento em palavras

> Em 13 de dezembro, às 10h32min45s no horário configurado no equipamento, o firewall `firewall-01` **bloqueou** uma tentativa de conexão TCP iniciada pelo dispositivo interno `192.168.1.25`, a partir da porta temporária 52143, com destino ao endereço externo `203.0.113.10`, na porta 443, normalmente usada por HTTPS.

Escrever o evento em palavras, sem acrescentar nada, é um exercício poderoso. Repare no que **não** está na frase: usuário, programa, site, intenção.

### Passo 3: o que se pode concluir

- Um dispositivo da rede interna tentou abrir uma conexão de saída para um endereço externo na porta 443.
- A política do firewall **impediu** essa conexão, pelo menos neste equipamento e neste instante.
- Como a ação foi um bloqueio, **essa** conexão não chegou ao destino.

### Passo 4: o que não se pode concluir

| Tentação | Por que não se pode concluir |
|---|---|
| "Houve uma tentativa de intrusão" | A origem é **interna** e o destino é **externo**: é uma conexão **de saída**. Um bloqueio mostra que a regra funcionou, não que alguém tentou invadir |
| "O computador está infectado" | Muitas coisas legítimas tentam sair: um programa que ignora o proxy, um atualizador, uma extensão do navegador, um aplicativo instalado pelo usuário |
| "O destino é malicioso" | Nada no registro diz o que é `203.0.113.10`. Pode ser uma CDN compartilhada por milhares de sites |
| "Foi a Fulana" | O registro mostra um **endereço IP**, não uma pessoa, nem mesmo um computador: com DHCP, o mesmo IP pode ter sido de outra máquina naquele horário |
| "A conexão foi impedida, então não houve comunicação" | O mesmo programa pode ter tentado outro caminho (outra porta, o proxy, outro destino) que foi **permitido**. Um único registro não mostra isso |
| "Foi só uma vez" | Este é **um** registro. Pode haver centenas iguais antes e depois |

A lição, que vale para todo log: **um bloqueio não é uma tentativa de intrusão, e uma permissão não é um ataque bem-sucedido.** Uma linha com `action=allow` mostraria que a conexão foi permitida, mas não o que trafegou dentro dela, nem se o servidor respondeu, nem se algo malicioso aconteceu.

### Passo 5: as próximas perguntas, e onde respondê-las

| Pergunta | Onde procurar |
|---|---|
| Qual computador tinha o IP `192.168.1.25` às 10h32? | Logs do servidor DHCP; inventário do EDR |
| Qual programa tentou a conexão? E com qual usuário? | EDR ou Sysmon (evento 3, conexão de rede) na máquina identificada |
| Que nome foi resolvido para `203.0.113.10`? | Logs de DNS, minutos antes |
| O que é `203.0.113.10`? | RDAP, ASN, reputação, certificados ([Segurança de rede](/redes/seguranca-de-rede/)) |
| Isso se repete? Com que frequência? | Contar registros iguais no SIEM ao longo de horas e dias |
| Outras máquinas tentam o mesmo destino? | Buscar o `dst` em todos os registros do firewall |
| Algum caminho alternativo foi permitido? | Logs do proxy e registros `allow` da mesma origem no mesmo período |

Cada resposta pode mudar a hipótese. Se o programa for o atualizador de um software corporativo instalado em todas as estações, a conclusão é "regra de firewall a ajustar". Se for um executável desconhecido em `AppData`, que tenta o mesmo destino a cada cinco minutos, a investigação muda de patamar.

### O mesmo registro na Hanabi Pay

Na Hanabi Pay, você já viu esse registro em [A jornada de uma requisição](/redes/jornada-de-uma-requisicao/):

```text
Dec 13 10:32:45 FW01 action=deny src=10.20.10.42 dst=203.0.113.10 sport=52143 dport=443 proto=TCP
```

Conhecer o ambiente responde de imediato algumas perguntas: `10.20.10.42` está na faixa das estações, e pela regra do ambiente as estações só navegam pelo proxy. Então já se sabe que **algum programa na estação tentou sair sem passar pelo proxy**. O `FW01` registra em horário de Brasília, ou seja, 13h32min45s em UTC. Falta descobrir qual computador tinha o IP naquele momento (os registros de DHCP mostram a `HNB-WS-042`, da Marina) e qual programa fez a tentativa. É assim que o contexto transforma uma linha genérica numa pergunta precisa.

## Outros dois registros para comparar

**Uma conexão vinda da internet, bloqueada:**

```text
Dec 13 03:12:08 FW01 action=deny src=203.0.113.77 dst=198.51.100.10 sport=61022 dport=3389 proto=TCP
```

Alguém na internet tentou conectar ao IP público da Hanabi Pay na porta 3389 (RDP), e o firewall bloqueou. Robôs varrem a internet inteira atrás de RDP exposto o dia todo, então um registro desses é **ruído de fundo**, e não um ataque direcionado. Ele vira interessante se houver milhares de tentativas, se o mesmo IP tentar outras portas, ou se aparecer um `allow` para a mesma porta, porque isso indicaria um RDP exposto que não deveria existir.

**Uma conexão permitida:**

```text
Dec 13 10:32:45 FW01 action=allow src=10.20.20.5 dst=203.0.113.10 sport=40877 dport=443 proto=TCP nat_src=198.51.100.10 nat_sport=40211
```

O proxy (`10.20.20.5`) abriu uma conexão para o mesmo destino, e ela foi permitida, com tradução NAT. **Isso prova** que a conexão foi autorizada pela política e que saiu para a internet com o IP público `198.51.100.10`. **Não prova** que a conexão se completou, o que trafegou, nem quem a pediu ao proxy: para isso, o log do proxy.

## Os limites da evidência

Todo log tem limites. Antes de apoiar uma conclusão num registro, pergunte:

- **Completude:** o sistema registra esse tipo de evento? Estava configurado para isso? A coleta estava funcionando? Os logs daquele dia ainda existem, ou já giraram?
- **Integridade:** alguém pode ter apagado ou alterado os registros? Há lacunas no tempo? (Logs enviados em tempo real para um SIEM protegido são muito mais confiáveis que os locais.)
- **Exatidão:** o relógio estava certo? O parser extraiu os campos corretamente?
- **Ponto de vista:** o que esse sistema consegue ver? O firewall não vê o usuário; o proxy não vê o conteúdo cifrado; o EDR não vê o que acontece na rede entre outras máquinas.
- **Interpretação:** o significado de cada campo e valor é o que eu penso? (`deny` e `drop` significam a mesma coisa nesse fabricante?)

Essas perguntas são a versão para logs do que você viu em [Pensar como investigador](/comece-aqui/pensar-como-investigador/): separar o **observado** do **suposto** e declarar o que falta.

## Na prática: um primeiro contato com logs na linha de comando

**Problema:** você recebeu um arquivo `fw01.log` com um dia inteiro de registros do firewall e quer saber quais destinos externos mais receberam bloqueios a partir das estações.

```bash
grep 'action=deny' fw01.log | grep 'src=10\.20\.10\.' | grep -o 'dst=[0-9.]*' | sort | uniq -c | sort -rn | head -5
```

Cada `|` passa o resultado de um comando para o próximo ([Sistemas operacionais](/computacao/sistemas-operacionais/)). Em etapas:

| Etapa | O que faz |
|---|---|
| `grep 'action=deny' fw01.log` | Mantém só as linhas de bloqueio |
| `grep 'src=10\.20\.10\.'` | ...cuja origem está na rede das estações. A barra antes do ponto faz o ponto valer como ponto mesmo, e não como "qualquer caractere" |
| `grep -o 'dst=[0-9.]*'` | Extrai **só** o trecho `dst=...` de cada linha (`-o` = mostrar apenas o que casou) |
| `sort` | Ordena, deixando os destinos iguais lado a lado |
| `uniq -c` | Junta as linhas iguais vizinhas e conta quantas são (`-c`) |
| `sort -rn` | Ordena pela contagem, numericamente (`-n`), da maior para a menor (`-r`) |
| `head -5` | Mostra só os 5 primeiros |

Saída de exemplo:

```text
    288 dst=192.0.2.200
     41 dst=203.0.113.10
      7 dst=203.0.113.55
      3 dst=198.51.100.99
      1 dst=192.0.2.14
```

**Interpretação:** 288 bloqueios para `192.0.2.200` num só dia se destacam. O próximo passo é ver **quais** estações tentam esse destino e **em que horários**. Se forem tentativas regulares, a cada cinco minutos, de uma única estação, o padrão lembra o beaconing que você viu em [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/).

**Limitações:** esse método funciona para um arquivo, mas não para milhões de linhas de várias fontes, e depende de o formato da linha ser sempre igual. Para isso existem o SIEM e as linguagens de consulta ([Linguagens de consulta](/deteccao/linguagens-de-consulta/)). Saber fazer à mão, porém, ajuda a entender o que o SIEM faz por você.

## Exercícios

1. Qual a diferença entre evento, log e telemetria? Dê um exemplo de cada na Hanabi Pay.
2. Escreva em palavras, sem acrescentar nada, o evento: `Dec 13 22:47:03 FW01 action=allow src=10.20.20.30 dst=192.0.2.200 sport=50112 dport=443 proto=TCP`. Usando o ambiente da Hanabi Pay, o que chama a atenção?
3. Um colega diz: "o firewall bloqueou 5.000 conexões vindas da internet hoje, estamos sob ataque". O que você perguntaria antes de concordar?
4. Por que logs centralizados num SIEM são mais confiáveis numa investigação do que os logs locais de um servidor comprometido?
5. Um log mostra `2026-12-13T13:32:45Z` e outro `Dec 13 10:32:45`. Em que condição os dois descrevem o mesmo instante?
6. Na Hanabi Pay, uma busca no SIEM por eventos da estação `HNB-WS-042` entre 2h e 4h não retorna nada. Liste três explicações diferentes de "nada aconteceu".

<details>
<summary>Respostas comentadas</summary>

1. Evento é algo que aconteceu (a Marina fez login); log é a anotação desse evento por um sistema (o 4624 gravado no `FS01`); telemetria é o fluxo contínuo de dados detalhados enviado por um agente (o Defender for Endpoint registrando cada processo e conexão da estação dela).
2. "Em 13 de dezembro, às 22h47min03s no horário do equipamento, o `FW01` **permitiu** uma conexão TCP iniciada por `10.20.20.30`, porta 50112, para o endereço externo `192.0.2.200`, porta 443." O que chama a atenção: `10.20.20.30` é o **servidor de arquivos** `FS01`. Servidores de arquivos não costumam iniciar conexões para a internet, ainda mais às 22h47. É preciso saber qual processo fez isso e o que é `192.0.2.200`. Também chama a atenção que a regra do firewall tenha **permitido** a conexão.
3. Para quais portas e serviços? De quantas origens diferentes? Algum foi permitido? Isso é diferente do volume de um dia normal? Conexões bloqueadas vindas da internet são ruído de fundo constante: o firewall está fazendo o trabalho dele. O que importaria seriam conexões **permitidas** inesperadas, ou um padrão direcionado.
4. Porque um atacante com controle do servidor pode apagar ou alterar os logs locais, enquanto os registros já enviados em tempo real ao SIEM ficam fora do alcance dele, se o SIEM for bem protegido. A centralização também permite comparar com outras fontes e notar lacunas.
5. Quando o equipamento que escreveu `Dec 13 10:32:45` registra no horário de Brasília (UTC−3) e o ano é 2026. É preciso confirmar o fuso configurado no equipamento antes de assumir isso.
6. Exemplos: a estação estava **desligada** ou fora da rede; o agente de coleta estava **parado** ou sem comunicação; os eventos foram gerados mas **chegaram atrasados** e estão com outra hora de ingestão; o IP ou o nome da máquina mudou e a busca usou o identificador errado; os eventos que interessam não são **registrados** com a configuração atual; ou os logs foram **apagados** antes do envio.

</details>

## Fontes

- NIST. [SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final), 2006, e o rascunho [SP 800-92 Rev. 1](https://csrc.nist.gov/pubs/sp/800/92/r1/ipd).
- NIST. [SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), 2025, e [glossário do CSRC: incident](https://csrc.nist.gov/glossary/term/incident) e [event](https://csrc.nist.gov/glossary/term/event).
- CISA, ASD e parceiros. [Best Practices for Event Logging and Threat Detection](https://www.cisa.gov/resources-tools/resources/best-practices-event-logging-and-threat-detection), 2024.
- IETF. [RFC 5424: The Syslog Protocol](https://www.rfc-editor.org/rfc/rfc5424) e [RFC 3164: The BSD syslog Protocol](https://www.rfc-editor.org/rfc/rfc3164).
- Elastic. [Elastic Common Schema (ECS) Reference](https://www.elastic.co/docs/reference/ecs); OCSF. [Open Cybersecurity Schema Framework](https://schema.ocsf.io/); Microsoft Learn. [Advanced Security Information Model (ASIM)](https://learn.microsoft.com/azure/sentinel/normalization).
- MITRE ATT&CK. [T1070 Indicator Removal](https://attack.mitre.org/techniques/T1070/).
- GNU. [grep](https://www.gnu.org/software/grep/manual/) e [Coreutils: sort, uniq, head](https://www.gnu.org/software/coreutils/manual/).
