---
title: Modelos de camadas e protocolos
description: "Por que redes precisam de protocolos, como os dados são embrulhados em camadas (encapsulamento), o que são os modelos OSI e TCP/IP e como funcionam, um a um, os protocolos que você vai ver em todo log: ARP, IP, ICMP, TCP, UDP, DNS, DHCP, HTTP, HTTPS, SMB, RDP, SSH, LDAP e NTP."
nivel: basico
prerequisitos:
  - redes/redes-do-zero
sidebar:
  order: 2
---

**Em poucas palavras:** um **protocolo** é um conjunto de regras que dois computadores seguem para se entender. Como uma comunicação envolve muitos problemas diferentes (transmitir sinais, achar o destino, garantir que nada se perdeu, entender o pedido), as regras são organizadas em **camadas**, cada uma resolvendo um problema e usando a camada de baixo. Os dados de cada camada viajam "embrulhados" nos da camada inferior: isso é o **encapsulamento**. Os modelos **OSI** e **TCP/IP** dão nome a essas camadas. Com eles na cabeça, você consegue ler qualquer pacote e qualquer log de rede, e entende por que um ataque aparece em uma camada e não em outra.

## Por que existem protocolos

Pense num telefonema. Sem que ninguém precise explicar, os dois lados seguem regras: quem atende diz "alô", os dois falam o mesmo idioma, um espera o outro terminar, alguém pede "pode repetir?" quando não entende, e a conversa termina com "tchau". Se um lado falasse japonês e o outro esperasse português, ou se os dois falassem ao mesmo tempo sem parar, não haveria comunicação.

Computadores precisam de regras ainda mais rígidas, porque não improvisam. Um **protocolo** define:

- **Formato:** como a mensagem é organizada (que campo vem primeiro, quantos bytes tem cada um).
- **Ordem:** quem fala primeiro e o que se responde a cada mensagem.
- **Significado:** o que cada valor quer dizer.
- **O que fazer quando algo dá errado:** mensagem perdida, corrompida, fora de ordem.

Os protocolos da internet são definidos em documentos públicos, as **RFCs**, publicados pela IETF (_Internet Engineering Task Force_). Qualquer fabricante que siga a RFC consegue conversar com os outros: é por isso que um celular de uma marca abre um site hospedado num servidor de outra.

## Encapsulamento: envelope dentro de envelope

Uma única troca de dados resolve vários problemas ao mesmo tempo. Imagine enviar um documento por uma empresa de entregas:

1. Você escreve a **carta** (o conteúdo).
2. Coloca num **envelope** com o nome do destinatário e do departamento.
3. O envelope vai numa **caixa** com o endereço do prédio.
4. A caixa vai num **caminhão** que só sabe ir até o próximo centro de distribuição.

Cada camada da embalagem resolve um problema e **não precisa saber o que tem dentro**. O motorista não lê a carta; ele só olha para onde vai a caixa.

Na rede é igual. Cada camada pega os dados da camada de cima, acrescenta na frente um **cabeçalho** (_header_) com as informações de que precisa e entrega para a camada de baixo. O conteúdo transportado, sem o cabeçalho, se chama **carga útil** (_payload_).

<figure class="figura">
<a href="/figuras/encapsulamento.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/encapsulamento-vertical.svg">
<img src="/figuras/encapsulamento.svg" width="1010" height="812" loading="lazy" alt="Figura 1, encapsulamento, em quatro faixas. Aplicação, como a carta: os dados, o pedido GET /index.html. Transporte, como o envelope: põe na frente o cabeçalho TCP, com as portas, e forma o segmento. Rede, como a caixa: põe na frente o cabeçalho IP, com os endereços IP, e forma o pacote. Enlace, como o caminhão: põe o cabeçalho Ethernet, com os MACs, e o FCS no fim, e forma o quadro. Nota: no destino, o caminho se inverte (desencapsulamento); cada camada lê e remove o seu cabeçalho e entrega o resto para a camada de cima.">
</picture>
</a>
</figure>

O **FCS** (_Frame Check Sequence_) no fim do quadro é um código que permite ao receptor detectar se algum bit foi corrompido no caminho.

No destino, o processo se inverte (**desencapsulamento**): cada camada lê e remove o seu cabeçalho e entrega o resto para a camada de cima.

### Os nomes de cada pedaço

Cada camada dá um nome para a sua unidade de dados, a **PDU** (_Protocol Data Unit_, "unidade de dados do protocolo"):

| Camada | Nome do pedaço | Endereço que usa |
|---|---|---|
| Enlace (Ethernet, Wi-Fi) | **Quadro** (_frame_) | MAC |
| Rede (IP) | **Pacote** (_packet_) | IP |
| Transporte | **Segmento** (TCP) ou **datagrama** (UDP) | Porta |
| Aplicação | **Mensagem** ou dados | Depende do protocolo (URL, nome de arquivo...) |

No dia a dia, as pessoas dizem "pacote" para tudo, e ferramentas como o Wireshark falam em _frame_ para cada unidade capturada. Saber os nomes certos ajuda a ler documentação e a entender o que cada ferramenta está mostrando.

## Camadas e modelos de referência

### Por que dividir em camadas

Dividir a comunicação em camadas permite trocar uma peça sem mexer nas outras. O navegador não precisa saber se o computador está no cabo ou no Wi-Fi: a camada de aplicação é a mesma, só a de baixo muda. Um novo tipo de cabo não exige reescrever o protocolo da web.

Para a segurança, as camadas também organizam o raciocínio: "esse ataque acontece em que camada? Qual ferramenta enxerga essa camada?". Um firewall tradicional olha IPs e portas, nas camadas 3 e 4. Um proxy web olha URLs, na camada 7. Um ataque escondido no conteúdo de uma página passa por um firewall que só vê camadas 3 e 4.

### O modelo OSI

O **modelo OSI** (_Open Systems Interconnection_, "interconexão de sistemas abertos") foi publicado pela ISO em 1984 como uma referência teórica de sete camadas. A internet não o implementa ao pé da letra, mas os números das camadas viraram vocabulário comum: "firewall de camada 7", "switch de camada 2", "ataque de camada 3".

| Nº | Camada OSI | Problema que resolve | Exemplos |
|---|---|---|---|
| 7 | **Aplicação** | O que o programa quer pedir ou entregar | HTTP, DNS, SMB, SSH |
| 6 | **Apresentação** | Formato e codificação dos dados | Codificação de caracteres, compressão, criptografia (em parte) |
| 5 | **Sessão** | Manter e organizar um diálogo | Controle de sessão de alguns protocolos |
| 4 | **Transporte** | Entregar ao programa certo, com ou sem garantia | TCP, UDP |
| 3 | **Rede** | Achar o caminho entre redes diferentes | IP, ICMP |
| 2 | **Enlace** | Entregar ao vizinho na mesma rede local | Ethernet, Wi-Fi, ARP (na fronteira entre 2 e 3) |
| 1 | **Física** | Transmitir os bits como sinais | Cabos, fibra, rádio |

### O modelo TCP/IP

O **modelo TCP/IP**, descrito na [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122), é o que a internet realmente usa. Ele junta algumas camadas do OSI:

<figure class="figura">
<a href="/figuras/osi-tcpip.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/osi-tcpip-vertical.svg">
<img src="/figuras/osi-tcpip.svg" width="1010" height="676" loading="lazy" alt="Figura 2, o modelo OSI ao lado do modelo TCP/IP. As camadas 7 Aplicação, 6 Apresentação e 5 Sessão do OSI correspondem à camada Aplicação do TCP/IP (HTTP, DNS, SMB, TLS). A 4 Transporte corresponde à Transporte (TCP, UDP). A 3 Rede corresponde à Internet (IP, ICMP). A 2 Enlace e a 1 Física correspondem à Acesso à rede, ou enlace (Ethernet, Wi-Fi).">
</picture>
</a>
</figure>

Mais importante do que decorar os modelos é saber **o que cada camada resolve** e **o que você consegue ver em cada uma**. A partir daqui, vamos subir as camadas, protocolo por protocolo.

## Camada de enlace: Ethernet e ARP

### Ethernet

A **Ethernet** (padrão IEEE 802.3) é o protocolo das redes locais com cabo. O cabeçalho de um quadro Ethernet é simples: MAC de destino, MAC de origem e um campo chamado **EtherType**, que diz o que vem dentro do quadro (`0x0800` = IPv4, `0x86DD` = IPv6, `0x0806` = ARP). O Wi-Fi (IEEE 802.11) cumpre o mesmo papel pelo ar.

### ARP: de IP para MAC

**O problema:** a estação da Marina sabe o **IP** do gateway (`10.20.10.1`), mas para entregar um quadro na rede local precisa do **MAC** dele.

**A solução:** o **ARP** (_Address Resolution Protocol_, "protocolo de resolução de endereços", [RFC 826](https://www.rfc-editor.org/rfc/rfc826)). A estação grita para a rede inteira, num **broadcast** (MAC de destino `ff:ff:ff:ff:ff:ff`):

```text
Quem tem 10.20.10.1? Responda para 10.20.10.42.
```

O dono do IP responde só para ela:

```text
10.20.10.1 está em 00:1b:21:aa:01:01.
```

A estação guarda a resposta por alguns minutos numa tabela, o **cache ARP**, para não perguntar de novo a cada pacote. No Windows, `arp -a` mostra esse cache; no Linux, `ip neigh`.

**Relação com a segurança:** o ARP não tem nenhuma autenticação. Qualquer computador da rede local pode responder "o gateway sou eu". Isso se chama **envenenamento de ARP** (_ARP spoofing_) e permite a um atacante na mesma rede se colocar no meio das conversas, num ataque de **intermediário** (MitM, _man-in-the-middle_). Defesas: segmentação, recursos de proteção nos switches (como _Dynamic ARP Inspection_) e, principalmente, criptografia nas camadas de cima, que impede o intermediário de ler ou alterar o conteúdo.

## Camada de rede: IP e ICMP

### IP

O **IP** (_Internet Protocol_) leva o pacote de uma rede a outra, de roteador em roteador, até o destino. Você já conhece os endereços. Outros campos do cabeçalho IP que aparecem em análises:

| Campo | O que é | Por que importa |
|---|---|---|
| **Endereço de origem e destino** | Quem enviou e para quem vai | A base de qualquer análise |
| **TTL** (_Time To Live_, "tempo de vida") | Um contador que cada roteador diminui em 1. Ao chegar a 0, o pacote é descartado | Impede pacotes de circularem para sempre. O valor inicial varia por sistema (Windows usa 128; Linux, 64), o que dá uma pista sobre o sistema do remetente |
| **Protocolo** | O que vem dentro: 1 = ICMP, 6 = TCP, 17 = UDP | Diz como interpretar a carga útil |
| **Tamanho total** | Tamanho do pacote em bytes | Ajuda a perceber transferências grandes ou pacotes estranhamente grandes |

O IP **não garante entrega**: pacotes podem se perder, chegar duplicados ou fora de ordem. Ele faz o "melhor esforço" e deixa a garantia para a camada de transporte. O endereço de origem também **não é verificado**: um remetente pode mentir sobre ele, o que se chama falsificação de IP (_IP spoofing_).

### ICMP: o protocolo de avisos

O **ICMP** (_Internet Control Message Protocol_, "protocolo de mensagens de controle da internet", [RFC 792](https://www.rfc-editor.org/rfc/rfc792)) transporta mensagens **sobre a própria rede**: "destino inalcançável", "tempo esgotado", "você está aí?". Ele não usa portas.

| Tipo | Mensagem | Uso |
|---|---|---|
| 8 | Echo request ("você está aí?") | `ping` |
| 0 | Echo reply ("estou aqui") | Resposta ao `ping` |
| 3 | Destination unreachable | Rede, máquina ou porta inalcançável |
| 11 | Time exceeded | O TTL chegou a zero. É assim que o `traceroute` descobre cada roteador do caminho |

**Na prática: o `ping`.** O problema que ele resolve é "esse computador está ligado e alcançável?".

```bash
ping -c 3 10.20.20.30
```

`ping` envia mensagens _echo request_; `-c 3` (no Linux) limita a 3 envios (sem ela, o `ping` do Linux continua até você apertar `Ctrl+C`; o do Windows envia 4 por padrão). Saída executada a partir de `SRV-API01`:

```text
PING 10.20.20.30 (10.20.20.30) 56(84) bytes of data.
64 bytes from 10.20.20.30: icmp_seq=1 ttl=128 time=0.412 ms
64 bytes from 10.20.20.30: icmp_seq=2 ttl=128 time=0.388 ms
64 bytes from 10.20.20.30: icmp_seq=3 ttl=128 time=0.401 ms

--- 10.20.20.30 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
```

**Interpretação:** `FS01` respondeu às três mensagens em menos de 1 milissegundo (o tempo de ida e volta, ou **latência**), sem perdas. O `ttl=128` é compatível com Windows, e chega intacto porque os dois servidores estão na mesma rede, sem roteador no meio.

**Limitação:** "sem resposta" **não** significa "desligado". Muitos firewalls bloqueiam o ICMP. O `ping` responde à pergunta "esse computador respondeu ao ICMP?", e nada além disso.

**Relação com a segurança:** atacantes usam ICMP para descobrir quais máquinas existem numa rede (varredura de ping) e, às vezes, para esconder dados dentro das mensagens (**tunelamento por ICMP**). Mensagens de echo com carga muito grande ou um fluxo contínuo de ICMP para um mesmo destino na internet merecem investigação.

## Camada de transporte: antes de TCP e UDP, três ideias

A camada de rede leva o pacote ao computador certo. A **camada de transporte** resolve o que falta: entregar ao **programa** certo (pelas portas) e, se necessário, garantir que nada se perdeu. Antes de conhecer os dois protocolos dessa camada, três conceitos:

- **Conexão:** um acordo prévio entre os dois lados, antes de enviar dados: "vamos conversar? Sim, pode começar". Como ligar e esperar a pessoa atender, em vez de deixar um recado na secretária eletrônica.
- **Confiabilidade:** a garantia de que cada pedaço chegou, na ordem certa e sem erros. Se um pedaço se perde, ele é reenviado. Como uma carta registrada, com aviso de recebimento.
- **Latência:** o tempo que um dado leva para ir de um lado ao outro. Garantias custam tempo: cada confirmação é mais uma ida e volta.

Há aplicações que precisam de **garantia** (um arquivo com um byte faltando está corrompido) e aplicações que preferem **rapidez** (numa chamada de vídeo, um pedaço de som atrasado já não serve para nada; melhor pular e seguir). Por isso existem dois protocolos.

### TCP: entrega garantida

O **TCP** (_Transmission Control Protocol_, "protocolo de controle de transmissão", [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)) oferece uma conexão confiável: os dados chegam completos, em ordem e sem duplicação. É usado pela web, pelo e-mail, pelo compartilhamento de arquivos e pelo acesso remoto.

**Como funciona: o aperto de mão em três etapas** (_three-way handshake_). Antes de enviar dados, cliente e servidor combinam a conexão:

<figure class="figura">
<a href="/figuras/tcp-conexao.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/tcp-conexao-vertical.svg">
<img src="/figuras/tcp-conexao.svg" width="1010" height="806" loading="lazy" alt="Figura 3, uma conexão TCP do começo ao fim, entre a estação (10.20.10.42, porta 52143) e o servidor (203.0.113.10, porta 443). 1: a estação envia SYN (quero conversar; meu número inicial é x). 2: o servidor responde SYN-ACK (aceito; o meu é y; recebi até x). 3: a estação envia ACK (recebi o seu y; vamos lá). Depois, dados nos dois sentidos. 4: a estação envia FIN (terminei); o servidor responde ACK e FIN; a estação envia o ACK final, e a conexão está encerrada.">
</picture>
</a>
</figure>

Cada lado numera os bytes que envia com um **número de sequência** (_sequence number_) e confirma o que recebeu com um **número de confirmação** (_acknowledgment number_). Se uma confirmação não chega a tempo, o remetente reenvia. As mensagens de controle são marcadas por **flags** (bandeiras) no cabeçalho TCP:

| Flag | Significado |
|---|---|
| **SYN** (_synchronize_) | Pedido para abrir uma conexão |
| **ACK** (_acknowledgment_) | Confirmação de recebimento |
| **FIN** (_finish_) | "Terminei de enviar": encerramento educado |
| **RST** (_reset_) | Encerramento abrupto: "não há ninguém aqui" ou "esta conexão não existe" |
| **PSH** (_push_) | Entregue logo à aplicação, sem esperar acumular |

**Relação com a segurança:** a forma como um servidor responde a um SYN revela se a porta está aberta.

| O cliente envia | O servidor responde | Significa |
|---|---|---|
| SYN | SYN-ACK | Porta **aberta**: há um serviço escutando |
| SYN | RST | Porta **fechada**: o computador existe, mas nada escuta ali |
| SYN | nada | Porta **filtrada**: provavelmente um firewall descartou o pacote |

É exatamente isso que um **varredor de portas** (_port scanner_), como o Nmap, faz: envia SYNs para muitas portas e anota as respostas. Nos registros, uma varredura aparece como muitos SYNs de uma mesma origem para muitas portas ou muitos destinos, quase sem conexões completas. Também por isso os registros de conexão distinguem "tentativa sem resposta" de "conexão estabelecida e encerrada normalmente", como você vai ver nos logs do Zeek.

### UDP: rápido e sem garantias

O **UDP — User Datagram Protocol (Protocolo de Datagrama de Usuário)** — é um protocolo da **camada de transporte** que envia dados **sem estabelecer conexão prévia** e **sem garantir entrega, ordem ou ausência de duplicação** ([RFC 768](https://www.rfc-editor.org/rfc/rfc768)). Cada datagrama é enviado e esquecido: se ele se perder, o UDP não percebe nem reenvia. Em troca, o cabeçalho tem só 8 bytes (portas de origem e destino, tamanho e um código de verificação) e não há o vai e vem do aperto de mão, o que resulta em **menor latência**.

Ele é usado onde a rapidez importa mais que a garantia, ou onde a própria aplicação cuida da confiabilidade: consultas de **DNS** (uma pergunta e uma resposta curtas; se a resposta não vier, a aplicação pergunta de novo), **DHCP**, sincronização de relógio (**NTP**), chamadas de voz e vídeo, jogos on-line e o **QUIC**, o protocolo de transporte do HTTP/3, que é construído sobre UDP e implementa as próprias garantias.

**Relação com a segurança:**

- Sem aperto de mão, é fácil falsificar o endereço de origem de um datagrama UDP. Isso viabiliza ataques de **amplificação**: o atacante envia pequenas consultas a servidores mal configurados (DNS, NTP, memcached), fingindo ser a vítima, e os servidores despejam respostas grandes sobre ela, num ataque de negação de serviço (DDoS).
- Varrer portas UDP é mais lento e menos conclusivo: sem resposta, não dá para saber se a porta está aberta ou filtrada.
- Muitos programas maliciosos usam DNS sobre UDP para se comunicar, porque o DNS raramente é bloqueado.

### TCP e UDP lado a lado

| | TCP | UDP |
|---|---|---|
| Conexão | Sim (aperto de mão em três etapas) | Não |
| Entrega garantida e em ordem | Sim | Não |
| Latência | Maior | Menor |
| Tamanho do cabeçalho | 20 a 60 bytes | 8 bytes |
| Falsificar a origem | Difícil numa conexão completa | Fácil |
| Usos típicos | Web, e-mail, SMB, SSH, RDP | DNS, DHCP, NTP, voz e vídeo, QUIC |

### Ver as conexões de um computador

**Problema:** saber quais programas estão escutando e com quem um computador está conversando agora. É uma das primeiras perguntas numa máquina suspeita.

**No Linux**, com o `ss` (_socket statistics_):

```bash
sudo ss -tunap
```

| Opção | Significado |
|---|---|
| `sudo` | Executa como administrador, necessário para ver os processos de outros usuários |
| `-t` e `-u` | Conexões TCP e UDP |
| `-n` | Mostra números (IPs e portas), sem tentar traduzir para nomes, o que é mais rápido e não gera consultas de DNS |
| `-a` | Todas: as que estão escutando e as estabelecidas |
| `-p` | Mostra o processo dono de cada conexão |

Saída de exemplo em `SRV-API01`, encurtada:

```text
Netid State   Recv-Q Send-Q  Local Address:Port   Peer Address:Port  Process
tcp   LISTEN  0      4096          0.0.0.0:8443        0.0.0.0:*      users:(("api-server",pid=1020,fd=7))
tcp   LISTEN  0      128           0.0.0.0:22          0.0.0.0:*      users:(("sshd",pid=812,fd=3))
tcp   ESTAB   0      0         10.20.20.60:22      10.20.30.7:51522   users:(("sshd",pid=4410,fd=4))
```

**Interpretação:**

- `LISTEN` em `0.0.0.0:8443`: a API escuta na porta 8443, em todas as interfaces (`0.0.0.0` = qualquer endereço).
- `LISTEN` na porta 22: o serviço SSH aguarda conexões.
- `ESTAB` (estabelecida): existe uma sessão SSH ativa vinda de `10.20.30.7`, a estação do Rafael. É esperado, porque ele administra o servidor.
- **O que seria suspeito:** um processo desconhecido escutando numa porta alta, ou uma conexão estabelecida do `api-server` para um IP da internet que não pertence a nenhum serviço conhecido.

**No Windows**, com o PowerShell:

```powershell
Get-NetTCPConnection -State Listen, Established |
  Select-Object LocalAddress, LocalPort, RemoteAddress, RemotePort, State, OwningProcess
```

`Get-NetTCPConnection` lista as conexões TCP; `-State` filtra as que estão escutando ou estabelecidas; o `|` passa o resultado para `Select-Object`, que escolhe as colunas. `OwningProcess` é o PID do processo dono, que pode ser identificado com `Get-Process -Id <PID>`. O comando clássico `netstat -ano` mostra informação parecida.

**Limitação:** esses comandos mostram só o **presente**. Uma conexão que durou dois segundos às 3h da manhã não aparece mais. Para o passado, é preciso registros de rede (firewall, Zeek) ou do EDR.

## Camada de aplicação: os protocolos do dia a dia

Na camada de aplicação estão os protocolos que os programas usam para pedir e entregar coisas. Estes são os que mais aparecem em investigações.

### DNS: a lista telefônica da internet

**O problema:** pessoas lembram nomes (`www.hanabipay.example`); computadores precisam de IPs (`198.51.100.20`). E os IPs de um serviço podem mudar sem que o nome mude.

**O que é:** o **DNS** (_Domain Name System_, "sistema de nomes de domínio", [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034) e [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035)) traduz nomes em endereços, e vice-versa. Ele usa a porta **53**, normalmente com UDP, e TCP para respostas grandes.

**Como funciona:** os nomes formam uma hierarquia, lida da direita para a esquerda:

<figure class="figura">
<a href="/figuras/nome-dns.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/nome-dns-vertical.svg">
<img src="/figuras/nome-dns.svg" width="1010" height="513" loading="lazy" alt="Figura 4, as partes do nome DNS www.hanabipay.example., com o ponto final. 1, host, www: o nome de um host dentro do domínio. 2, domínio, hanabipay: junto com o TLD, forma o domínio hanabipay.example. 3, domínio de topo (TLD), example: como .example, .com e .br. 4, raiz, o ponto final, quase sempre omitido. Nota: a leitura é da direita para a esquerda, a mesma ordem da busca recursiva.">
</picture>
</a>
</figure>

Quando a estação precisa de um IP, ela pergunta ao seu **resolvedor** (na Hanabi Pay, `DC01` ou `DC02`). Se o resolvedor não souber a resposta, ele faz a busca **recursiva**: pergunta aos servidores raiz quem cuida de `.example`, pergunta a esses quem cuida de `hanabipay.example` e pergunta ao servidor **autoritativo** desse domínio, que tem a resposta oficial. O resultado é guardado em **cache** pelo tempo indicado no campo **TTL** da resposta (não confunda com o TTL do IP).

Os principais tipos de **registro** DNS:

| Tipo | Responde | Exemplo |
|---|---|---|
| **A** | O endereço IPv4 de um nome | `www.hanabipay.example → 198.51.100.20` |
| **AAAA** | O endereço IPv6 | `www.hanabipay.example → 2001:db8::20` |
| **CNAME** | "Este nome é apelido daquele" | `pagamentos.hanabipay.example → api.hanabipay.example` |
| **MX** | Qual servidor recebe e-mail do domínio | `hanabipay.example → hanabipay-example.mail.protection.outlook.com` |
| **TXT** | Texto livre, usado para verificações e políticas de e-mail (SPF, DMARC) | `v=spf1 include:spf.protection.outlook.com -all` |
| **PTR** | DNS reverso: o nome de um IP | `198.51.100.20 → www.hanabipay.example` |
| **NS** | Quais servidores são autoritativos para o domínio | |
| **SRV** | Onde está um serviço. O Active Directory usa SRV para os computadores acharem os controladores de domínio | `_ldap._tcp.corp.hanabipay.example` |

**Na prática:** perguntar ao DNS o IP de um nome.

No Linux, com o `dig`:

```bash
dig +noall +answer www.hanabipay.example A
```

`dig` faz consultas DNS; `+noall +answer` esconde tudo menos a seção de resposta; `A` pede o registro IPv4. Saída:

```text
www.hanabipay.example.  300  IN  A  198.51.100.20
```

Lê-se: o nome tem um registro `A` da classe `IN` (internet), com valor `198.51.100.20`, que pode ficar em cache por **300 segundos**.

No PowerShell:

```powershell
Resolve-DnsName www.hanabipay.example -Type A
```

```text
Name                       Type   TTL   Section    IPAddress
----                       ----   ---   -------    ---------
www.hanabipay.example      A      300   Answer     198.51.100.20
```

**Relação com a segurança:** quase tudo na rede começa com uma consulta DNS, inclusive a comunicação de um malware com o atacante. Por isso os logs de DNS são uma das fontes mais valiosas da defesa:

- **Domínios recém-registrados** ou com nomes aleatórios (`xk3j9qpz2m.example`) podem indicar um **DGA** (_Domain Generation Algorithm_), técnica em que o malware gera muitos nomes por dia para achar o servidor do atacante. Um efeito colateral são muitas respostas **NXDOMAIN** ("esse nome não existe").
- **Consultas muito longas** ou com aparência aleatória num mesmo domínio podem esconder dados codificados: é o **tunelamento por DNS**, usado para exfiltrar dados ou receber comandos.
- **Estações consultando servidores DNS externos** diretamente, em vez dos resolvedores internos, fogem do monitoramento.
- O **DNS sobre HTTPS** (DoH, porta 443, [RFC 8484](https://www.rfc-editor.org/rfc/rfc8484)) e o **DNS sobre TLS** (DoT, porta 853) cifram as consultas. Isso protege a privacidade, mas também esconde as consultas da defesa quando usados fora dos resolvedores oficiais.

### DHCP: o recepcionista da rede

**O problema:** configurar à mão o IP, a máscara, o gateway e o DNS de centenas de estações seria inviável e cheio de erros.

**O que é:** o **DHCP** (_Dynamic Host Configuration Protocol_, [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131)) entrega essa configuração automaticamente, por um tempo limitado, chamado **concessão** (_lease_). Usa UDP, porta 67 no servidor e 68 no cliente. A troca tem quatro mensagens, lembradas pela sigla **DORA**:

1. **Discover:** o computador recém-conectado grita para a rede: "tem algum servidor DHCP aí?".
2. **Offer:** o servidor oferece um endereço.
3. **Request:** o computador aceita formalmente aquela oferta.
4. **Acknowledge:** o servidor confirma e registra a concessão.

**Relação com a segurança:** os registros do servidor DHCP respondem à pergunta "qual computador tinha o IP `10.20.10.42` às 14h05?". E um **servidor DHCP falso** na rede pode entregar um gateway ou um DNS controlado pelo atacante a quem se conectar, desviando o tráfego.

### HTTP: a linguagem da web

**O problema:** um padrão para pedir e entregar documentos, imagens e dados entre clientes (navegadores, aplicativos) e servidores.

**O que é:** o **HTTP** (_Hypertext Transfer Protocol_, "protocolo de transferência de hipertexto", [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)) é um protocolo de **pedido e resposta**: o cliente pede, o servidor responde. A porta padrão é **80**. As versões HTTP/1.1 e HTTP/2 usam TCP, e o HTTP/3 usa QUIC, sobre UDP.

Um pedido HTTP/1.1, que é texto legível:

```http
GET /precos HTTP/1.1
Host: www.hanabipay.example
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...
Accept: text/html
Cookie: sessao=8f3a...
```

| Parte | Significado |
|---|---|
| `GET` | O **método**: o que se quer fazer. `GET` busca, `POST` envia dados, `PUT` substitui, `DELETE` apaga |
| `/precos` | O caminho do recurso pedido |
| `Host` | Qual site, já que um mesmo servidor pode hospedar vários |
| `User-Agent` | O programa que fez o pedido, como declarado por ele mesmo |
| `Cookie` | Dados que o servidor pediu para o navegador guardar, como o identificador da sessão de login |

A resposta começa com um **código de status**:

| Código | Significado |
|---|---|
| `200` | OK |
| `301`, `302` | Redirecionamento para outro endereço |
| `401` | É preciso se autenticar |
| `403` | Proibido: autenticado, mas sem permissão |
| `404` | Não encontrado |
| `500` | Erro interno do servidor |

**Relação com a segurança:**

- O `User-Agent` é **declarado pelo cliente** e pode ser qualquer coisa. Ainda assim, valores incomuns (`python-requests/2.31`, `curl/8.5`, ou um navegador desatualizado há anos) chamam a atenção quando vêm de uma estação.
- **Pedidos `POST` periódicos** para o mesmo destino, em intervalos regulares, podem indicar um malware se comunicando com o atacante (_beaconing_).
- Muitas **sequências de `401`/`403`** podem indicar tentativas de adivinhar senhas ou de acessar áreas restritas, e uma rajada de `404` costuma indicar uma ferramenta varrendo caminhos.
- **Cookies de sessão** são tão valiosos quanto senhas: quem rouba o cookie entra na conta sem precisar da senha nem do MFA. Você vai reencontrar isso em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/).

### HTTPS e TLS: o HTTP dentro de um cofre

O HTTP puro viaja em texto legível: qualquer intermediário pode ler e alterar. O **HTTPS** é o HTTP transportado dentro de uma camada de criptografia chamada **TLS** (_Transport Layer Security_, "segurança da camada de transporte", [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) para a versão 1.3), na porta **443**. O TLS garante três coisas:

- **Confidencialidade:** ninguém no caminho lê o conteúdo.
- **Integridade:** ninguém no caminho altera o conteúdo sem ser percebido.
- **Autenticidade do servidor:** um **certificado digital** prova que o servidor é mesmo `www.hanabipay.example`.

**O que continua visível para quem observa a rede**, mesmo com HTTPS: os IPs e as portas, o tamanho e o horário de cada pacote, e, na maioria dos casos, o **nome do site** pedido no começo da conexão, num campo chamado **SNI** (_Server Name Indication_). O caminho da página, os cookies e o conteúdo ficam cifrados.

Isso muda o trabalho de quem analisa tráfego: para HTTPS, a análise é de **metadados**. O funcionamento do TLS, dos certificados e das chaves está em [Criptografia aplicada](/fundamentos/criptografia/), e a análise dos metadados em [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/).

### SMB: as pastas compartilhadas do Windows

O **SMB** (_Server Message Block_), porta **445/TCP**, é o protocolo que o Windows usa para compartilhar arquivos e impressoras e para muitas tarefas de administração remota. Quando a Marina abre `\\FS01\Financeiro`, é SMB. Todo Windows tem compartilhamentos administrativos ocultos: `C$` (o disco C), `ADMIN$` (a pasta do Windows) e `IPC$` (comunicação entre processos).

**Relação com a segurança:** o SMB é a estrada principal da **movimentação lateral** em redes Windows: atacantes copiam ferramentas para `ADMIN$` de outro computador e as executam remotamente. Também é por SMB que um ransomware cifra as pastas compartilhadas. A versão antiga, **SMBv1**, tinha falhas graves: a vulnerabilidade MS17-010, explorada pelo EternalBlue, permitiu ao ransomware WannaCry se espalhar sozinho por milhares de redes em 2017. O SMBv1 deve estar desativado.

### RDP: a área de trabalho remota

O **RDP** (_Remote Desktop Protocol_), porta **3389**, permite usar a tela de outro computador Windows como se estivesse na frente dele. É a ferramenta de trabalho do Rafael para administrar servidores.

**Relação com a segurança:** RDP exposto para a internet é uma das portas de entrada mais comuns de ransomware, por adivinhação de senhas ou por credenciais vazadas. Dentro da rede, **RDP de uma estação comum para outra estação** é raro no uso normal e costuma indicar movimentação lateral.

### SSH: o acesso remoto seguro

O **SSH** (_Secure Shell_), porta **22**, dá acesso cifrado à linha de comando de outro computador, principalmente Linux. O Rafael usa SSH para administrar o `SRV-API01`. O SSH também consegue criar **túneis**, que transportam outras conexões dentro dele (com as opções `-L`, `-R` e `-D` do cliente OpenSSH).

**Relação com a segurança:** servidores SSH expostos recebem tentativas de adivinhação de senha o tempo todo, vindas de robôs na internet. Túneis SSH saindo de um servidor para fora podem servir para contornar o firewall. E conexões SSH **saindo** de um servidor que normalmente só as recebe merecem atenção.

### LDAP: consultar o diretório

O **LDAP** (_Lightweight Directory Access Protocol_), portas **389** e **636** (LDAPS, cifrado), é usado para consultar e alterar diretórios de usuários e computadores, como o Active Directory. Computadores do domínio o usam o tempo todo para buscar informações.

**Relação com a segurança:** depois de entrar numa rede Windows, atacantes fazem consultas LDAP em massa para mapear usuários, grupos e caminhos até a conta de administrador. Ferramentas como o BloodHound automatizam isso. Volume anormal de consultas LDAP vindas de uma estação é um indicador clássico.

### Kerberos e NTLM: provar quem você é

O **Kerberos**, porta **88**, é o protocolo de autenticação do Active Directory: é ele que permite à Marina fazer login uma vez e acessar pastas e sistemas sem digitar a senha de novo. O **NTLM** é um protocolo de autenticação mais antigo, ainda usado como alternativa. Os dois exigem conceitos de identidade e criptografia que vêm em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/) e [Active Directory](/fundamentos/active-directory/).

### NTP: todos com a mesma hora

O **NTP** (_Network Time Protocol_, [RFC 5905](https://www.rfc-editor.org/rfc/rfc5905)), porta **123/UDP**, sincroniza os relógios dos computadores com servidores de referência.

Parece um detalhe, mas é crítico para a segurança. Com relógios dessincronizados, a linha do tempo de uma investigação fica errada, porque eventos parecem acontecer antes de suas causas. Além disso, o Kerberos recusa autenticações quando o relógio de um computador está muito diferente do controlador de domínio, por padrão a mais de 5 minutos.

### E-mail e syslog, de passagem

- **E-mail:** o **SMTP** (portas 25 e 587) envia mensagens entre servidores, e o **IMAP** (porta 993, com TLS) permite ao programa de e-mail ler a caixa postal. Na Hanabi Pay, o e-mail é do Microsoft 365, e as investigações usam os logs da nuvem ([Nuvem](/nuvem-automacao/nuvem/)).
- **Syslog:** protocolo para enviar logs pela rede, tradicionalmente na porta 514/UDP. É assim que o firewall `FW01` envia os registros ao SIEM. Veja [Logs, eventos e telemetria](/logs/logs-e-telemetria/).

## Resumo: protocolos, portas e camadas

| Protocolo | Camada (TCP/IP) | Transporte e porta | Para que serve |
|---|---|---|---|
| Ethernet / Wi-Fi | Acesso à rede | — | Entregar na rede local, por MAC |
| ARP | Acesso à rede / Internet | — | Descobrir o MAC de um IP |
| IP | Internet | — | Levar pacotes entre redes |
| ICMP | Internet | — | Avisos e diagnóstico (`ping`) |
| TCP | Transporte | — | Entrega confiável, com conexão |
| UDP | Transporte | — | Entrega rápida, sem conexão |
| DNS | Aplicação | UDP/TCP 53 | Traduzir nomes em IPs |
| DHCP | Aplicação | UDP 67/68 | Configurar a rede automaticamente |
| HTTP | Aplicação | TCP 80 | Web sem criptografia |
| HTTPS | Aplicação | TCP 443 (e UDP 443 no HTTP/3) | Web com TLS |
| SMB | Aplicação | TCP 445 | Arquivos e administração no Windows |
| RDP | Aplicação | TCP 3389 (e UDP 3389) | Área de trabalho remota |
| SSH | Aplicação | TCP 22 | Linha de comando remota cifrada |
| LDAP / LDAPS | Aplicação | TCP 389 / 636 | Consultar diretórios |
| Kerberos | Aplicação | TCP/UDP 88 | Autenticação no Active Directory |
| NTP | Aplicação | UDP 123 | Sincronizar relógios |
| Syslog | Aplicação | UDP 514 (ou TCP) | Enviar logs |

O capítulo [Segurança de rede](/redes/seguranca-de-rede/) traz, para cada um desses protocolos, o que observar numa investigação.

## Exercícios

1. Explique o encapsulamento com suas palavras. Em que camada está o endereço MAC? E a porta?
2. Por que o DNS usa UDP na maioria das consultas, e não TCP?
3. Um registro mostra muitos pacotes SYN de `10.20.10.42` para as portas 22, 80, 135, 139, 443, 445 e 3389 de vários servidores, sem nenhuma conexão completa. O que isso sugere? Que explicação legítima você investigaria?
4. Por que um filtro de firewall que olha só IPs e portas não consegue bloquear uma página maliciosa específica de um site que também tem páginas legítimas?
5. Um servidor responde ao `ping` com `ttl=64`, e outro com `ttl=127`. O que cada valor sugere?
6. O que um observador na rede consegue saber de uma conexão HTTPS da Marina, e o que não consegue?

<details>
<summary>Respostas comentadas</summary>

1. Cada camada coloca os dados da camada de cima dentro de um "envelope" próprio, acrescentando um cabeçalho com as informações de que precisa. O MAC está no cabeçalho da camada de **enlace** (Ethernet); a porta, no cabeçalho da camada de **transporte** (TCP ou UDP).
2. Porque a consulta e a resposta normalmente cabem num único datagrama. Abrir uma conexão TCP custaria uma ida e volta a mais só para combinar a conversa. Se a resposta se perder, a aplicação simplesmente pergunta de novo. O TCP é usado quando a resposta é grande demais ou em transferências de zona entre servidores.
3. Uma **varredura de portas** a partir da estação da Marina: alguém está descobrindo quais serviços existem nos servidores. Explicações a investigar: uma ferramenta de inventário ou de vulnerabilidades autorizada (mas ela rodaria de uma estação de financeiro?), um software mal configurado ou, a hipótese preocupante, um invasor fazendo reconhecimento a partir da máquina dela. O primeiro passo é descobrir **qual processo** gerou os pacotes, pelo EDR.
4. Porque o firewall de camadas 3 e 4 só vê o IP e a porta do servidor, que são os mesmos para todas as páginas do site. O caminho da página está na camada de aplicação (e, com HTTPS, cifrado). Para isso existem proxies e filtros de camada 7.
5. `64` é o valor inicial típico do Linux, sem roteadores no meio. `127` sugere um valor inicial de 128 (Windows), com um roteador no caminho que diminuiu o TTL em 1. É só uma pista: o valor inicial pode ser alterado.
6. Consegue ver os IPs e as portas, o horário, a quantidade e o tamanho dos pacotes e, em geral, o nome do site (SNI). Não consegue ver o caminho da página, os cookies, o que foi digitado nem o conteúdo das respostas.

</details>

## Fontes

- ISO/IEC 7498-1:1994, _Open Systems Interconnection — Basic Reference Model_.
- IETF. [RFC 1122: Requirements for Internet Hosts — Communication Layers](https://www.rfc-editor.org/rfc/rfc1122).
- IETF. [RFC 826 (ARP)](https://www.rfc-editor.org/rfc/rfc826), [RFC 791 (IPv4)](https://www.rfc-editor.org/rfc/rfc791), [RFC 792 (ICMP)](https://www.rfc-editor.org/rfc/rfc792).
- IETF. [RFC 9293 (TCP)](https://www.rfc-editor.org/rfc/rfc9293) e [RFC 768 (UDP)](https://www.rfc-editor.org/rfc/rfc768).
- IETF. [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034) e [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035) (DNS), [RFC 8484 (DoH)](https://www.rfc-editor.org/rfc/rfc8484), [RFC 7858 (DoT)](https://www.rfc-editor.org/rfc/rfc7858).
- IETF. [RFC 2131 (DHCP)](https://www.rfc-editor.org/rfc/rfc2131).
- IETF. [RFC 9110 (HTTP Semantics)](https://www.rfc-editor.org/rfc/rfc9110), [RFC 9112 (HTTP/1.1)](https://www.rfc-editor.org/rfc/rfc9112), [RFC 9000 (QUIC)](https://www.rfc-editor.org/rfc/rfc9000), [RFC 9114 (HTTP/3)](https://www.rfc-editor.org/rfc/rfc9114).
- IETF. [RFC 8446 (TLS 1.3)](https://www.rfc-editor.org/rfc/rfc8446) e [RFC 6066 (SNI)](https://www.rfc-editor.org/rfc/rfc6066).
- IETF. [RFC 5905 (NTPv4)](https://www.rfc-editor.org/rfc/rfc5905), [RFC 4511 (LDAP)](https://www.rfc-editor.org/rfc/rfc4511), [RFC 4120 (Kerberos V5)](https://www.rfc-editor.org/rfc/rfc4120), [RFC 4253 (SSH)](https://www.rfc-editor.org/rfc/rfc4253), [RFC 5424 (Syslog)](https://www.rfc-editor.org/rfc/rfc5424).
- Microsoft Learn. [[MS-SMB2]: Server Message Block Protocol Versions 2 and 3](https://learn.microsoft.com/openspecs/windows_protocols/ms-smb2/), [Microsoft Security Bulletin MS17-010](https://learn.microsoft.com/security-updates/securitybulletins/2017/ms17-010) e [How to detect, enable and disable SMBv1](https://learn.microsoft.com/windows-server/storage/file-server/troubleshoot/detect-enable-and-disable-smbv1-v2-v3).
- Microsoft Learn. [Maximum tolerance for computer clock synchronization](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/maximum-tolerance-for-computer-clock-synchronization).
- Linux man-pages. [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html), [ping(8)](https://man7.org/linux/man-pages/man8/ping.8.html); ISC. [dig](https://bind9.readthedocs.io/en/latest/manpages.html#dig-dns-lookup-utility).
- Microsoft Learn. [Get-NetTCPConnection](https://learn.microsoft.com/powershell/module/nettcpip/get-nettcpconnection) e [Resolve-DnsName](https://learn.microsoft.com/powershell/module/dnsclient/resolve-dnsname).
