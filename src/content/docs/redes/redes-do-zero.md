---
title: Redes do zero
description: "O que é uma rede, por que computadores conversam e como os dados vão de uma máquina a outra: meios de transmissão, placas de rede, endereços físicos (MAC) e lógicos (IP), sub-redes, roteadores, NAT e portas. Sem pressupor nenhum conhecimento prévio."
nivel: fundamental
prerequisitos:
  - computacao/dados-e-codificacao
sidebar:
  order: 1
---

**Em poucas palavras:** uma **rede** é um conjunto de dispositivos ligados entre si para trocar dados. Para que uma mensagem chegue ao destino certo, cada dispositivo tem **endereços**: um endereço **físico** (MAC), gravado na placa de rede e usado para entregar dados na rede local, e um endereço **lógico** (IP), que indica onde o dispositivo está e permite alcançá-lo de qualquer lugar. Dentro do dispositivo, as **portas** indicam qual programa deve receber cada mensagem. Este capítulo constrói essas ideias passo a passo. Elas sustentam todo o resto do livro: quase todo ataque passa por uma rede, e quase todo registro de segurança traz um endereço e uma porta.

## Por que computadores conversam

Um computador isolado só sabe o que está dentro dele. Ligado a outros, ele pode:

- **Compartilhar recursos:** uma impressora para o andar inteiro, uma pasta de arquivos para o departamento, um banco de dados para todos os sistemas.
- **Trocar informação:** e-mail, mensagens, chamadas de vídeo.
- **Usar serviços remotos:** abrir um site, consultar o saldo no banco, salvar arquivos na nuvem.

Nos anos 1960, computadores eram caríssimos e ficavam em poucas universidades e centros militares. A rede **ARPANET**, financiada pelo Departamento de Defesa dos EUA, começou a ligá-los em 1969 para que pesquisadores compartilhassem essas máquinas. Em 1983 ela adotou o conjunto de protocolos **TCP/IP**, que é a base da internet até hoje. O que mudou de lá para cá foi a escala: bilhões de dispositivos falando as mesmas regras.

**A outra face:** tudo o que permite compartilhar também permite atacar. Se a pasta do financeiro está acessível pela rede para quem trabalha no financeiro, ela também está acessível para quem conseguir se passar por alguém do financeiro. A rede é o caminho que o atacante percorre para entrar, se espalhar e levar os dados embora.

## Como os dados viajam

### Em pedaços

Quando a Marina envia uma planilha de 5 MB pelo e-mail, a rede não transmite um bloco único de 5 MB. A mensagem é dividida em **pedaços pequenos**, normalmente de até cerca de 1.500 bytes cada, e cada pedaço viaja com um rótulo dizendo de onde veio, para onde vai e qual a sua posição na sequência. No destino, os pedaços são remontados.

**Analogia:** é como mandar uma enciclopédia pelo correio em vários envelopes numerados, em vez de numa caixa enorme. Se um envelope se perder, só ele é reenviado. E vários remetentes podem usar o mesmo caminhão ao mesmo tempo, porque os envelopes se misturam e depois cada um segue para o seu endereço.

Esses pedaços com rótulo são chamados, de forma geral, de **pacotes**. Na verdade, cada camada da rede dá um nome diferente para o seu pedaço (quadro, pacote, segmento, datagrama), e o capítulo [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/) explica por quê. Por enquanto, "pacote" basta.

### Por algum meio

Os bits precisam de um meio físico para viajar:

| Meio | Como transmite | Onde aparece |
|---|---|---|
| **Cabo de cobre** (par trançado, o "cabo de rede" com conector RJ-45) | Pulsos elétricos | Estações e servidores dentro do escritório |
| **Fibra óptica** | Pulsos de luz | Ligações entre prédios, entre equipamentos centrais e na internet |
| **Ondas de rádio** (Wi-Fi, 4G/5G) | Sinais de rádio | Notebooks, celulares, rede de visitantes |

Para a segurança, o meio importa: um sinal de Wi-Fi atravessa paredes e pode ser captado do estacionamento, enquanto um cabo exige acesso físico. É por isso que redes sem fio exigem criptografia forte (o padrão atual é o WPA3) e que a rede de visitantes da Hanabi Pay fica isolada da rede interna.

### Por uma interface

A peça que liga o computador ao meio é a **placa de rede**, ou **interface de rede** (NIC, _Network Interface Card_, "placa de interface de rede"). Um notebook comum tem pelo menos duas: uma para cabo (Ethernet) e uma para Wi-Fi. Um servidor pode ter várias, cada uma ligada a uma rede diferente.

Além das interfaces físicas, todo sistema tem interfaces **virtuais**. A mais importante é a de **loopback**, que o computador usa para conversar consigo mesmo. O endereço `127.0.0.1` (ou `localhost`) sempre aponta para a própria máquina. Programas de VPN e de máquinas virtuais também criam interfaces virtuais.

## Endereços físicos: o MAC

### O problema

Numa rede local, vários computadores estão ligados ao mesmo equipamento. Quando um pacote chega, como saber para qual deles entregar?

### O que é

Cada placa de rede sai da fábrica com um identificador de 48 bits, o **endereço MAC** (_Media Access Control_, "controle de acesso ao meio"). Ele é escrito como seis bytes em hexadecimal:

```text
3C-52-82-1A-7F-42      (formato do Windows)
3c:52:82:1a:7f:42      (formato do Linux)
```

Os três primeiros bytes identificam o fabricante (o OUI, _Organizationally Unique Identifier_, registrado no IEEE), e os três últimos são o número de série daquela placa.

### Como é usado

O MAC é usado para entregar dados **dentro da mesma rede local**, de um equipamento para o vizinho. O equipamento que interliga os computadores de uma rede local se chama **switch** (comutador). Ele aprende em qual de suas portas físicas está cada MAC e entrega cada quadro só na porta certa.

**Analogia:** o MAC é como o nome numa porta de escritório. Ele serve para o carteiro interno do prédio entregar a correspondência, mas não ajuda nada a encontrar o prédio numa cidade.

### Limitações importantes

- **O MAC só tem sentido na rede local.** Quando os dados saem da rede local por um roteador, os endereços MAC são trocados a cada passo. Um servidor na internet nunca vê o MAC da estação da Marina.
- **O MAC pode ser alterado por software.** Sistemas modernos até trocam o MAC de propósito em redes Wi-Fi, por privacidade. Por isso o MAC **não é prova de identidade** de um dispositivo.

## Endereços lógicos: o IP

### O problema

O MAC identifica a placa, mas não diz **onde** ela está. Uma rede com bilhões de dispositivos não funcionaria se cada roteador precisasse saber a localização de cada MAC do mundo. É preciso um endereço que indique a localização, como um CEP.

### O que é

O **endereço IP** (_Internet Protocol_, "protocolo de internet") é um endereço lógico, atribuído por configuração, que indica em qual rede o dispositivo está e qual é ele dentro dessa rede. A versão mais usada, o **IPv4**, tem 32 bits, escritos como quatro números de 0 a 255 separados por pontos:

```text
10.20.10.42
```

Cada um dos quatro números representa um byte (8 bits), por isso nenhum passa de 255.

**Analogia:** o IP é o endereço postal, com rua e número. A rua (a parte de **rede**) diz para onde encaminhar; o número (a parte de **host**, o dispositivo) diz qual casa daquela rua.

### Rede e host: a máscara e o /24

Como saber onde termina a "rua" e começa o "número"? É isso que diz a **máscara de sub-rede**, ou, na notação mais moderna, o **prefixo** depois da barra:

```text
10.20.10.42/24
```

O `/24` significa que os **primeiros 24 bits** (os três primeiros números) identificam a rede, e os 8 bits restantes identificam o dispositivo. A mesma informação, escrita como máscara, é `255.255.255.0`.

| Notação | Rede | Dispositivos possíveis | Exemplo na Hanabi Pay |
|---|---|---|---|
| `10.20.10.0/24` | `10.20.10.x` | 254 (de `.1` a `.254`) | Estações |
| `10.20.20.0/24` | `10.20.20.x` | 254 | Servidores |
| `10.20.0.0/16` | `10.20.x.x` | cerca de 65 mil | Toda a rede interna |

Num `/24`, dois endereços são reservados: o primeiro (`.0`) identifica a própria rede, e o último (`.255`) é o endereço de **broadcast**, que fala com todos de uma vez. Por isso sobram 254.

Essa forma de escrever, com barra, se chama **CIDR** (_Classless Inter-Domain Routing_, "roteamento entre domínios sem classes"), definida na [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632). Você vai encontrá-la em regras de firewall, listas de bloqueio e consultas no SIEM: "bloquear `203.0.113.0/24`" significa bloquear os 256 endereços de `203.0.113.0` a `203.0.113.255`.

### Quem dá o endereço?

Um computador pode ter o IP **fixo**, configurado à mão (comum em servidores), ou receber um IP **automaticamente** quando se conecta, por um serviço chamado **DHCP** (_Dynamic Host Configuration Protocol_, "protocolo de configuração dinâmica de hosts"). O DHCP entrega também a máscara, o gateway e os servidores de DNS, que você vai conhecer abaixo.

**Consequência para a investigação:** com DHCP, o mesmo IP pode pertencer a computadores diferentes em dias diferentes. Se um alerta de segunda-feira cita `10.20.10.42`, confirme **qual computador tinha esse IP naquele momento**, consultando os registros do servidor DHCP ou do EDR. Atribuir um evento ao computador errado é um erro clássico.

### Endereços privados e públicos

Os endereços IPv4 são cerca de 4,3 bilhões, menos do que o número de dispositivos no mundo. Para economizar, algumas faixas foram reservadas para uso **privado**, dentro de redes internas, e podem ser repetidas em qualquer empresa ou casa ([RFC 1918](https://www.rfc-editor.org/rfc/rfc1918)):

| Faixa privada | Exemplo comum |
|---|---|
| `10.0.0.0/8` | Redes de empresas (a Hanabi Pay usa `10.20.0.0/16`) |
| `172.16.0.0/12` (de `172.16` a `172.31`) | Redes de empresas, a DMZ da Hanabi Pay, redes do Docker |
| `192.168.0.0/16` | Roteadores domésticos (`192.168.0.1`, `192.168.1.1`) |

Endereços privados **não são alcançáveis pela internet**. Os demais são **públicos**, únicos no mundo e distribuídos por organizações regionais (no Brasil, pelo NIC.br, ligado ao LACNIC).

Outras faixas especiais que você vai encontrar em logs:

| Faixa | Significado |
|---|---|
| `127.0.0.0/8` | Loopback: a própria máquina |
| `169.254.0.0/16` | Endereço automático quando o DHCP falha. Um computador com `169.254.x.x` não conseguiu configurar a rede |
| `0.0.0.0` | "Qualquer endereço" (num serviço que escuta) ou "nenhum ainda" |
| `255.255.255.255` | Broadcast para a rede local inteira |

### IPv6, em uma página

Para resolver a falta de endereços, foi criado o **IPv6**, com 128 bits, escritos em oito grupos hexadecimais:

```text
2001:0db8:0000:0000:0000:0000:0000:0042   →   2001:db8::42
```

Zeros à esquerda podem ser omitidos, e uma sequência de grupos zerados vira `::`, uma única vez no endereço. A faixa `2001:db8::/32` é reservada para documentação ([RFC 3849](https://www.rfc-editor.org/rfc/rfc3849)), como as faixas IPv4 que este livro usa nos exemplos.

**Para a segurança:** muitos sistemas têm IPv6 ativo sem que ninguém perceba. Se o firewall e o monitoramento só olham IPv4, o tráfego IPv6 passa sem ser visto. Ao investigar, lembre que um mesmo computador pode aparecer com endereços IPv4 e IPv6.

## Do vizinho ao mundo: switches, roteadores e gateway

- O **switch** liga dispositivos de uma **mesma rede local**, entregando por MAC.
- O **roteador** liga **redes diferentes** e decide, olhando o IP de destino, por qual caminho encaminhar cada pacote. A internet é, literalmente, uma rede de redes ligadas por roteadores.
- O **gateway padrão** (_default gateway_) é o roteador para onde um computador envia tudo o que **não** é da sua própria rede. É a "porta de saída" do bairro.

Quando a estação da Marina (`10.20.10.42/24`) quer falar com:

- **`10.20.10.50`**: está na mesma rede (`10.20.10.x`), então ela entrega direto, pelo switch.
- **`10.20.20.30`** (o servidor de arquivos): está em outra rede, então ela envia ao gateway, `10.20.10.1` (o firewall `FW01`), que encaminha para a rede dos servidores.
- **Um site na internet**: também vai para o gateway, que encaminha para a internet.

Redes locais podem ser divididas logicamente no mesmo switch, criando **VLANs** (_Virtual LANs_, "redes locais virtuais"). A Hanabi Pay separa estações, servidores e TI em VLANs diferentes, e todo tráfego entre elas passa pelo firewall, que aplica regras. Essa separação se chama **segmentação** e é uma das defesas mais eficazes contra a propagação de um ataque ([Segurança de rede](/redes/seguranca-de-rede/)).

| Tipo de rede | O que é | Exemplo |
|---|---|---|
| **LAN** (_Local Area Network_) | Rede local, num prédio ou andar | Os computadores da Hanabi Pay em São Paulo |
| **WAN** (_Wide Area Network_) | Rede que liga locais distantes | O link entre a sede e uma filial |
| **Internet** | A rede mundial de redes públicas | Tudo o que está fora do firewall |

## NAT: muitos computadores, um endereço

Se os endereços privados não são alcançáveis pela internet, como a Marina abre um site? O firewall faz **NAT** (_Network Address Translation_, "tradução de endereços de rede"): quando um pacote sai, ele troca o IP privado de origem (`10.20.10.42`) pelo seu IP público (`198.51.100.10`) e anota a troca numa tabela. Quando a resposta chega, ele consulta a tabela e devolve o pacote ao computador certo.

<figure class="figura">
<a href="/figuras/nat.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/nat-vertical.svg">
<img src="/figuras/nat.svg" width="1010" height="632" loading="lazy" alt="Figura 1, NAT, entre a estação da Marina (10.20.10.42, porta 52143), o FW01 com NAT (198.51.100.10) e um site na internet (203.0.113.10, porta 443). 1: o pacote sai da estação com origem 10.20.10.42:52143. 2: o firewall troca a origem por 198.51.100.10:40211 e anota a troca. 3: a resposta do site volta para 198.51.100.10:40211. 4: o firewall consulta a tabela e devolve o pacote para 10.20.10.42:52143. Nota: para a internet, a empresa inteira tem um IP só; quem estava por trás de uma conexão, naquele minuto, só os registros de NAT do firewall dizem.">
</picture>
</a>
</figure>

**Consequência para a investigação:** para um servidor na internet, **toda a Hanabi Pay aparece com o mesmo IP**, `198.51.100.10`. Se um parceiro reclamar de um ataque vindo desse endereço, só os **registros de NAT do firewall** dizem qual computador interno estava por trás daquela conexão, naquele minuto. Sem esses registros, não há como saber.

## Portas: o endereço do programa

### O problema

O IP leva o pacote até o computador certo. Mas o servidor `DC01` roda vários serviços ao mesmo tempo: autenticação, DNS, compartilhamento de arquivos. Quando um pacote chega, qual programa deve recebê-lo?

### O que é

Uma **porta** é um número de 0 a 65535 que identifica um serviço, ou uma conversa, dentro de um computador. Se o IP é o endereço do prédio, a porta é o número do apartamento.

- **Servidores** ficam "escutando" em portas conhecidas: um servidor web escuta na porta **443** (HTTPS), um servidor de acesso remoto SSH na **22**.
- **Clientes** usam uma porta **temporária** (ou efêmera), escolhida pelo sistema para cada conversa. No Windows, normalmente entre 49152 e 65535; no Linux, entre 32768 e 60999.

Uma conversa de rede é identificada por cinco informações, a **5-tupla**: IP de origem, porta de origem, IP de destino, porta de destino e protocolo. Por exemplo:

```text
10.20.10.42 : 52143   →   203.0.113.10 : 443    (TCP)
 IP origem   porta        IP destino     porta    protocolo
             temporária                  do serviço
```

Leia assim: "a estação da Marina, usando a porta temporária 52143, abriu uma conexão com o serviço HTTPS do servidor `203.0.113.10`". Você vai ler essa estrutura em praticamente todo log de rede.

### As portas são convenções

A IANA (_Internet Assigned Numbers Authority_), entidade que coordena números da internet, mantém um registro oficial de quais portas pertencem a quais serviços. As portas de 0 a 1023 são as **bem conhecidas** (_well-known_). Mas **porta não é protocolo**: nada impede alguém de rodar um servidor web na porta 22, ou um programa malicioso na porta 443 para se misturar ao tráfego da web.

| Porta | Serviço habitual |
|---|---|
| 22 | SSH (acesso remoto seguro) |
| 53 | DNS (tradução de nomes) |
| 80 | HTTP (web sem criptografia) |
| 443 | HTTPS (web com criptografia) |
| 445 | SMB (compartilhamento de arquivos do Windows) |
| 3389 | RDP (área de trabalho remota do Windows) |

O capítulo [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/) explica cada um desses serviços.

## Na prática: ver a própria configuração de rede

### No Windows

**Problema:** descobrir o IP, a máscara, o gateway, os servidores de DNS e o MAC de uma estação. É uma das primeiras coisas a anotar numa investigação, para saber "quem era quem" na rede.

```text
ipconfig /all
```

`ipconfig` mostra a configuração de rede, e `/all` inclui todos os detalhes (sem ele, MAC e DNS não aparecem). Saída de exemplo da estação da Marina, fictícia e encurtada:

```text
Nome do host. . . . . . . . . . . . . : HNB-WS-042
Sufixo DNS primário . . . . . . . . . : corp.hanabipay.example

Adaptador Ethernet Ethernet:
   Endereço Físico . . . . . . . . . . : 3C-52-82-1A-7F-42
   DHCP Habilitado . . . . . . . . . . : Sim
   Endereço IPv4 . . . . . . . . . . . : 10.20.10.42(Preferencial)
   Máscara de Sub-rede . . . . . . . . : 255.255.255.0
   Concessão Obtida. . . . . . . . . . : domingo, 13 de dezembro de 2026 08:01:12
   Gateway Padrão. . . . . . . . . . . : 10.20.10.1
   Servidor DHCP . . . . . . . . . . . : 10.20.20.10
   Servidores DNS. . . . . . . . . . . : 10.20.20.10
                                         10.20.20.11
```

**Como interpretar:**

| Linha | O que diz |
|---|---|
| Endereço Físico | O MAC da placa de rede |
| DHCP Habilitado: Sim | O IP foi recebido automaticamente e pode mudar |
| Endereço IPv4 e Máscara | `10.20.10.42/24`: rede das estações |
| Concessão Obtida | Desde quando ela tem esse IP. Útil para saber se o IP era dela na hora de um evento |
| Gateway Padrão | `FW01`, para onde vai tudo o que não é da rede local |
| Servidor DHCP e DNS | `DC01` e `DC02`, como descrito no [ambiente](/comece-aqui/hanabi-pay/) |

**O que seria estranho:** um servidor DNS diferente dos controladores de domínio (por exemplo, `203.0.113.53`) indicaria que alguém, ou algum programa malicioso, alterou a configuração para desviar as consultas de nomes.

### No Linux

No servidor `SRV-API01`, os comandos equivalentes são do pacote `iproute2`:

```bash
ip -brief address
ip route
```

`ip address` mostra os endereços de cada interface; a opção `-brief` resume uma interface por linha. `ip route` mostra a tabela de rotas, ou seja, por onde o sistema envia cada destino. Saída de exemplo:

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens18            UP             10.20.20.60/24

default via 10.20.20.1 dev ens18
10.20.20.0/24 dev ens18 proto kernel scope link src 10.20.20.60
```

**Como interpretar:** a interface `lo` é o loopback. A `ens18` é a placa de rede, ativa (`UP`), com o IP `10.20.20.60/24`. Na tabela de rotas, `default via 10.20.20.1` é o gateway padrão: tudo o que não for da rede `10.20.20.0/24` vai para o firewall. A segunda linha diz que a própria rede é alcançada diretamente pela `ens18`.

O comando antigo `ifconfig` ainda aparece em muitos tutoriais, mas foi substituído pelo `ip` na maioria das distribuições.

## Juntando tudo

Quando a Marina abre a pasta `\\FS01\Financeiro`:

1. A estação descobre o IP de `FS01`: é `10.20.20.30`. Como ela descobre, a partir do nome, é assunto do DNS, no próximo capítulo.
2. Ela compara com a própria rede: `10.20.20.30` não está em `10.20.10.0/24`, então o pacote vai para o gateway `10.20.10.1`.
3. Na rede local, o pacote é entregue ao MAC do gateway.
4. O firewall confere as regras: estações podem acessar o servidor de arquivos na porta 445? Sim. Ele encaminha o pacote para a rede dos servidores.
5. O pacote chega a `10.20.20.30`, porta 445, onde o serviço de compartilhamento de arquivos o recebe.
6. A resposta faz o caminho inverso.

Repare quantos lugares podem registrar essa conversa: a estação, o firewall, o servidor de arquivos. Cada um vê uma parte. Montar a história inteira a partir dessas partes é o trabalho que você vai aprender nas Partes V a VIII.

## Exercícios

1. Qual a diferença entre endereço MAC e endereço IP? Qual dos dois um servidor na internet consegue ver?
2. O IP `10.20.30.7/24` está na mesma rede que `10.20.10.42/24`? Para falar com ele, a estação da Marina envia o pacote direto ou ao gateway?
3. Quantos endereços existem em `203.0.113.0/24`? E em `10.20.0.0/16`?
4. Um computador da Hanabi Pay aparece com o IP `169.254.12.7`. O que provavelmente aconteceu?
5. Um parceiro informa que recebeu tentativas de ataque de `198.51.100.10` às 14h05. Por que isso, sozinho, não identifica o computador responsável? Onde você procuraria?
6. Na 5-tupla `10.20.10.42:52143 → 203.0.113.10:443 TCP`, quem é o cliente e quem é o servidor? Como você sabe?

<details>
<summary>Respostas comentadas</summary>

1. O MAC identifica a placa de rede e só é usado dentro da rede local; o IP indica a localização lógica e permite alcançar o dispositivo de outras redes. Um servidor na internet vê apenas o **IP**, e no caso da Hanabi Pay, o IP público do NAT, nunca o MAC.
2. Não. Com `/24`, a rede é definida pelos três primeiros números: `10.20.30` é diferente de `10.20.10`. A estação envia ao **gateway** (`10.20.10.1`), que encaminha entre as VLANs.
3. `/24` deixa 8 bits para hosts: 2⁸ = **256** endereços (254 utilizáveis). `/16` deixa 16 bits: 2¹⁶ = **65.536** endereços.
4. O computador não conseguiu receber configuração do servidor DHCP e atribuiu a si mesmo um endereço automático. Provavelmente está sem rede: cabo desconectado, falha no DHCP ou porta do switch desativada, por exemplo depois de um isolamento.
5. Porque `198.51.100.10` é o IP público do NAT, compartilhado por toda a empresa. É preciso consultar os **registros de NAT do firewall** às 14h05, buscando conexões para o IP do parceiro, para descobrir o IP interno. Depois, os registros do DHCP ou do EDR dizem qual computador tinha aquele IP interno naquele horário.
6. O cliente é `10.20.10.42`, que usa uma porta **temporária** (52143). O servidor é `203.0.113.10`, que escuta numa porta **conhecida** (443, HTTPS). Em geral, porta alta e aleatória indica o cliente, e porta conhecida indica o serviço. Mas isso é uma convenção, e não uma regra garantida.

</details>

## Fontes

- IETF. [RFC 791: Internet Protocol (IPv4)](https://www.rfc-editor.org/rfc/rfc791) e [RFC 8200: IPv6](https://www.rfc-editor.org/rfc/rfc8200).
- IETF. [RFC 1918: Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918).
- IETF. [RFC 4632: Classless Inter-domain Routing (CIDR)](https://www.rfc-editor.org/rfc/rfc4632).
- IETF. [RFC 3927: Dynamic Configuration of IPv4 Link-Local Addresses](https://www.rfc-editor.org/rfc/rfc3927) e [RFC 3849: IPv6 Address Prefix Reserved for Documentation](https://www.rfc-editor.org/rfc/rfc3849).
- IETF. [RFC 2131: Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131).
- IETF. [RFC 3022: Traditional IP Network Address Translator](https://www.rfc-editor.org/rfc/rfc3022) e [RFC 6335: IANA Procedures for Port Numbers](https://www.rfc-editor.org/rfc/rfc6335).
- IANA. [Service Name and Transport Protocol Port Number Registry](https://www.iana.org/assignments/service-names-port-numbers/).
- IEEE. [Registration Authority (OUI)](https://standards.ieee.org/products-programs/regauth/).
- Microsoft Learn. [ipconfig](https://learn.microsoft.com/windows-server/administration/windows-commands/ipconfig) e [The default dynamic port range for TCP/IP has changed](https://learn.microsoft.com/troubleshoot/windows-server/networking/default-dynamic-port-range-tcpip-chang).
- Linux man-pages. [ip(8)](https://man7.org/linux/man-pages/man8/ip.8.html) e [ip-sysctl (ip_local_port_range)](https://docs.kernel.org/networking/ip-sysctl.html).
