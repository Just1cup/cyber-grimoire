---
title: Pacotes e análise de tráfego
description: "Como observar o que realmente trafega na rede: o que é um pacote e uma captura (PCAP), como as ferramentas enxergam o tráfego e quais são os limites dessa visão. Depois, a prática em degraus, de um único pacote a sessões inteiras, com Wireshark, tcpdump, TShark e Zeek, até reconhecer anomalias e atividade maliciosa."
nivel: intermediario
prerequisitos:
  - redes/jornada-de-uma-requisicao
  - computacao/dados-e-codificacao
sidebar:
  order: 4
---

**Em poucas palavras:** logs contam o que um sistema **decidiu registrar**; uma captura de pacotes mostra **o que de fato passou pelo fio**. Analisar tráfego é abrir os envelopes da rede, camada por camada, para responder perguntas como "quem falou com quem, quando, quanto e como". Este capítulo constrói essa habilidade em degraus: primeiro os conceitos (pacote, captura, PCAP, pontos de observação e limites), depois um pacote fictício dissecado campo a campo, depois sequências e sessões e, só então, as ferramentas (Wireshark, tcpdump, TShark e Zeek), os filtros e a diferença entre tráfego normal, anômalo e malicioso.

## Por que olhar pacotes

Imagine investigar um acidente de trânsito. Os depoimentos (os **logs**) dizem o que cada pessoa notou e decidiu contar. A gravação da câmera (a **captura**) mostra o que aconteceu, sem opinião, mas só no trecho que ela filmou.

Profissionais de segurança capturam e analisam tráfego para:

- **Confirmar o que os logs sugerem:** o alerta diz "possível comunicação com servidor malicioso"; os pacotes mostram se a conexão se completou e quanto foi transferido.
- **Ver o que nenhum log registrou:** um protocolo incomum, um dado escondido numa consulta DNS, um programa que não gera logs.
- **Entender um protocolo ou uma ferramenta:** ver, byte a byte, como um malware se comunica para escrever uma detecção.
- **Resolver problemas de rede**, que muitas vezes parecem incidentes de segurança e não são.

## Conceitos antes das ferramentas

### Pacote, quadro, segmento e datagrama

Você já viu no capítulo [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/) que cada camada tem a sua unidade: **quadro** (enlace), **pacote** (rede), **segmento** (TCP) ou **datagrama** (UDP). Numa captura, cada item gravado é um **quadro** completo, como passou pela interface, com todos os cabeçalhos encaixados uns dentro dos outros. As ferramentas desmontam esse quadro e mostram cada camada separadamente.

### Cabeçalho e carga útil

Cada camada tem um **cabeçalho** (informações de controle: endereços, portas, flags) e uma **carga útil** (_payload_), o conteúdo transportado. A carga útil de uma camada é o cabeçalho e os dados da camada de cima. A carga útil "final", da aplicação, é o que o usuário de fato enviou: o pedido HTTP, a consulta DNS, o arquivo.

### Tráfego e fluxo

**Tráfego** é o conjunto de pacotes que passa por um ponto da rede. Um **fluxo** (_flow_) é o conjunto de pacotes de uma mesma conversa, identificado pela 5-tupla (IPs, portas e protocolo). Muitas ferramentas trabalham com fluxos, e não com pacotes, porque é muito mais leve guardar "a estação X falou com Y por 4 minutos e trocou 2 MB" do que cada um dos milhares de pacotes.

### Captura: como uma ferramenta "vê" a rede

Para capturar, um programa pede ao sistema operacional uma cópia de cada quadro que passa por uma interface de rede. No Linux e no macOS isso é feito pela biblioteca **libpcap**; no Windows, pelo **Npcap**. Normalmente, a placa de rede descarta os quadros que não são para ela; no **modo promíscuo**, ela entrega todos os que chegam até ela.

O ponto crucial é **onde** você captura, porque só se vê o tráfego que passa por ali:

| Ponto de captura | Como funciona | O que se vê |
|---|---|---|
| **No próprio computador** | A ferramenta roda na máquina e captura da interface dela | Só o tráfego daquela máquina |
| **Porta espelhada** (SPAN, _Switched Port Analyzer_) | O switch copia o tráfego de outras portas ou VLANs para a porta onde está o sensor | O tráfego escolhido, se o switch der conta de copiar tudo |
| **TAP** (_Test Access Point_) | Um equipamento físico colocado no cabo copia tudo o que passa | Tudo o que passa naquele cabo, sem perdas |
| **Na nuvem** | Recursos como _VPC Traffic Mirroring_ (AWS) copiam o tráfego de máquinas virtuais | O tráfego das máquinas espelhadas |

Um switch moderno entrega a cada porta só os quadros destinados a ela. Por isso, ligar um notebook com Wireshark numa porta qualquer **não** mostra o tráfego dos outros computadores: é preciso um SPAN, um TAP ou capturar na própria máquina.

Na Hanabi Pay, o sensor **Zeek** recebe uma cópia do tráfego que passa entre o firewall e o proxy e servidores, na saída para a internet. Ele **não** vê o tráfego entre duas estações, nem entre estações e servidores dentro da mesma VLAN.

### PCAP: o arquivo da captura

As capturas são gravadas em arquivos nos formatos **PCAP** (_packet capture_, o formato clássico da libpcap) ou **PCAPNG** (_PCAP Next Generation_, padrão atual do Wireshark, que guarda também comentários, várias interfaces e mais metadados). Os dois guardam, para cada quadro, o **horário da captura**, o **tamanho** e os **bytes**.

Um PCAP é evidência: deve ser guardado com o hash calculado e com registro de quem o coletou ([Metodologia de investigação](/investigacao/metodologia/)). E pode conter dados sensíveis, como senhas que trafeguem sem criptografia, conteúdo de e-mails e dados pessoais, por isso deve ser tratado com o mesmo cuidado que os sistemas de onde veio.

### O que uma captura mostra e o que ela não mostra

| Mostra | Não mostra |
|---|---|
| IPs, portas, protocolos, horários e tamanhos | **O conteúdo cifrado** (HTTPS, SSH, SMB3 com criptografia): vê-se que houve troca, não o que foi trocado |
| O conteúdo dos protocolos sem criptografia (DNS, HTTP, partes do TLS como o SNI) | **Qual programa ou usuário** gerou o tráfego: isso fica no computador (EDR, logs do sistema) |
| A sequência e o ritmo da conversa | **O tráfego que não passou pelo ponto de captura** |
| Falhas, retransmissões e conexões recusadas | **Os pacotes perdidos pela própria captura**, quando o sensor não deu conta do volume |

Capturar tudo, o tempo todo, é caro: um link de 1 Gbit/s cheio gera cerca de 10 TB por dia. Por isso, na maioria das empresas, o tráfego completo é guardado por pouco tempo, ou só em pontos críticos, e o que fica por meses são os **metadados** de cada conexão, como os logs do Zeek.

## Degrau 1: entender a comunicação

Antes de abrir uma ferramenta, descreva a conversa em palavras, como você fez em [A jornada de uma requisição](/redes/jornada-de-uma-requisicao/):

> O servidor `SRV-API01` (`10.20.20.60`) consulta, por HTTP, um serviço interno de cotações em `10.20.20.40`, na porta 8080, pedindo o recurso `/cotacao?moeda=USD`.

Quem é o cliente? Quem é o servidor? Que protocolo de transporte? O que se espera ver? Essas perguntas guiam a análise. Uma captura sem pergunta é só um monte de bytes.

## Degrau 2: um único pacote

Este é o primeiro pacote com dados dessa conversa, o pedido HTTP, dissecado camada por camada.

*(Pacote fictício, mas consistente: os campos, tamanhos e valores seguem os padrões dos protocolos.)*

```text
┌────────────────────────── Quadro Ethernet (14 bytes de cabeçalho) ──────────────────────────┐
│ MAC destino: bc:24:11:00:20:40   MAC origem: bc:24:11:00:20:60   EtherType: 0x0800 (IPv4)    │
│ ┌──────────────────────────── Pacote IPv4 (20 bytes de cabeçalho) ───────────────────────┐  │
│ │ Versão 4 · Tamanho total 140 · TTL 64 · Protocolo 6 (TCP)                               │  │
│ │ Origem 10.20.20.60  →  Destino 10.20.20.40                                              │  │
│ │ ┌──────────────────────── Segmento TCP (20 bytes de cabeçalho) ───────────────────────┐ │  │
│ │ │ Porta origem 45210 → Porta destino 8080                                              │ │  │
│ │ │ Seq 1001 · Ack 5001 · Flags [PSH, ACK] · Janela 502                                  │ │  │
│ │ │ ┌──────────────────── Carga útil: HTTP (100 bytes) ──────────────────────────────┐  │ │  │
│ │ │ │ GET /cotacao?moeda=USD HTTP/1.1                                                 │  │ │  │
│ │ │ │ Host: 10.20.20.40:8080                                                          │  │ │  │
│ │ │ │ User-Agent: hanabi-api/2.4                                                      │  │ │  │
│ │ │ │ Accept: */*                                                                     │  │ │  │
│ │ │ └─────────────────────────────────────────────────────────────────────────────────┘  │ │  │
│ │ └──────────────────────────────────────────────────────────────────────────────────────┘ │  │
│ └─────────────────────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

Os números de sequência foram simplificados (o Wireshark, por padrão, também mostra números **relativos**, começando em 0 ou 1, para facilitar a leitura).

O mesmo pacote como tabela:

| Camada | Campo | Valor | O que significa |
|---|---|---|---|
| Enlace | MAC de origem e destino | `bc:24:11:00:20:60` → `bc:24:11:00:20:40` | Os dois servidores estão na mesma rede local, então o quadro vai direto, sem gateway |
| Enlace | EtherType | `0x0800` | Dentro há um pacote IPv4 |
| Rede | IP de origem e destino | `10.20.20.60` → `10.20.20.40` | `SRV-API01` falando com `SQL01` |
| Rede | TTL | 64 | Valor inicial típico do Linux, sem roteadores no caminho |
| Rede | Protocolo | 6 | TCP |
| Rede | Tamanho total | 140 bytes | 20 (IP) + 20 (TCP) + 100 (HTTP) |
| Transporte | Portas | 45210 → 8080 | Porta temporária do cliente para o serviço na 8080 |
| Transporte | Flags | PSH, ACK | Há dados para entregar à aplicação (PSH), e o segmento confirma o que já recebeu (ACK) |
| Aplicação | Método e caminho | `GET /cotacao?moeda=USD` | O pedido em si |
| Aplicação | User-Agent | `hanabi-api/2.4` | O cliente se identifica como a API da empresa |

**O que esse pacote prova:** que, naquele instante, `10.20.20.60` enviou um pedido HTTP sem criptografia para `10.20.20.40:8080`. **O que ele não prova:** que o serviço respondeu, nem qual processo dentro do `SRV-API01` montou o pedido.

## Degrau 3: uma sequência de pacotes

Um pacote isolado raramente basta. A mesma conversa, como uma lista de pacotes (o formato que o Wireshark mostra na tela principal):

```text
 Nº  Tempo     Origem         Destino        Proto  Tam  Info
  1  0.000000  10.20.20.60    10.20.20.40    TCP     74  45210 → 8080 [SYN] Seq=0
  2  0.000210  10.20.20.40    10.20.20.60    TCP     74  8080 → 45210 [SYN, ACK] Seq=0 Ack=1
  3  0.000260  10.20.20.60    10.20.20.40    TCP     66  45210 → 8080 [ACK] Seq=1 Ack=1
  4  0.000390  10.20.20.60    10.20.20.40    HTTP   166  GET /cotacao?moeda=USD HTTP/1.1
  5  0.000600  10.20.20.40    10.20.20.60    TCP     66  8080 → 45210 [ACK] Seq=1 Ack=101
  6  0.004100  10.20.20.40    10.20.20.60    HTTP   179  HTTP/1.1 200 OK  (application/json)
  7  0.004150  10.20.20.60    10.20.20.40    TCP     66  45210 → 8080 [ACK] Seq=101 Ack=114
  8  0.004300  10.20.20.60    10.20.20.40    TCP     66  45210 → 8080 [FIN, ACK]
  9  0.004500  10.20.20.40    10.20.20.60    TCP     66  8080 → 45210 [FIN, ACK]
 10  0.004520  10.20.20.60    10.20.20.40    TCP     66  45210 → 8080 [ACK]
```

*(Captura fictícia. Os tamanhos de quadro incluem as opções TCP, por isso são um pouco maiores que no pacote simplificado acima.)*

Lendo em blocos:

- **1 a 3:** aperto de mão TCP. A conexão foi aceita.
- **4 e 5:** o pedido e a confirmação de recebimento.
- **6 e 7:** a resposta `200 OK`, em JSON, chega em cerca de 4 milissegundos, e é confirmada.
- **8 a 10:** encerramento educado, com FIN dos dois lados.

Repare no `Ack=101` do pacote 5: o servidor confirma ter recebido 100 bytes de dados (do byte 1 ao 100) e espera o byte 101 em seguida. É assim que o TCP garante que nada se perdeu.

## Degrau 4: a sessão inteira

Para ler a conversa como texto, o Wireshark junta todos os segmentos de uma conexão TCP em **Analisar → Seguir → Fluxo TCP** (_Follow TCP Stream_). O resultado, para essa conexão:

```http
GET /cotacao?moeda=USD HTTP/1.1
Host: 10.20.20.40:8080
User-Agent: hanabi-api/2.4
Accept: */*

HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 42

{"moeda":"USD","compra":5.41,"venda":5.43}
```

Em vermelho, o que o cliente enviou; em azul, o que o servidor respondeu. Para conversas cifradas (HTTPS), o fluxo mostra só bytes ilegíveis, a menos que você tenha as chaves de sessão, o que só acontece em laboratório ou com proxies de inspeção.

## Degrau 5: as ferramentas de captura

### Wireshark

O **Wireshark** é o analisador de pacotes gráfico mais usado do mundo, gratuito e de código aberto. A tela tem três painéis: a **lista de pacotes**, os **detalhes** do pacote selecionado (camada por camada, como a tabela do degrau 2) e os **bytes** em hexadecimal. Ele reconhece milhares de protocolos e mostra cada campo com nome.

Recursos que você vai usar sempre:

- **Estatísticas → Conversas** (_Conversations_): quem falou com quem e quanto. O melhor ponto de partida numa captura desconhecida.
- **Estatísticas → Hierarquia de protocolos**: quanto de cada protocolo há na captura.
- **Arquivo → Exportar objetos → HTTP**: extrai arquivos transferidos por HTTP sem criptografia. Cuidado: podem ser malware.
- **Seguir fluxo TCP/UDP**: a conversa completa como texto.

### tcpdump

O **tcpdump** é o capturador de linha de comando dos sistemas Unix. Ele é leve, existe em quase todo servidor e é a forma comum de capturar em máquinas sem interface gráfica.

**Problema:** capturar o tráfego HTTPS do `SRV-API01` por alguns segundos, para análise posterior.

```bash
sudo tcpdump -i ens18 -nn -s 0 -w /tmp/api-443.pcap 'tcp port 443'
```

| Parte | Significado |
|---|---|
| `sudo` | Capturar exige privilégio de administrador |
| `-i ens18` | Interface onde capturar (veja o nome com `ip -brief address`) |
| `-nn` | Não traduzir IPs em nomes nem portas em serviços. É mais rápido e não gera consultas DNS durante a captura |
| `-s 0` | Capturar o pacote inteiro (nas versões atuais, já é o padrão) |
| `-w /tmp/api-443.pcap` | Gravar num arquivo PCAP, em vez de mostrar na tela |
| `'tcp port 443'` | **Filtro de captura** (sintaxe BPF): só grava TCP de ou para a porta 443 |

Interrompa com `Ctrl+C`. Para ler o arquivo depois, ou ver na tela sem gravar:

```bash
tcpdump -nn -r /tmp/api-443.pcap -c 3
```

`-r` lê de um arquivo, e `-c 3` para depois de 3 pacotes. Saída de exemplo:

```text
13:40:02.118204 IP 10.20.20.60.51834 > 203.0.113.25.443: Flags [S], seq 2840173361, win 64240, options [mss 1460,sackOK,TS val 912 ecr 0,nop,wscale 7], length 0
13:40:02.131877 IP 203.0.113.25.443 > 10.20.20.60.51834: Flags [S.], seq 1129941710, ack 2840173362, win 65160, options [mss 1460,sackOK,TS val 551 ecr 912,nop,wscale 7], length 0
13:40:02.131925 IP 10.20.20.60.51834 > 203.0.113.25.443: Flags [.], ack 1, win 502, options [nop,nop,TS val 925 ecr 551], length 0
```

**Como ler uma linha do tcpdump:** horário, protocolo (`IP`), origem com a porta depois do último ponto (`10.20.20.60.51834`), destino (`203.0.113.25.443`), flags e detalhes. As flags aparecem abreviadas: `[S]` = SYN, `[S.]` = SYN-ACK (o ponto significa ACK), `[.]` = só ACK, `[P.]` = PSH-ACK, `[F.]` = FIN-ACK, `[R]` = RST. O `length 0` indica que o segmento não leva dados, só controle.

**Interpretação:** é o aperto de mão do `SRV-API01` com um servidor externo na porta 443, que respondeu em cerca de 14 milissegundos. Se esse servidor fosse o provedor de pagamentos que a API usa, é tráfego esperado; se fosse um IP desconhecido, seria o começo de uma investigação.

**Cuidados:** capturar em produção consome disco rapidamente. Use filtros, limite o tempo ou use `-C` e `-W` para girar arquivos. E o PCAP gravado contém dados sensíveis: apague-o ou guarde-o como evidência, nunca o deixe esquecido em `/tmp`.

### TShark

O **TShark** é o Wireshark em linha de comando: entende os mesmos protocolos e aceita os mesmos filtros de exibição. É ideal para extrair campos de capturas grandes ou automatizar análises.

**Problema:** listar, de uma captura, o nome de cada site acessado por HTTPS (o SNI), com horário e destino.

```bash
tshark -r captura.pcapng -Y "tls.handshake.type == 1" \
  -T fields -e frame.time -e ip.dst -e tls.handshake.extensions_server_name
```

| Parte | Significado |
|---|---|
| `-r captura.pcapng` | Lê a captura do arquivo |
| `-Y "tls.handshake.type == 1"` | **Filtro de exibição**: só as mensagens _ClientHello_ do TLS (tipo 1), que carregam o SNI |
| `-T fields` | Saída como colunas de campos, em vez do resumo padrão |
| `-e campo` | Cada campo a extrair: horário, IP de destino e nome do servidor |
| `\` | Continua o comando na linha seguinte |

Saída de exemplo:

```text
Dec 13, 2026 13:32:45.130542000 UTC	203.0.113.10	www.fornecedor.example
Dec 13, 2026 13:32:46.004118000 UTC	203.0.113.11	cdn.fornecedor.example
Dec 13, 2026 13:41:12.771005000 UTC	192.0.2.200	k3x9q2.example
```

A terceira linha, um nome com aparência aleatória, é o tipo de coisa que vale pesquisar ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)).

## Degrau 6: filtros básicos

Existem **dois tipos de filtro**, com sintaxes diferentes. Confundi-los é um erro muito comum.

| | Filtro de captura | Filtro de exibição |
|---|---|---|
| Quando age | **Antes** de gravar: o que não passa é descartado para sempre | **Depois**: esconde pacotes da tela, mas eles continuam no arquivo |
| Sintaxe | BPF (_Berkeley Packet Filter_), a mesma do tcpdump | Própria do Wireshark, com nomes de campos |
| Exemplo | `tcp port 443` | `tcp.port == 443` |
| Quem usa | tcpdump, Wireshark (no início da captura), Zeek | Wireshark, TShark (`-Y`) |

Filtros de captura comuns (BPF):

```text
host 10.20.10.42                  # tudo de ou para a estação da Marina
net 10.20.20.0/24                 # tudo de ou para a rede dos servidores
tcp port 445                      # SMB
udp port 53                       # DNS sobre UDP
not port 22                       # tudo, menos SSH (útil quando você está conectado por SSH)
```

Filtros de exibição úteis (Wireshark e TShark):

```text
ip.addr == 10.20.10.42                           # o IP como origem ou destino
dns                                              # só DNS
http.request.method == "POST"                    # pedidos POST
tls.handshake.type == 1                          # Client Hello: mostra o SNI de cada conexão TLS
tls.handshake.extensions_server_name contains "exemplo"
dns.qry.name.len > 50                            # nomes de consulta muito longos
tcp.flags.syn == 1 && tcp.flags.ack == 0         # pedidos de conexão (início de conexões e varreduras)
tcp.flags.reset == 1                             # conexões recusadas ou interrompidas
```

:::caution
Um filtro como `tcp.port == 443 and http` quase nunca retorna nada: o HTTP sobre a porta 443 está cifrado dentro do TLS. Para tráfego cifrado, analise os metadados: SNI, certificado, impressões digitais do cliente TLS (JA3/JA4), tamanho e periodicidade dos fluxos.
:::

## Degrau 7: conhecer o tráfego legítimo

Só dá para reconhecer o anormal quem conhece o normal. Na Hanabi Pay, uma manhã comum na saída para a internet tem:

| Tráfego | Por que é normal |
|---|---|
| Muitas consultas DNS do `PROXY01` e dos `DC01`/`DC02` | O proxy resolve os sites; os DCs encaminham consultas externas |
| HTTPS do `PROXY01` para centenas de domínios | Navegação dos funcionários, sempre pelo proxy |
| HTTPS das estações para domínios da Microsoft | Microsoft 365, Teams e atualizações, liberados diretamente por desempenho |
| HTTPS do `SRV-API01` para o provedor de pagamentos | Função da API |
| NTP dos DCs para servidores públicos de hora | Sincronização de relógio |

Também é normal ver **pacotes perdidos e retransmitidos**, **RSTs** de sites que encerram conexões ociosas e **picos** no início do expediente. Nada disso é, por si só, sinal de ataque.

## Degrau 8: reconhecer anomalias

Uma **anomalia** é algo que foge do padrão. Não é, automaticamente, um ataque, mas é onde vale olhar. Exemplos e explicações possíveis:

| Anomalia | Possível explicação maliciosa | Possível explicação legítima |
|---|---|---|
| Uma estação abrindo conexões diretas para a internet, sem proxy | Malware ignorando a configuração | Programa instalado pelo usuário, atualizador mal configurado |
| Muitos SYNs para muitas portas, quase sem resposta | Varredura de portas (reconhecimento) | Scanner de vulnerabilidades autorizado, ferramenta de inventário |
| Consultas DNS longas e aleatórias para subdomínios de um mesmo domínio | Tunelamento ou exfiltração por DNS | Alguns serviços de segurança e CDNs usam subdomínios codificados |
| Conexões para o mesmo destino em intervalos regulares | Malware "chamando" o atacante (_beaconing_) | Verificação de atualização, sincronização de aplicativos, monitoramento |
| Grande volume enviado (e não recebido) para um destino externo | Exfiltração de dados | Backup em nuvem, upload legítimo de arquivos grandes |
| Tráfego SMB entre duas estações | Movimentação lateral | Compartilhamento de pastas entre usuários (desaconselhado, mas existe) |

A coluna da direita é tão importante quanto a do meio. Lembre-se das perguntas de [Pensar como investigador](/comece-aqui/pensar-como-investigador/): "é esperado neste ambiente? Que evidência separa as duas hipóteses?".

### Exemplo: beaconing

Este trecho do `conn.log` do Zeek (que você vai conhecer no degrau seguinte) mostra conexões de uma estação para um mesmo destino:

```text
ts (UTC)              id.orig_h      id.resp_h      id.resp_p  duration  orig_bytes  resp_bytes  conn_state
2026-12-13T14:00:03   10.20.10.42    192.0.2.200    443        0.41      612         1420        SF
2026-12-13T14:05:04   10.20.10.42    192.0.2.200    443        0.39      612         1420        SF
2026-12-13T14:10:02   10.20.10.42    192.0.2.200    443        0.40      612         1420        SF
2026-12-13T14:15:05   10.20.10.42    192.0.2.200    443        0.42      612         1420        SF
```

*(Registros fictícios, em formato simplificado. Neste cenário, a regra que obriga as estações a usar o proxy teria falhado.)*

**O que se observa:** intervalos de quase exatamente 5 minutos, com variação de poucos segundos (o _jitter_), sempre os mesmos tamanhos e conexões curtas e completas (`SF`). Programas operados por pessoas não se comportam com essa regularidade. É o padrão de um programa automático, e o de muitos malwares que "chamam" o servidor do atacante para pedir instruções.

**O que ainda falta saber:** qual processo abriu essas conexões (pergunta para o EDR), o que é `192.0.2.200` (a quem pertence, que certificado apresenta, que domínio aponta para ele) e se algum software legítimo da empresa tem esse comportamento. Só então se conclui.

## Degrau 9: atividade maliciosa e o papel do Zeek

### Zeek: do pacote ao registro

Guardar todos os pacotes por meses é inviável. O **Zeek** resolve isso: ele observa o tráfego e escreve **logs estruturados** com os metadados de cada conexão e de cada protocolo, que ocupam uma fração do espaço. Os principais:

| Log | Uma linha por... | Campos que mais ajudam |
|---|---|---|
| `conn.log` | Conexão (TCP, UDP ou ICMP) | Origem, destino, portas, duração, bytes, estado da conexão |
| `dns.log` | Consulta DNS | Nome consultado, tipo, resposta, código de retorno (NXDOMAIN...) |
| `http.log` | Pedido HTTP | Método, host, caminho, User-Agent, código de status |
| `ssl.log` | Conexão TLS | Versão, SNI (`server_name`), se o certificado foi validado |
| `x509.log` | Certificado visto | Emissor, sujeito, validade |
| `files.log` | Arquivo transferido | Tipo, tamanho, hashes |
| `notice.log` | Situação que um script do Zeek considerou digna de nota | Tipo do aviso e detalhes |

Todas as linhas de uma mesma conexão compartilham um identificador, o campo `uid`, que permite ligar o `conn.log` ao `dns.log`, ao `http.log` e ao `files.log` da mesma conversa.

O campo `conn_state` do `conn.log` resume como a conexão terminou. Os valores mais comuns:

| Valor | Significado |
|---|---|
| `SF` | Conexão estabelecida e encerrada normalmente |
| `S0` | Tentativa de conexão (SYN) sem nenhuma resposta |
| `REJ` | Tentativa de conexão recusada (o destino respondeu com RST) |
| `RSTO` / `RSTR` | Conexão estabelecida e depois interrompida por RST da origem / do destino |
| `OTH` | Nenhum aperto de mão observado, por exemplo quando a captura começou no meio da conexão |

Muitos `S0` ou `REJ` de uma mesma origem para muitos destinos é a assinatura de uma varredura. O Zeek é a base de muitas caçadas a beaconing e de detecções de rede, e os seus logs costumam ir para o SIEM.

### Assinaturas de atividade maliciosa

| Atividade | Como aparece no tráfego |
|---|---|
| **Varredura de portas** | Muitos SYNs de uma origem, muitos `S0`/`REJ` no `conn.log` |
| **Força bruta em SSH ou RDP** | Muitas conexões curtas e seguidas para a porta 22 ou 3389, da mesma origem |
| **Download de malware** | Arquivo executável baixado por HTTP (no `files.log`), muitas vezes de domínio recém-criado ou de IP direto, sem nome |
| **Beaconing** | Conexões periódicas, tamanhos constantes, mesmo destino |
| **Tunelamento por DNS** | Consultas longas e de alta entropia (aparência aleatória), muitas para um mesmo domínio, muitos registros TXT |
| **Exfiltração** | Volume de envio muito maior que o de recebimento, para destino incomum, às vezes fora do horário |
| **Movimentação lateral** | SMB, RDP ou WinRM entre máquinas que normalmente não conversam |

Para tráfego cifrado, as **impressões digitais de TLS** ajudam. O **JA3** e o seu sucessor **JA4** calculam um identificador a partir de como o cliente monta a mensagem _ClientHello_ (versões, algoritmos, extensões e sua ordem). Um mesmo programa tende a gerar sempre a mesma impressão, então uma impressão associada a uma ferramenta maliciosa conhecida, vinda de uma estação, é um indicador útil, mas não definitivo: impressões podem ser imitadas, e programas legítimos podem coincidir.

## Degrau 10: praticar com capturas reais

Ler sobre tráfego não substitui olhar tráfego. Fontes de capturas públicas para praticar com segurança:

| Fonte | O que oferece |
|---|---|
| [Wireshark Sample Captures](https://wiki.wireshark.org/SampleCaptures) | Capturas de quase todos os protocolos, para aprender como cada um se parece |
| [Malware-Traffic-Analysis.net](https://www.malware-traffic-analysis.net/) | Capturas de infecções reais, com exercícios e respostas |
| [CyberDefenders](https://cyberdefenders.org/) e [Blue Team Labs Online](https://blueteamlabs.online/) | Desafios investigativos com PCAP, logs e perguntas |
| [NETRESEC: Publicly available PCAP files](https://www.netresec.com/?page=PcapFiles) | Lista comentada de dezenas de coleções públicas |

:::danger[Capturas de malware são perigosas]
Capturas de infecções reais podem conter arquivos maliciosos funcionais, que o Wireshark consegue extrair. Analise-as numa máquina virtual isolada e descartável e nunca execute arquivos extraídos. Os sites acima costumam distribuir os arquivos compactados com senha justamente para evitar acidentes.
:::

Uma rotina para qualquer captura nova:

1. **Estatísticas → Hierarquia de protocolos:** o que há aqui?
2. **Estatísticas → Conversas:** quem fala com quem, quanto? Ordene por bytes e por número de pacotes.
3. **DNS:** quais nomes foram consultados? Algum estranho?
4. **HTTP e TLS:** quais hosts e SNIs? Algum arquivo baixado?
5. **Linha do tempo:** em que ordem as coisas aconteceram?
6. **Conclusão com confiança declarada:** o que você viu, o que supõe e o que falta.

## Exercícios

1. Por que ligar um notebook com Wireshark numa porta comum do switch não mostra o tráfego dos outros computadores? Que alternativas existem?
2. Qual a diferença entre `tcp port 443` e `tcp.port == 443`? Onde se usa cada um?
3. Uma captura na estação da Marina mostra uma conexão HTTPS para `203.0.113.10` com 3 MB enviados. É possível saber, pela captura, quais arquivos ela enviou? O que é possível saber?
4. No `conn.log`, uma origem interna tem 4.000 conexões em 2 minutos, quase todas com `conn_state` igual a `S0`, para 4.000 portas diferentes de um mesmo servidor. O que isso indica?
5. Uma estação faz uma consulta DNS para `aGFuYWJpLXNlbmhh.c2.example`. O que chama a atenção no nome? (Dica: [Dados, codificação e hashes](/computacao/dados-e-codificacao/).)
6. No exemplo de beaconing, cite uma explicação legítima possível e uma evidência que a confirmaria.

<details>
<summary>Respostas comentadas</summary>

1. Porque o switch entrega a cada porta só os quadros destinados a ela. Alternativas: configurar uma **porta espelhada** (SPAN) no switch, instalar um **TAP** no cabo que interessa ou **capturar na própria máquina** investigada.
2. `tcp port 443` é um **filtro de captura** (BPF), usado no tcpdump e no início de uma captura do Wireshark, e o que não casa é descartado. `tcp.port == 443` é um **filtro de exibição** do Wireshark e do TShark, aplicado depois, sem apagar nada do arquivo.
3. Não, porque o conteúdo está cifrado pelo TLS. É possível saber o **destino**, o **horário**, o **volume** enviado e recebido, a **duração** e, provavelmente, o **nome do site** (SNI). Para saber o que foi enviado, é preciso olhar o computador (EDR, histórico do navegador) ou o serviço de destino.
4. Uma **varredura de portas**: tentativas de conexão sem resposta, numa sequência rápida e ampla. O próximo passo é identificar o processo responsável na estação de origem e verificar se há uma varredura autorizada agendada.
5. O primeiro rótulo, `aGFuYWJpLXNlbmhh`, tem aparência de **Base64**. Decodificado, resulta em `hanabi-senha`. Dados codificados em subdomínios para um domínio pouco conhecido são o padrão do **tunelamento ou exfiltração por DNS**.
6. Exemplo: um agente de software corporativo (inventário, antivírus, sincronização) que verifica um servidor a cada 5 minutos. Confirmariam essa hipótese: o EDR mostrar que as conexões partem de um processo legítimo e assinado, `192.0.2.200` pertencer ao fornecedor desse software e o mesmo padrão aparecer em todas as estações que têm o software, e não só numa.

</details>

## Fontes

- Wireshark. [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/) e [Display Filter Reference](https://www.wireshark.org/docs/dfref/).
- Wireshark. [tshark(1)](https://www.wireshark.org/docs/man-pages/tshark.html).
- The Tcpdump Group. [tcpdump(1)](https://www.tcpdump.org/manpages/tcpdump.1.html) e [pcap-filter(7)](https://www.tcpdump.org/manpages/pcap-filter.7.html).
- IETF. [RFC 9293 (TCP)](https://www.rfc-editor.org/rfc/rfc9293) e [draft-ietf-opsawg-pcapng (formato PCAPNG)](https://datatracker.ietf.org/doc/draft-ietf-opsawg-pcapng/).
- Zeek. [Zeek Log Formats and Logs](https://docs.zeek.org/en/master/logs/index.html) e [conn.log](https://docs.zeek.org/en/master/logs/conn.html).
- Salesforce. [JA3](https://github.com/salesforce/ja3); FoxIO. [JA4+](https://github.com/FoxIO-LLC/ja4).
- MITRE ATT&CK. [T1071 Application Layer Protocol](https://attack.mitre.org/techniques/T1071/), [T1071.004 DNS](https://attack.mitre.org/techniques/T1071/004/), [T1046 Network Service Discovery](https://attack.mitre.org/techniques/T1046/), [T1048 Exfiltration Over Alternative Protocol](https://attack.mitre.org/techniques/T1048/).
- AWS. [What is Traffic Mirroring?](https://docs.aws.amazon.com/vpc/latest/mirroring/what-is-traffic-mirroring.html)
