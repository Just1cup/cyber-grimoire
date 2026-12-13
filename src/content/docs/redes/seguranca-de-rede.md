---
title: Segurança de rede e infraestrutura da internet
description: "Como as redes são protegidas e vigiadas (segmentação, firewall, proxy, DMZ, VPN, IDS/IPS e NDR), os ataques de rede mais comuns, o que observar em cada protocolo numa investigação e como descobrir a quem pertence um IP ou um domínio na internet."
nivel: intermediario
prerequisitos:
  - redes/pacotes-e-trafego
sidebar:
  order: 5
---

**Em poucas palavras:** proteger uma rede é controlar **quem pode falar com quem** e **ver o que está sendo dito**. Para controlar, existem a segmentação, os firewalls, os proxies e as VPNs. Para ver, existem os sistemas de detecção de intrusão (IDS/IPS), os sensores de rede e os logs desses equipamentos. Este capítulo mostra como cada peça funciona e o que ela registra, apresenta os ataques de rede mais comuns e termina com a infraestrutura da internet: como descobrir a quem pertence um IP ou um domínio que apareceu numa investigação.

## O problema: a rede "plana"

Imagine um prédio onde todas as portas internas estão abertas: quem passa pela recepção chega a qualquer sala, inclusive ao cofre. Uma rede **plana**, sem divisões internas, é assim: se um atacante compromete a estação de qualquer funcionário, ele alcança diretamente todos os servidores.

Durante muito tempo, a segurança de redes seguiu o modelo do **castelo e fosso**: uma muralha forte na borda, o firewall entre a empresa e a internet, e confiança total do lado de dentro. Esse modelo falhou por dois motivos. Primeiro, porque os ataques passaram a começar **de dentro**: um e-mail malicioso aberto por um funcionário põe o atacante do lado de dentro da muralha. Segundo, porque a "borda" se dissolveu com o trabalho remoto, a nuvem e os celulares.

A resposta moderna tem dois pilares:

- **Defesa em profundidade:** várias camadas de proteção, para que a falha de uma não entregue tudo.
- **Confiança zero** (_Zero Trust_): nenhum acesso é confiável só por vir "de dentro" da rede. Cada pedido é verificado pela identidade, pelo estado do dispositivo e pelo contexto, como descreve o NIST SP 800-207.

## Segmentação: dividir para conter

**Segmentar** é dividir a rede em zonas com funções diferentes e controlar o que passa entre elas. Na Hanabi Pay, como você viu em [Hanabi Pay](/comece-aqui/hanabi-pay/), estações, servidores, TI, visitantes e DMZ ficam em segmentos separados, e todo tráfego entre eles atravessa o firewall `FW01`.

O efeito prático: se a estação da Marina for comprometida, o atacante não alcança, por exemplo, a porta de administração do banco de dados, porque o firewall só permite que estações acessem os servidores nas portas de que precisam. Ele precisará de mais passos, e cada passo é uma nova chance de ser detectado.

A **microssegmentação** leva a ideia mais longe: regras para cada servidor ou aplicação, muitas vezes aplicadas no próprio host ou na plataforma de virtualização, e não só entre grandes segmentos.

## Firewall

### O que é

Um **firewall** é um equipamento ou software que decide, para cada conexão, se ela pode passar, seguindo uma lista de **regras**. O nome vem das paredes corta-fogo dos prédios, que impedem um incêndio de se espalhar de um ambiente para outro.

### Uma breve evolução

| Geração | Como decide | Limitação |
|---|---|---|
| **Filtro de pacotes** (anos 1980) | Olha cada pacote isolado: IPs, portas, protocolo | Não sabe se o pacote faz parte de uma conexão legítima |
| **Firewall com estado** (_stateful_, anos 1990) | Acompanha cada conexão: se a estação abriu a conexão, a resposta pode voltar | Ainda só vê camadas 3 e 4 |
| **Firewall de nova geração** (NGFW, anos 2010) | Reconhece aplicações, usuários e, às vezes, inspeciona o conteúdo | Mais caro e complexo; o conteúdo cifrado continua limitando a visão |

### Como funcionam as regras

As regras são lidas **de cima para baixo**, e a primeira que corresponder à conexão decide. A última regra costuma ser "negar tudo": o que não foi explicitamente permitido é bloqueado. Esse princípio se chama **negação por padrão** (_default deny_).

Um trecho simplificado das regras do `FW01`, da rede das estações para fora:

| # | Origem | Destino | Serviço | Ação | Por quê |
|---|---|---|---|---|---|
| 1 | Estações `10.20.10.0/24` | `PROXY01` `10.20.20.5` | TCP 3128 | Permitir | Navegação pelo proxy |
| 2 | Estações | `DC01`, `DC02` | DNS, Kerberos, LDAP, SMB | Permitir | Login, nomes, políticas |
| 3 | Estações | `FS01` | TCP 445 | Permitir | Pastas compartilhadas |
| 4 | Estações | Microsoft 365 | TCP 443 | Permitir | E-mail e Teams |
| 5 | Estações | Estações | Qualquer | **Negar** | Estações não precisam conversar entre si |
| 99 | Qualquer | Qualquer | Qualquer | **Negar e registrar** | Negação por padrão |

*(Regras fictícias e simplificadas.)*

A regra 5 é uma das mais valiosas para a defesa: impede a movimentação lateral entre estações por SMB e RDP, uma das técnicas favoritas de quem se espalha numa rede.

### O que o firewall registra

Cada decisão pode gerar um registro: data, regra, ação (permitir ou negar), IPs, portas, protocolo e, se houve NAT, os endereços traduzidos. Esses registros respondem "quem tentou falar com quem, e o que aconteceu". O capítulo [Logs, eventos e telemetria](/logs/logs-e-telemetria/) desmonta um registro de firewall campo por campo e mostra seus limites: um bloqueio não é uma invasão, e uma permissão não é um ataque bem-sucedido.

### Limitações

- Um firewall de camadas 3 e 4 não vê **o que** trafega dentro de uma conexão permitida. Se a porta 443 está liberada, um malware que fale HTTPS passa.
- Regras acumuladas ao longo dos anos ficam permissivas. Uma regra "temporária" de 2019 permitindo "qualquer → qualquer" anula todas as outras.
- O firewall só controla o tráfego que **passa por ele**. Duas máquinas na mesma VLAN conversam sem atravessá-lo.

## Proxy web

Um **proxy** web é um intermediário para a navegação. Você viu em [A jornada de uma requisição](/redes/jornada-de-uma-requisicao/) como o `PROXY01` funciona. Para a segurança, ele:

- **Registra quem acessou o quê:** usuário, site, horário, volume. É muitas vezes o único registro que liga uma conexão à internet a uma pessoa.
- **Bloqueia categorias e sites:** sites de malware conhecidos, domínios recém-registrados, categorias proibidas pela política.
- **Obriga o tráfego a passar por um ponto controlado:** se as estações só podem sair pelo proxy, qualquer conexão direta à internet é bloqueada pelo firewall e vira um sinal a investigar.

## DMZ

A **DMZ** (_demilitarized zone_, zona desmilitarizada) é um segmento para servidores que precisam ser acessados pela internet, como o site público `WEB01` da Hanabi Pay. Ela fica "entre" a internet e a rede interna: a internet alcança a DMZ, mas a DMZ não alcança livremente a rede interna. Se o site for invadido, o atacante ainda está do lado de fora da rede interna.

Um sinal de alarme clássico é um servidor da DMZ **iniciando** conexões para a rede interna, ou para a internet, fora do que a sua função exige.

## VPN

Uma **VPN** (_Virtual Private Network_, "rede privada virtual") cria um túnel cifrado através de uma rede não confiável, como a internet:

- **VPN de acesso remoto:** o notebook de um funcionário em casa se conecta à rede da empresa como se estivesse no escritório.
- **VPN site a site:** liga a rede da sede à de uma filial ou à da nuvem.

**Relação com a segurança:** a VPN é uma porta de entrada para a rede interna e, por isso, um alvo prioritário. Credenciais de VPN roubadas, sem MFA, são um vetor comum de ransomware. E os próprios equipamentos de VPN e de borda (firewalls, gateways de acesso remoto) tiveram muitas vulnerabilidades graves exploradas em massa, a ponto de a CISA publicar alertas recorrentes sobre eles. Logons de VPN vindos de países ou provedores incomuns, ou de muitas contas a partir de um mesmo IP, são sinais clássicos.

## Wi-Fi e controle de acesso à rede

- **WPA2 e WPA3** são os padrões de segurança do Wi-Fi. O WPA3, de 2018, protege melhor contra a adivinhação de senhas da rede. Redes corporativas costumam usar a modalidade **Enterprise**, em que cada pessoa se autentica com a própria conta (padrão IEEE 802.1X), em vez de uma senha compartilhada.
- O **controle de acesso à rede** (NAC, _Network Access Control_), também baseado no 802.1X, impede que um dispositivo desconhecido ligado a uma tomada de rede ganhe acesso automático.

## Detecção de intrusão: IDS, IPS e NDR

### IDS e IPS

Um **IDS** (_Intrusion Detection System_, "sistema de detecção de intrusão") analisa o tráfego e gera **alertas** quando reconhece algo suspeito. Um **IPS** (_Intrusion Prevention System_, "sistema de prevenção de intrusão") faz o mesmo, mas fica no caminho do tráfego e pode **bloquear** na hora.

Há duas formas de reconhecer o suspeito:

- **Por assinatura:** comparar o tráfego com padrões conhecidos de ataques, como um antivírus faz com arquivos. Preciso, mas cego a ataques novos.
- **Por anomalia:** aprender o comportamento normal e alertar sobre desvios. Pega o desconhecido, mas gera mais falsos positivos.

O **Suricata** é um IDS/IPS de código aberto muito usado. Ele grava alertas e metadados de protocolos no arquivo `eve.json`, em formato JSON, pronto para ir ao SIEM.

### Anatomia de uma regra do Suricata

Esta regra alerta quando uma consulta DNS tem um nome anormalmente longo, um possível sinal de tunelamento:

```text
alert dns $HOME_NET any -> any any (msg:"CYBERGRIMOIRE DNS consulta muito longa - possivel tunelamento"; \
  dns.query; bsize:>100; classtype:policy-violation; sid:9000001; rev:1;)
```

| Parte | Significado |
|---|---|
| `alert` | Ação: gerar um alerta (num IPS, `drop` descartaria o pacote) |
| `dns` | Protocolo de aplicação que a regra inspeciona |
| `$HOME_NET any` | Origem: qualquer porta de qualquer endereço da rede interna (variável definida na configuração) |
| `->` | Direção: da origem para o destino |
| `any any` | Destino: qualquer endereço, qualquer porta |
| `msg:"..."` | Texto que aparece no alerta |
| `dns.query;` | "Olhe para o nome consultado" (um _buffer_ de inspeção) |
| `bsize:>100;` | ...e verifique se ele tem mais de 100 bytes |
| `classtype:policy-violation;` | Categoria do alerta, usada para priorizar |
| `sid:9000001;` | Identificador único da regra. Faixas altas, como 9000000 em diante, são usadas para regras locais |
| `rev:1;` | Versão da regra, incrementada a cada alteração |

**Limitações dessa regra:** alguns serviços legítimos usam nomes longos (CDNs, serviços de segurança, verificações de e-mail), e um tunelamento cuidadoso pode usar nomes curtos e muitas consultas. Ela é um ponto de partida, a ajustar com os dados do ambiente, como mostra [Engenharia de detecção](/deteccao/engenharia-de-deteccao/).

### NDR

Soluções de **NDR** (_Network Detection and Response_, "detecção e resposta em rede") modelam o comportamento da rede, muitas vezes com aprendizado de máquina, para achar anomalias como beaconing, exfiltração e movimentação lateral, mesmo em tráfego cifrado, a partir de metadados. Algumas também agem, por exemplo bloqueando uma conexão ou isolando um host em conjunto com o firewall ou o EDR. O [Panorama de ferramentas](/deteccao/panorama/) compara NDR com SIEM, EDR e XDR.

## Ataques de rede mais comuns

| Ataque | Como funciona | Onde aparece | Capítulo |
|---|---|---|---|
| **Reconhecimento e varredura** | Descobrir máquinas e portas abertas (ping, SYN, Nmap) | Firewall (muitos bloqueios), Zeek (`S0`/`REJ`), IDS | [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/) |
| **Intermediário** (MitM) | Se colocar no meio da conversa, por envenenamento de ARP, DHCP falso ou Wi-Fi falso | Mudanças no cache ARP, avisos de certificado | [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/) |
| **Falsificação de DNS** | Desviar um nome para um IP do atacante | Respostas DNS inesperadas, alteração do arquivo `hosts` | [A jornada de uma requisição](/redes/jornada-de-uma-requisicao/) |
| **Negação de serviço** (DoS/DDoS) | Esgotar banda ou recursos com tráfego em massa, às vezes por amplificação via UDP | Picos de tráfego, serviços indisponíveis | [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/) |
| **Força bruta em serviços** | Adivinhar senhas de SSH, RDP, VPN | Muitas falhas de login, muitas conexões curtas | [Logs, eventos e telemetria](/logs/logs-e-telemetria/) |
| **Movimentação lateral** | Usar SMB, RDP, WinRM ou SSH para pular para outras máquinas | Tráfego entre máquinas que não conversam normalmente | [Active Directory](/fundamentos/active-directory/) |
| **Comando e controle** (C2) | Malware recebendo ordens do atacante | Beaconing, domínios recentes, DNS estranho | [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/) |
| **Exfiltração** | Levar dados para fora | Volume de envio alto, destinos incomuns, tunelamento | [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/) |

## O que observar em cada protocolo

Mais importante que decorar portas é saber **o que é normal na sua rede**, para reconhecer o que destoa. Esta tabela resume os sinais que mais aparecem em investigações:

| Protocolo | Porta padrão | O que observar |
|---|---|---|
| DNS | 53 UDP/TCP (DoH: 443) | Consultas longas ou com alta entropia (tunelamento), volume anormal de NXDOMAIN (DGA), DNS fora dos resolvedores oficiais |
| HTTP/HTTPS | 80 / 443 | User-agents incomuns, POSTs periódicos, SNI para domínios recém-registrados |
| SMB | 445 | Acesso a `ADMIN$`/`C$`, cópia de executáveis entre estações (movimentação lateral) |
| RDP | 3389 | Logons de rede fora do horário, RDP de estação para estação |
| LDAP / LDAPS | 389 / 636 | Enumeração massiva do AD (ferramentas como BloodHound/SharpHound) |
| Kerberos | 88 | Picos de pedidos de ticket de serviço (Kerberoasting) |
| SSH | 22 | Força bruta, túneis (`-L`, `-R`, `-D`), conexões saindo de servidores |
| ICMP | — | Payloads grandes ou fluxo contínuo (tunelamento/exfiltração) |

Os capítulos de [Active Directory](/fundamentos/active-directory/), [Threat intel e hunting](/ameacas/threat-intel-e-hunting/) e [Engenharia de detecção](/deteccao/engenharia-de-deteccao/) transformam esses sinais em consultas e regras.

## Infraestrutura da internet: a quem pertence esse IP?

Numa investigação, aparece um IP externo, `203.0.113.10`, ou um domínio desconhecido. Antes de concluir qualquer coisa, é preciso saber **o que é** aquele endereço: um provedor de internet residencial? Uma grande nuvem? Um servidor alugado barato? Uma CDN compartilhada por milhares de sites?

### Sistemas autônomos e BGP

A internet é formada por dezenas de milhares de redes independentes: provedores, empresas de nuvem, universidades, grandes empresas. Cada uma delas é um **sistema autônomo** (AS, _Autonomous System_), identificado por um número, o **ASN**. Os sistemas autônomos anunciam uns aos outros quais blocos de IP alcançam usando o **BGP** (_Border Gateway Protocol_, [RFC 4271](https://www.rfc-editor.org/rfc/rfc4271)).

Todo IP público pertence a um bloco anunciado por algum AS. **Saber se um IP é de provedor residencial, de nuvem ou de servidor alugado barato (VPS) muda a leitura de um alerta.** Um login administrativo vindo de um ASN de VPS estrangeiro, num horário em que o administrador dorme, é muito mais suspeito do que o mesmo login vindo do provedor residencial que ele usa todo dia.

Os blocos de IP e os ASNs são distribuídos por cinco **registros regionais** (RIRs, _Regional Internet Registries_): ARIN (América do Norte), LACNIC (América Latina e Caribe), RIPE NCC (Europa e Oriente Médio), APNIC (Ásia e Pacífico) e AFRINIC (África). No Brasil, o NIC.br distribui os recursos do LACNIC e cuida do domínio `.br`.

### WHOIS e RDAP

O **WHOIS** é o serviço tradicional para consultar quem é responsável por um domínio ou bloco de IP. O **RDAP** (_Registration Data Access Protocol_, [RFC 9082](https://www.rfc-editor.org/rfc/rfc9082) e [RFC 9083](https://www.rfc-editor.org/rfc/rfc9083)) é o seu sucessor, com respostas estruturadas em JSON, fáceis de processar por scripts.

**Problema:** descobrir a quem pertence um IP.

```bash
curl -sL https://rdap.org/ip/8.8.8.8 | jq '{handle, name, startAddress, endAddress, type}'
```

| Parte | Significado |
|---|---|
| `curl -sL URL` | Faz o pedido HTTP; `-s` (_silent_) esconde a barra de progresso; `-L` segue redirecionamentos. Sem o `-L`, o `curl` para na resposta de redirecionamento (código 302) e o `jq` não recebe nada |
| `https://rdap.org/ip/8.8.8.8` | Serviço que redireciona a consulta ao registro regional responsável pelo IP |
| `\| jq '{...}'` | O `jq` processa JSON; aqui, monta um objeto só com os campos escolhidos |

Saída (dados reais do bloco de um resolvedor público do Google):

```json
{
  "handle": "NET-8-8-8-0-2",
  "name": "GOGL",
  "startAddress": "8.8.8.0",
  "endAddress": "8.8.8.255",
  "type": "DIRECT ALLOCATION"
}
```

**Interpretação:** o IP pertence a um bloco `/24` (de `8.8.8.0` a `8.8.8.255`) alocado diretamente ao Google. A resposta completa traz também contatos para denúncia de abuso. Como os IPs de documentação usados neste livro não pertencem a ninguém, o exemplo usa um IP real e público.

Para domínios, o RDAP e o WHOIS mostram o registrador e as **datas de criação** e de expiração. Um domínio criado ontem e usado num e-mail de "fatura vencida" é um forte indicador de phishing. Muitos dados pessoais de quem registrou ficam ocultos por privacidade.

### DNS reverso

O registro **PTR** dá o nome associado a um IP (`dig -x 8.8.8.8` retorna `dns.google.`). Ele ajuda a identificar servidores, mas é configurado pelo dono do bloco e pode dizer qualquer coisa. É uma pista, nunca uma prova.

### Serviços de reputação

| Serviço | O que responde |
|---|---|
| **VirusTotal** | O que dezenas de antivírus e fontes de reputação dizem sobre um IP, domínio, URL ou hash |
| **AbuseIPDB** | Se o IP foi denunciado por outras pessoas, e por quê |
| **Shodan** e **Censys** | Quais serviços aquele IP expõe para a internet, com versões e certificados |
| **GreyNoise** | Se o IP faz varredura em massa na internet inteira (ruído de fundo) ou se age de forma direcionada |

O GreyNoise é especialmente útil para triagem: um IP que varre a internet inteira tentando a mesma falha em todo mundo é diferente de um IP que só aparece na sua rede.

:::caution[Consultar também é expor]
Pesquisar um indicador num serviço público pode revelar que você o encontrou. Alguns atacantes monitoram essas plataformas para saber se foram descobertos. E **nunca envie arquivos internos ou de clientes** para análise pública sem autorização: eles ficam disponíveis para terceiros. Prefira consultar por hash e use os serviços conforme a política da empresa.
:::

O capítulo [Threat intel e hunting](/ameacas/threat-intel-e-hunting/) mostra como usar essas fontes para **pivotar**, ou seja, partir de um indicador e descobrir outros ligados a ele.

## Exercícios

1. Por que a regra "estações não podem conversar com estações" ajuda tanto contra ransomware?
2. Um registro do `FW01` mostra o `WEB01` (DMZ) iniciando uma conexão para `SQL01` na porta 1433. Por que isso é preocupante, e que explicação legítima você verificaria antes de concluir?
3. Na regra do Suricata, o que aconteceria se `alert` fosse trocado por `drop` num IPS? Qual o risco dessa mudança?
4. Um login de administrador na VPN vem de um IP cujo ASN pertence a um provedor de servidores alugados (VPS) de outro país. O administrador está de férias. Que perguntas você faz, e quais fontes consulta?
5. Por que um registro PTR dizendo `mail.banco-oficial.example` não prova que o IP pertence ao banco?

<details>
<summary>Respostas comentadas</summary>

1. Porque muitos ransomwares e operadores se espalham de máquina em máquina por SMB e RDP. Se as estações não conversam entre si, a infecção de uma estação não se propaga diretamente para as outras, e o atacante precisa passar por servidores, onde há mais controles e monitoramento.
2. Porque a DMZ existe justamente para que um servidor exposto à internet **não** alcance livremente a rede interna. Uma conexão para o banco de dados na porta 1433 (SQL Server) pode indicar que o site foi invadido e o atacante está tentando avançar. Explicação legítima a verificar: o site realmente precisa consultar esse banco e existe uma regra aprovada para isso. Nesse caso, a pergunta passa a ser se o volume, o horário e as consultas são os de costume.
3. O IPS **descartaria** as consultas DNS longas, em vez de só alertar. O risco é bloquear tráfego legítimo (falsos positivos) e quebrar serviços que usam nomes longos. Regras novas costumam rodar primeiro só em modo de alerta, até serem ajustadas.
4. Perguntas: a conta tem MFA, e o MFA foi aprovado? Houve outras tentativas antes? Outras contas logaram desse IP? O que a conta fez depois de entrar? Fontes: logs da VPN e do provedor de identidade, RDAP e serviços de reputação para o IP, registros de férias e de viagem, e uma conversa com o próprio administrador por um canal confiável. Até prova em contrário, a sessão deve ser tratada como suspeita e contida.
5. Porque o registro PTR é configurado por quem controla o **bloco de IP**, e não pelo dono do nome. Qualquer pessoa que alugue um servidor pode, em muitos provedores, definir o PTR que quiser. Para confirmar, verifique o ASN e o RDAP do IP e se o DNS direto do nome aponta para o mesmo IP.

</details>

## Fontes

- NIST. [SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final), 2020.
- NIST. [SP 800-41 Rev. 1: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final), 2009.
- NIST. [SP 800-94: Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final), 2007.
- NIST. [SP 800-77 Rev. 1: Guide to IPsec VPNs](https://csrc.nist.gov/pubs/sp/800/77/r1/final), 2020.
- CISA. [Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) (inclui muitos equipamentos de VPN e de borda).
- Wi-Fi Alliance. [WPA3 Specification](https://www.wi-fi.org/discover-wi-fi/security); IEEE. [802.1X-2020: Port-Based Network Access Control](https://standards.ieee.org/ieee/802.1X/7345/).
- Suricata. [Suricata Rules](https://docs.suricata.io/en/latest/rules/index.html) e [EVE JSON Output](https://docs.suricata.io/en/latest/output/eve/eve-json-output.html).
- IETF. [RFC 4271 (BGP-4)](https://www.rfc-editor.org/rfc/rfc4271), [RFC 9082](https://www.rfc-editor.org/rfc/rfc9082) e [RFC 9083](https://www.rfc-editor.org/rfc/rfc9083) (RDAP), [RFC 1035 (registros PTR)](https://www.rfc-editor.org/rfc/rfc1035).
- NRO. [Regional Internet Registries](https://www.nro.net/about/rirs/); NIC.br. [Registro.br](https://registro.br/).
- MITRE ATT&CK. [T1557 Adversary-in-the-Middle](https://attack.mitre.org/techniques/T1557/), [T1498 Network Denial of Service](https://attack.mitre.org/techniques/T1498/), [T1133 External Remote Services](https://attack.mitre.org/techniques/T1133/), [T1021 Remote Services](https://attack.mitre.org/techniques/T1021/).
