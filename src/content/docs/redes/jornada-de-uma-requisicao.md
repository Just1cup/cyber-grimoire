---
title: A jornada de uma requisição
description: "O que acontece, passo a passo, entre digitar um endereço no navegador e ver a página: DNS, ARP, TCP, TLS, HTTP, NAT e a resposta do servidor. Depois, o mesmo pedido dentro da Hanabi Pay, mostrando o que cada equipamento registra e por que cada um enxerga um IP de origem diferente."
nivel: basico
prerequisitos:
  - redes/modelos-e-protocolos
sidebar:
  order: 3
---

**Em poucas palavras:** abrir uma página parece instantâneo, mas envolve uma dúzia de etapas: descobrir o IP do site pelo **DNS**, achar a saída da rede local com o **ARP**, abrir uma conexão **TCP**, combinar a criptografia com o **TLS**, fazer o pedido **HTTP**, atravessar o **NAT** e vários roteadores e, por fim, receber a resposta. Este capítulo percorre essa jornada inteira, primeiro numa rede doméstica e depois dentro da Hanabi Pay. A lição mais importante para quem investiga está no fim: **cada equipamento do caminho vê e registra uma parte diferente da mesma conversa**.

## O cenário

A Marina precisa baixar uma fatura no portal de um fornecedor. Ela digita no navegador:

```text
https://www.fornecedor.example/faturas
```

Vamos acompanhar esse pedido duas vezes:

1. **Em casa**, no notebook dela, ligado ao Wi-Fi doméstico. É o caminho mais simples, bom para entender cada etapa.
2. **No escritório**, na estação `HNB-WS-042`, onde há proxy, firewall e monitoramento. É o caminho que você vai investigar no trabalho.

*(Cenário fictício. O portal `www.fornecedor.example` tem o IP `203.0.113.10`.)*

## Etapa 0: o que está escrito no endereço

Um endereço web, ou **URL** (_Uniform Resource Locator_, "localizador uniforme de recursos"), tem partes com funções diferentes:

<figure class="figura">
<a href="/figuras/url-partes.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/url-partes-vertical.svg">
<img src="/figuras/url-partes.svg" width="1010" height="409" loading="lazy" alt="Figura 1, as partes da URL https://www.fornecedor.example/faturas?mes=11. 1, esquema, https: o protocolo, HTTP sobre TLS, porta 443 por padrão. 2, host, www.fornecedor.example: o nome do servidor, que precisa virar um IP. 3, caminho, /faturas: qual recurso dentro do site. 4, consulta (query), ?mes=11: parâmetros extras.">
</picture>
</a>
</figure>

Como a URL não diz a porta, o navegador usa a padrão do esquema: **443** para `https`. O navegador também confere se já tem uma conexão aberta com esse site que possa reaproveitar, e se a página está em cache. Vamos supor que é a primeira visita do dia.

## Etapa 1: descobrir o IP (DNS)

O navegador sabe o **nome** (`www.fornecedor.example`), mas a rede só entrega pacotes para **IPs**. Primeiro, ele procura em lugares cada vez mais distantes:

1. **Cache do navegador** e **cache do sistema operacional:** se o nome foi consultado há pouco, a resposta ainda está guardada.
2. **Arquivo `hosts`:** uma lista local de nomes e IPs (`C:\Windows\System32\drivers\etc\hosts` no Windows, `/etc/hosts` no Linux). Quase sempre vazia, mas malwares às vezes a alteram para desviar sites.
3. **Resolvedor DNS:** em casa, normalmente o próprio roteador Wi-Fi, que repassa a pergunta para o resolvedor do provedor de internet.

O resolvedor, se não tiver a resposta em cache, faz a busca recursiva que você viu no capítulo anterior:

<figure class="figura">
<a href="/figuras/dns-recursivo.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/dns-recursivo-vertical.svg">
<img src="/figuras/dns-recursivo.svg" width="1010" height="892" loading="lazy" alt="Figura 2, a busca recursiva do DNS entre o notebook da Marina, o resolvedor do provedor, o servidor raiz, o servidor do TLD .example e o servidor autoritativo de fornecedor.example. 1: o notebook pergunta ao resolvedor o registro A de www.fornecedor.example. 2: o resolvedor pergunta à raiz quem cuida de .example e ouve “pergunte ao servidor X”. 3: pergunta ao TLD quem cuida de fornecedor.example e ouve “pergunte ao servidor Y”. 4: pergunta ao autoritativo o registro A de www.fornecedor.example e recebe a resposta final, 203.0.113.10, com TTL 300. 5: o resolvedor guarda em cache e responde 203.0.113.10 ao notebook. Nota: o notebook faz uma pergunta só; quem corre atrás das respostas é o resolvedor.">
</picture>
</a>
</figure>

Cada pergunta e resposta é um datagrama **UDP** para a porta **53**. Ao fim, o notebook guarda `203.0.113.10` em cache por até 300 segundos.

**O que pode dar errado, ou ser abusado:** se o resolvedor for trocado por um malicioso, ou se o arquivo `hosts` for alterado, o nome correto leva a um IP errado, possivelmente uma página falsa idêntica à verdadeira. É por isso que a próxima etapa de segurança, o certificado TLS, é tão importante.

## Etapa 2: achar a saída da rede local (roteamento e ARP)

O notebook tem o IP `192.168.0.15/24`. O destino `203.0.113.10` não está na rede `192.168.0.x`, então o pacote precisa ir para o **gateway padrão**, o roteador Wi-Fi em `192.168.0.1`.

Para entregar um quadro ao roteador na rede local, o notebook precisa do **MAC** dele. Se não estiver no cache ARP, ele pergunta por broadcast: "quem tem `192.168.0.1`?". O roteador responde com o seu MAC.

Repare: o pacote vai ter **IP de destino** `203.0.113.10` (o site), mas **MAC de destino** do roteador (o próximo passo). O IP diz o destino final; o MAC diz só o vizinho seguinte.

## Etapa 3: abrir a conexão (TCP)

Agora o notebook inicia o aperto de mão TCP com `203.0.113.10:443`, usando uma porta temporária, digamos **52143**:

<figure class="figura">
<a href="/figuras/tcp-aperto-de-mao.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/tcp-aperto-de-mao-vertical.svg">
<img src="/figuras/tcp-aperto-de-mao.svg" width="1010" height="476" loading="lazy" alt="Figura 3, o aperto de mão TCP entre o notebook da Marina (192.168.0.15, porta 52143) e o site do fornecedor (203.0.113.10, porta 443). 1: o notebook envia SYN. 2: o site responde SYN-ACK. 3: o notebook envia ACK, e a conexão está aberta.">
</picture>
</a>
</figure>

Três pacotes, uma ida e volta e meia, e a conexão está aberta. Se o servidor estivesse fora do ar, o notebook receberia um RST (porta fechada) ou nenhuma resposta (filtrada), e o navegador mostraria um erro de conexão.

## Etapa 4: atravessar a internet (NAT e roteadores)

Antes de sair de casa, o roteador Wi-Fi faz **NAT**: troca a origem `192.168.0.15:52143` pelo IP público que o provedor deu à casa, por exemplo `192.0.2.77:61002`, e anota a troca. Depois, o pacote passa por vários roteadores do provedor e de outras redes, e cada um diminui o **TTL** do IP em 1 e decide o próximo salto. As redes que formam a internet anunciam entre si quais endereços alcançam, usando um protocolo chamado **BGP**, que aparece em [Segurança de rede](/redes/seguranca-de-rede/).

Muitos sites grandes ficam atrás de uma **CDN** (_Content Delivery Network_, "rede de distribuição de conteúdo"): o IP que o DNS devolveu é de um servidor da CDN perto da Marina, que entrega as partes estáticas e repassa o resto ao servidor de origem. Para o analista, isso significa que **um IP de CDN é compartilhado por milhares de sites**. Bloqueá-lo, ou concluir algo só a partir dele, costuma ser um erro.

## Etapa 5: combinar a criptografia (TLS)

Com a conexão TCP aberta, começa o **aperto de mão do TLS**, ainda antes de qualquer conteúdo da página:

1. **ClientHello:** o navegador diz quais versões de TLS e quais algoritmos de criptografia aceita e informa o **nome do site** que quer acessar, no campo **SNI**: `www.fornecedor.example`. Essa mensagem ainda viaja **sem cifra**.
2. **ServerHello:** o servidor escolhe a versão (hoje, TLS 1.3 ou 1.2) e os algoritmos.
3. **Certificado:** o servidor apresenta o seu **certificado digital**, que diz "eu sou `www.fornecedor.example`" e vem assinado por uma **autoridade certificadora** em que o navegador confia.
4. **Verificação:** o navegador confere se a assinatura é válida, se o certificado não venceu e se o nome bate com o site digitado. Se algo falhar, aparece o aviso de "conexão não segura".
5. **Troca de chaves:** os dois lados combinam uma chave secreta compartilhada, sem que ela trafegue pela rede.

A partir daqui, **tudo o que trafega nessa conexão está cifrado**.

**Por que a verificação do certificado é a peça-chave:** se um atacante tivesse desviado o DNS para um servidor dele (etapa 1), esse servidor não teria um certificado válido para `www.fornecedor.example`, e o navegador alertaria. Por isso **clicar em "continuar mesmo assim"** num aviso de certificado anula a proteção. Como certificados, chaves e assinaturas funcionam está em [Criptografia aplicada](/fundamentos/criptografia/).

## Etapa 6: o pedido (HTTP)

Dentro do túnel cifrado, o navegador envia o pedido HTTP:

```http
GET /faturas HTTP/1.1
Host: www.fornecedor.example
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...
Cookie: sessao=a71c...
```

Hoje, a maioria dos navegadores usaria HTTP/2 ou HTTP/3 com um site desses, que transmitem a mesma informação num formato binário, mais eficiente. O significado (método, caminho, cabeçalhos, cookies) é o mesmo.

## Etapa 7: o servidor trabalha e responde

No lado do fornecedor, o pedido passa por um servidor web, que talvez consulte uma aplicação e um banco de dados para montar a lista de faturas. O servidor web registra o acesso no seu log, numa linha como esta (formato _combined_, comum em servidores Apache e Nginx):

```text
192.0.2.77 - - [13/Dec/2026:13:32:46 +0000] "GET /faturas HTTP/1.1" 200 5120 "-" "Mozilla/5.0 (Windows NT 10.0; ...)"
```

Repare no primeiro campo: o servidor viu o **IP público da casa da Marina** (`192.0.2.77`), e não o IP do notebook. O NAT escondeu o endereço interno.

A resposta (`HTTP/1.1 200 OK` e o HTML da página) volta pelo mesmo túnel TLS, pela mesma conexão TCP, pelos mesmos roteadores. Ao chegar ao roteador doméstico, ele desfaz o NAT consultando sua tabela e entrega ao notebook.

## Etapa 8: uma página, dezenas de pedidos

O HTML recebido cita outros recursos: folhas de estilo, imagens, scripts, fontes, às vezes hospedados em outros domínios (`cdn.fornecedor.example`, um serviço de análise de audiência, um serviço de fontes). Para cada domínio novo, o navegador repete as etapas 1 a 6. Abrir **uma** página costuma gerar dezenas de consultas DNS e conexões.

**Consequência para a investigação:** nos registros, a visita a um único site aparece como uma "rajada" de conexões para vários destinos em poucos segundos. Antes de concluir que a estação "falou com 40 domínios suspeitos", verifique se não é só o carregamento normal de uma página.

## A mesma jornada dentro da Hanabi Pay

No escritório, a Marina digita a mesma URL na estação `HNB-WS-042`. O resultado na tela é idêntico, mas o caminho muda, porque a Hanabi Pay tem três peças a mais: um **proxy**, um **firewall com NAT** e um **sensor de rede**.

### O papel do proxy

Um **proxy** web é um intermediário: as estações não falam diretamente com os sites, e sim pedem ao proxy que fale por elas. Isso permite registrar quem acessou o quê, bloquear categorias de sites e exigir autenticação. Na Hanabi Pay, os navegadores estão configurados para usar o `PROXY01` (`10.20.20.5`, porta `3128`).

Com um proxy configurado no navegador, a jornada fica assim:

<figure class="figura">
<a href="/figuras/jornada-proxy.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/jornada-proxy-vertical.svg">
<img src="/figuras/jornada-proxy.svg" width="1010" height="876" loading="lazy" alt="Figura 4, a jornada com um proxy no meio, entre a HNB-WS-042 (10.20.10.42), o DC01 (DNS interno), o PROXY01 (10.20.20.5), o FW01 com NAT (198.51.100.10) e o site (203.0.113.10). 1: a estação pergunta ao DC01 o endereço de proxy01 e recebe 10.20.20.5. 2: a estação abre TCP com o proxy e envia CONNECT www.fornecedor.example:443. 3: o proxy pergunta ao DC01 o endereço de www.fornecedor.example. 4: o proxy abre TCP a partir de 10.20.20.5:40877; ao passar pelo FW01, a conexão sai como 198.51.100.10:40211 (NAT). 5: um túnel TLS fim a fim liga a estação ao site; o proxy transporta os bytes, mas não lê o conteúdo cifrado. Nota: a estação não resolve o nome do site; no log do proxy ficam o nome do site, o horário e o volume.">
</picture>
</a>
</figure>

Passo a passo:

1. A estação consulta o DNS interno só para achar o **proxy**. Ela **não precisa** resolver o nome do site: quem faz isso é o proxy.
2. O navegador abre uma conexão TCP com o proxy e envia um pedido especial, `CONNECT www.fornecedor.example:443`, que significa "abra um túnel até esse site para mim".
3. O proxy resolve o nome do site usando o DNS interno (`DC01`).
4. O proxy abre a conexão com o site. Ao passar pelo `FW01`, a origem é trocada pelo IP público da empresa (NAT).
5. O navegador faz o aperto de mão TLS **com o site**, através do túnel. O proxy transporta os bytes, mas, nessa configuração, não consegue ler o conteúdo cifrado: ele vê o nome do site, o horário e o volume.

:::note[Proxies que inspecionam TLS]
Algumas empresas configuram o proxy para abrir o TLS, inspecionar o conteúdo e cifrar de novo, instalando nas estações um certificado de autoridade da própria empresa. Isso dá mais visibilidade (caminhos, arquivos baixados), mas tem custos de privacidade, desempenho e compatibilidade. A Hanabi Pay, nos exemplos do livro, não inspeciona o conteúdo.
:::

### Quem registra o quê

Agora o ponto principal. A mesma visita deixa registros em pelo menos cinco lugares, e **cada um mostra um IP de origem diferente**:

| Ponto de observação | IP de origem que aparece | O que ele vê | O que ele não vê |
|---|---|---|---|
| **DNS interno** (`DC01`) | `10.20.10.42` (para o nome do proxy) e `10.20.20.5` (para o nome do site) | Que nomes foram consultados, por quem e quando | Se houve conexão depois da consulta |
| **Proxy** (`PROXY01`) | `10.20.10.42`, e o **usuário** `marina.costa` | Usuário, site (`CONNECT host:443`), horário, bytes, duração | O caminho `/faturas` e o conteúdo, que estão cifrados |
| **Sensor Zeek** (antes do NAT) | `10.20.20.5` (o proxy) | Conexão, duração, bytes, SNI e certificado do TLS | Quem é o usuário e qual estação pediu |
| **Firewall** (`FW01`) | `10.20.20.5`, traduzido para `198.51.100.10` | Permissão ou bloqueio, portas, tradução NAT | Usuário, nome do site e conteúdo |
| **Servidor do fornecedor** (fora da Hanabi Pay) | `198.51.100.10` | O caminho pedido, o User-Agent, o código de resposta | Qual computador interno fez o pedido |

Os registros correspondentes, fictícios e simplificados, todos do mesmo minuto:

```text
# DC01, log de DNS (consulta do proxy pelo nome do site)
2026-12-13T13:32:45.102Z  client=10.20.20.5  query=www.fornecedor.example  type=A  answer=203.0.113.10

# PROXY01, log de acesso (formato nativo do Squid: epoch, duração em ms, cliente, resultado, bytes, método, destino, usuário)
1797168765.932    842 10.20.10.42 TCP_TUNNEL/200 6142 CONNECT www.fornecedor.example:443 marina.costa HIER_DIRECT/203.0.113.10 -

# FW01, log de conexão
Dec 13 10:32:45 FW01 action=allow src=10.20.20.5 dst=203.0.113.10 sport=40877 dport=443 proto=TCP nat_src=198.51.100.10 nat_sport=40211

# Zeek, ssl.log (campos principais)
ts=1797168765.13  id.orig_h=10.20.20.5  id.orig_p=40877  id.resp_h=203.0.113.10  id.resp_p=443  version=TLSv13  server_name=www.fornecedor.example
```

Repare em detalhes que você vai precisar dominar nos próximos capítulos:

- O log do proxy usa **epoch** (`1797168765` = 13:32:45 UTC), e o do firewall usa o formato syslog **em horário local, sem ano nem fuso** (`Dec 13 10:32:45`, ou seja, 13:32:45 UTC). São o mesmo instante.
- **Só o proxy liga a conexão a uma pessoa.** Os demais registros mostram o proxy como origem. Se o proxy não registrasse, seria muito difícil saber qual estação acessou o site.
- O firewall registra a tradução NAT (`nat_src`, `nat_sport`). Se o fornecedor reclamar de um acesso vindo de `198.51.100.10:40211` às 13:32:45 UTC, esse registro aponta para o `PROXY01`, e o log do proxy aponta para a Marina.

Ligar registros de fontes diferentes por horário, IPs, portas e nomes é a **correlação**, assunto de [Do log ao alerta](/logs/do-log-ao-alerta/).

## E se a estação não usasse o proxy?

Se um programa na estação da Marina ignorar o proxy e tentar sair direto para `203.0.113.10:443`, o caminho muda: a estação faria a própria consulta DNS e tentaria a conexão TCP diretamente. Pelas regras da Hanabi Pay, o firewall deveria **bloquear** essa conexão, porque estações só saem pelo proxy, e registraria algo como:

```text
Dec 13 10:32:45 FW01 action=deny src=10.20.10.42 dst=203.0.113.10 sport=52143 dport=443 proto=TCP
```

Esse único registro levanta perguntas: **que programa** tentou sair direto? Navegadores configurados usam o proxy; malwares, ferramentas instaladas pelo usuário e alguns atualizadores às vezes não. O bloqueio mostra que **a regra funcionou**, e não que houve uma invasão. O capítulo [Logs, eventos e telemetria](/logs/logs-e-telemetria/) desmonta um registro assim campo por campo e mostra o que se pode e o que não se pode concluir dele.

## Resumo da jornada

| Etapa | Protocolo | Camada | Pergunta que responde |
|---|---|---|---|
| 1 | DNS (UDP 53) | Aplicação | Qual é o IP desse nome? |
| 2 | ARP / Ethernet | Enlace | Qual é o MAC do próximo salto? |
| 3 | TCP | Transporte | Podemos conversar? (aperto de mão) |
| 4 | IP, NAT, BGP | Rede | Por onde o pacote chega ao destino? |
| 5 | TLS | Entre transporte e aplicação | Estou falando com o servidor certo? Ninguém lê no caminho? |
| 6–7 | HTTP | Aplicação | O que eu quero e o que você me entrega? |
| 8 | Todas, de novo | — | Quais outros recursos a página precisa? |

## Exercícios

1. Por que o MAC de destino do primeiro pacote enviado ao site é o do roteador, e não o do servidor do site?
2. Um atacante altera o arquivo `hosts` da estação para que `www.fornecedor.example` aponte para `192.0.2.66`. O que a Marina veria ao acessar o site, supondo que o atacante não tenha um certificado válido para esse nome?
3. Na Hanabi Pay, o log de DNS do `DC01` não mostra nenhuma consulta da estação da Marina para `www.fornecedor.example`, mas o proxy mostra o acesso. Isso é uma contradição?
4. O fornecedor informa que recebeu um pedido malicioso de `198.51.100.10:40211` às 13:32:45 UTC. Descreva, na ordem, quais registros da Hanabi Pay você consultaria para chegar à pessoa responsável.
5. Por que o Zeek, colocado antes do NAT, não ajuda a identificar qual estação acessou o site?

<details>
<summary>Respostas comentadas</summary>

1. Porque o MAC só serve para entregar ao vizinho na mesma rede local. O servidor está em outra rede; o primeiro salto é o gateway. O IP de destino é o do servidor, e o MAC de destino é o do gateway.
2. O navegador conectaria em `192.0.2.66`, receberia um certificado que não vale para `www.fornecedor.example` (ou nenhum certificado válido) e mostraria um **aviso de conexão não segura**. Se a Marina clicasse para continuar, a proteção estaria perdida. Na Hanabi Pay, como a navegação passa pelo proxy, quem resolve o nome é o proxy, e o `hosts` alterado da estação só afetaria programas que saíssem sem proxy.
3. Não. Com proxy configurado, **quem resolve o nome do site é o proxy**, não a estação. O DNS mostra a consulta vinda de `10.20.20.5`. Conhecer a arquitetura evita conclusões erradas como "a estação nunca acessou o site".
4. (1) O log do **firewall**, procurando a tradução NAT com `nat_src=198.51.100.10` e `nat_sport=40211` naquele horário, para achar o IP interno de origem: `10.20.20.5`, o proxy. (2) O log do **proxy**, no mesmo horário e com o mesmo destino, para achar a estação e o usuário: `10.20.10.42`, `marina.costa`. (3) Os registros do **DHCP** ou do **EDR**, para confirmar que `10.20.10.42` era a `HNB-WS-042` naquele momento. (4) O **EDR** da estação, para descobrir qual processo fez o pedido. Lembre-se de que o usuário no proxy mostra **a conta** usada, e não necessariamente a pessoa.
5. Porque, nesse ponto, todas as conexões de navegação já saem do **proxy**. O Zeek vê `10.20.20.5` como origem de tudo. Ele é ótimo para ver destinos, volumes e metadados de TLS, mas a ligação com a estação e o usuário depende do log do proxy.

</details>

## Fontes

- IETF. [RFC 3986: URI Generic Syntax](https://www.rfc-editor.org/rfc/rfc3986).
- IETF. [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034) e [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035) (DNS).
- IETF. [RFC 9293 (TCP)](https://www.rfc-editor.org/rfc/rfc9293), [RFC 8446 (TLS 1.3)](https://www.rfc-editor.org/rfc/rfc8446) e [RFC 6066 (SNI)](https://www.rfc-editor.org/rfc/rfc6066).
- IETF. [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110), seção 9.3.6 (método CONNECT).
- IETF. [RFC 3022 (NAT)](https://www.rfc-editor.org/rfc/rfc3022) e [RFC 4271 (BGP-4)](https://www.rfc-editor.org/rfc/rfc4271).
- Squid. [Squid native access.log format](https://wiki.squid-cache.org/Features/LogFormat).
- Apache HTTP Server. [Log Files: Combined Log Format](https://httpd.apache.org/docs/current/logs.html#combined).
- Zeek. [ssl.log](https://docs.zeek.org/en/master/logs/ssl.html) e [conn.log](https://docs.zeek.org/en/master/logs/conn.html).
