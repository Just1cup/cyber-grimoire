---
title: Glossário
description: As siglas e termos usados no Cyber Grimoire, explicados em linguagem simples. No texto dos capítulos, cada sigla destacada mostra o significado ao passar o mouse e leva até aqui.
nivel: fundamental
sidebar:
  order: 1
---

Segurança tem sigla para tudo. Aqui cada uma vem com o nome por extenso e uma explicação curta, pensada para quem está começando. Nos capítulos, as siglas deste glossário aparecem **destacadas**: passe o mouse para ver o significado ou clique para chegar aqui.

Sentiu falta de algum termo? [Sugira a inclusão](https://github.com/Just1cup/cyber-grimoire/issues/new/choose).

| Termo | Significado |
|---|---|
| **ACH** | _Analysis of Competing Hypotheses_ (análise de hipóteses concorrentes). Método em que você lista todas as explicações possíveis para um fato e procura evidências que derrubem cada uma, em vez de só confirmar a sua favorita. |
| **AD / AD DS** | _Active Directory Domain Services_. O serviço de diretório da Microsoft que guarda os usuários, computadores e grupos de uma empresa e controla quem pode acessar o quê na rede Windows. |
| **AD CS** | _Active Directory Certificate Services_. O serviço da Microsoft que emite certificados digitais dentro da empresa (uma PKI interna). Mal configurado, permite que um atacante se passe por outros usuários. |
| **ADS** | Duas siglas comuns. Em NTFS, _Alternate Data Streams_ (fluxos alternativos de dados): "compartimentos" escondidos de um arquivo, usados pelo Windows para marcar arquivos baixados da internet e, às vezes, por atacantes para esconder conteúdo. Em engenharia de detecção, _Alerting and Detection Strategy_: o modelo de documentação de regras publicado pela Palantir. |
| **AES** | _Advanced Encryption Standard_ (padrão avançado de criptografia). O algoritmo de criptografia simétrica mais usado do mundo, padronizado pelo NIST em 2001. |
| **AitM** | _Adversary-in-the-Middle_. Golpe de phishing em que o atacante fica entre a vítima e o site verdadeiro (um proxy reverso), captura a sessão depois do login e assim contorna o MFA. |
| **AMSI** | _Antimalware Scan Interface_. Recurso do Windows que permite ao antivírus inspecionar scripts (PowerShell, VBScript, macros) no momento em que vão ser executados, já decodificados. |
| **ANPD** | Autoridade Nacional de Proteção de Dados. O órgão que fiscaliza a LGPD e recebe as comunicações de incidentes com dados pessoais. |
| **API** | _Application Programming Interface_. A "porta de entrada" pela qual programas conversam entre si. Na nuvem, quase toda ação administrativa é uma chamada de API e fica registrada em log. |
| **APT** | _Advanced Persistent Threat_ (ameaça persistente avançada). Grupo de ataque sofisticado e paciente, em geral ligado a um Estado, que fica muito tempo dentro do alvo sem ser notado. |
| **AQL** | _Ariel Query Language_. A linguagem de consulta do SIEM IBM QRadar, parecida com SQL. |
| **ARN** | _Amazon Resource Name_. O identificador único de qualquer recurso na AWS, como `arn:aws:s3:::nome-do-bucket`. |
| **ARP** | _Address Resolution Protocol_ (protocolo de resolução de endereços). Descobre qual endereço MAC corresponde a um endereço IP dentro da mesma rede local. |
| **ASLR / DEP** | _Address Space Layout Randomization_ e _Data Execution Prevention_. Proteções do sistema operacional contra a exploração de falhas de memória: a primeira embaralha os endereços da memória a cada execução; a segunda impede que dados sejam executados como código. |
| **ASN** | _Autonomous System Number_. Número que identifica uma grande rede na internet, como um provedor ou uma nuvem. Ajuda a descobrir quem opera um endereço IP. |
| **ASR** | _Attack Surface Reduction_ (redução da superfície de ataque). Regras do Microsoft Defender que bloqueiam comportamentos comuns de ataque, como o Office criando processos filhos. |
| **ATT&CK** | _MITRE ATT&CK_. Base de conhecimento pública e gratuita que cataloga as táticas (objetivos) e técnicas (métodos) de atacantes reais, com um código para cada uma (ex.: T1059). |
| **AWS** | _Amazon Web Services_. A nuvem da Amazon. |
| **BEC** | _Business Email Compromise_. Fraude em que o criminoso invade ou imita o e-mail de alguém da empresa, como um diretor ou fornecedor, para desviar pagamentos. |
| **BGP** | _Border Gateway Protocol_. O protocolo que as grandes redes da internet (os sistemas autônomos, com seus ASNs) usam para anunciar umas às outras quais endereços IP alcançam. |
| **BOLA / IDOR** | _Broken Object Level Authorization_ e _Insecure Direct Object Reference_. Falha em que a aplicação não verifica se o objeto pedido (uma fatura, um pedido) pertence a quem pediu: basta trocar um número no endereço para ver dados de outra pessoa. |
| **BPF** | _Berkeley Packet Filter_. A linguagem de filtros usada na **captura** de pacotes (tcpdump, Wireshark), como `host 10.20.10.42 and port 443`. Não confundir com os filtros de exibição do Wireshark. |
| **C2** | _Command and Control_ (comando e controle). Os servidores e domínios que o atacante usa para mandar ordens às máquinas que já comprometeu. |
| **CAPEC** | _Common Attack Pattern Enumeration and Classification_. Catálogo do MITRE com padrões de ataque, ou seja, as formas como os ataques costumam ser feitos. |
| **CDN** | _Content Delivery Network_ (rede de distribuição de conteúdo). Rede de servidores espalhados pelo mundo que entrega sites e arquivos de muitos clientes ao mesmo tempo. Um IP de CDN serve milhares de sites, por isso bloqueá-lo ou atribuí-lo a um atacante exige cuidado. |
| **CI/CD** | _Continuous Integration / Continuous Delivery_ (integração e entrega contínuas). Os sistemas que, a cada mudança no código, compilam, testam e publicam o software automaticamente. Têm credenciais de produção e por isso são alvos valiosos. |
| **CIDR** | _Classless Inter-Domain Routing_. A notação que indica o tamanho de uma rede junto do endereço, como `10.20.10.0/24` (os primeiros 24 bits identificam a rede, sobrando 256 endereços). |
| **CISA** | _Cybersecurity and Infrastructure Security Agency_. A agência de cibersegurança do governo dos EUA. Publica alertas e mantém o catálogo KEV. |
| **CPE** | _Common Platform Enumeration_. Forma padronizada de escrever o nome e a versão de um produto, usada para ligar vulnerabilidades aos produtos afetados. |
| **CSPM / CNAPP** | _Cloud Security Posture Management_ e _Cloud-Native Application Protection Platform_. Ferramentas que verificam continuamente as configurações da nuvem (buckets públicos, contas sem MFA, logs desligados); a segunda junta isso à proteção de cargas de trabalho e identidades. |
| **CTI** | _Cyber Threat Intelligence_ (inteligência de ameaças). Informação analisada sobre quem ataca, como e com quais ferramentas, usada para orientar a defesa. |
| **CVE** | _Common Vulnerabilities and Exposures_. O "RG" de uma vulnerabilidade pública, no formato CVE-ano-número (ex.: CVE-2021-44228, o Log4Shell). |
| **CVSS** | _Common Vulnerability Scoring System_. Nota de 0 a 10 para a gravidade técnica de uma vulnerabilidade, mantida pelo FIRST. Gravidade não é o mesmo que risco: veja também EPSS e KEV. |
| **CWE** | _Common Weakness Enumeration_. Catálogo do MITRE com os tipos de erro de programação que causam vulnerabilidades (ex.: CWE-79, cross-site scripting). |
| **D3FEND** | Catálogo do MITRE de técnicas defensivas (contramedidas). É o "lado da defesa" do ATT&CK. |
| **DC** | _Domain Controller_ (controlador de domínio). O servidor que roda o Active Directory e autentica os usuários. É o alvo mais valioso numa rede Windows. |
| **DCSync** | Técnica em que o atacante finge ser um controlador de domínio e pede a replicação dos dados do AD, obtendo os hashes de senha de qualquer conta. |
| **DFIR** | _Digital Forensics and Incident Response_. Perícia digital e resposta a incidentes: investigar o que aconteceu, conter o ataque e recuperar o ambiente. |
| **DGA** | _Domain Generation Algorithm_. Algoritmo de um malware que gera muitos nomes de domínio aleatórios para achar o servidor de C2, o que dificulta o bloqueio. |
| **DHCP** | _Dynamic Host Configuration Protocol_. O serviço que entrega automaticamente endereço IP, gateway e DNS aos dispositivos que entram na rede. Seus registros dizem qual máquina tinha qual IP em cada momento. |
| **DMZ** | _Demilitarized Zone_ (zona desmilitarizada). Uma rede separada onde ficam os servidores acessíveis pela internet, para que, se forem invadidos, o atacante não esteja direto na rede interna. |
| **DNS** | _Domain Name System_. O "catálogo telefônico" da internet, que traduz nomes (como exemplo.com) em endereços IP. |
| **ECS** | _Elastic Common Schema_. Padrão de nomes de campo do Elastic (ex.: source.ip, user.name), para que logs de origens diferentes sejam consultados do mesmo jeito. |
| **EDR** | _Endpoint Detection and Response_. Software instalado em computadores e servidores que registra o que acontece neles (processos, arquivos, conexões), detecta comportamento malicioso e permite reagir, por exemplo isolando a máquina. |
| **Entra ID** | O serviço de identidade em nuvem da Microsoft (antigo Azure AD), usado no login do Microsoft 365 e do Azure. |
| **EPSS** | _Exploit Prediction Scoring System_. Estimativa, de 0 a 1, da probabilidade de uma vulnerabilidade ser explorada nos próximos 30 dias. Mantido pelo FIRST. |
| **EQL** | _Event Query Language_. Linguagem do Elastic para buscar sequências de eventos, como "um processo cria um arquivo e depois o executa". |
| **ES\|QL** | _Elasticsearch Query Language_. Linguagem de consulta do Elastic em que os comandos são encadeados por barras verticais (pipes). |
| **FIRST** | _Forum of Incident Response and Security Teams_. Fórum internacional de times de resposta a incidentes. Mantém o CVSS, o EPSS e o TLP. |
| **GCP** | _Google Cloud Platform_. A nuvem do Google. |
| **gMSA** | _Group Managed Service Account_. Tipo de conta de serviço do Active Directory com senha longa e aleatória, trocada automaticamente pelo próprio AD. Torna o Kerberoasting inútil contra ela. |
| **Golden Ticket** | Ticket de autenticação do Kerberos (TGT) forjado com o hash da conta krbtgt. Dá ao atacante acesso a praticamente tudo no domínio. |
| **HMAC** | _Hash-based Message Authentication Code_. Um hash calculado com uma chave secreta, que prova que a mensagem não foi alterada e que veio de quem conhece a chave. |
| **HTTP / HTTPS** | O protocolo da web. O HTTPS é o HTTP protegido por TLS, ou seja, criptografado. |
| **IaaS / PaaS / SaaS** | _Infrastructure, Platform e Software as a Service_. Os modelos de serviço de nuvem: alugar máquinas virtuais (IaaS), uma plataforma pronta como um banco de dados gerenciado (PaaS) ou o software inteiro, usado pelo navegador (SaaS). |
| **IAM** | _Identity and Access Management_. Gestão de identidades e acessos: quem pode fazer o quê. Nas nuvens, é o serviço que define usuários, papéis e permissões. |
| **ICMP** | _Internet Control Message Protocol_. O protocolo de mensagens de controle e erro da rede, usado pelo `ping` e pelo `traceroute`. |
| **IDS / IPS** | _Intrusion Detection System_ e _Intrusion Prevention System_. Sistemas que inspecionam o tráfego atrás de padrões de ataque; o IDS alerta, o IPS também bloqueia. Exemplos: Suricata, Snort. |
| **IOA** | _Indicator of Attack_. Comportamento que indica um ataque em andamento (ex.: o Word abrindo o PowerShell), não importa qual ferramenta o atacante use. |
| **IOC** | _Indicator of Compromise_. Vestígio concreto de que algo foi comprometido, como o hash de um malware, um IP ou um domínio malicioso. |
| **IP** | _Internet Protocol_. O protocolo que endereça e encaminha os pacotes na rede. O "endereço IP" identifica um dispositivo conectado. |
| **JA3 / JA4** | Métodos para gerar uma "impressão digital" de um cliente ou servidor TLS a partir de como ele inicia a conexão cifrada, sem decifrar nada. Ajudam a reconhecer ferramentas e malwares mesmo quando trocam de IP e de domínio. |
| **JSON** | _JavaScript Object Notation_. Formato de texto para dados estruturados, com pares de chave e valor entre chaves. É o formato de quase todas as APIs e de muitos logs modernos. |
| **JWT** | _JSON Web Token_. Um token de acesso em três partes codificadas em Base64URL (cabeçalho, conteúdo e assinatura), muito usado em OAuth e OIDC. |
| **Kerberoasting** | Técnica em que qualquer usuário do domínio pede tickets de serviço para contas com SPN e tenta descobrir as senhas delas offline, no próprio computador. Detectável pelo evento 4769 com criptografia RC4 em volume. |
| **Kerberos** | O protocolo de autenticação do Active Directory, baseado em tickets emitidos pelo controlador de domínio, que evita enviar a senha pela rede a cada acesso. |
| **KEV** | _Known Exploited Vulnerabilities_. Catálogo da CISA com as vulnerabilidades que comprovadamente estão sendo exploradas. Estar no KEV é sinal para corrigir com prioridade. |
| **KQL** | Sigla de duas linguagens diferentes: _Kusto Query Language_ (Microsoft Sentinel e Defender) e _Kibana Query Language_ (Elastic). Confira sempre de qual se trata. |
| **krbtgt** | A conta do Active Directory cuja senha assina todos os TGTs do domínio. Quem obtém o hash dela pode forjar tickets para qualquer usuário (Golden Ticket). |
| **LDAP** | _Lightweight Directory Access Protocol_. Protocolo para consultar e alterar diretórios, como o Active Directory. |
| **LGPD** | Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018). A lei brasileira que regula o tratamento de dados pessoais, inclusive a obrigação de comunicar incidentes de segurança. |
| **LOLBin** | _Living-off-the-Land Binary_. Programa legítimo do próprio sistema (como certutil.exe) usado pelo atacante para fins maliciosos, o que ajuda a passar despercebido. |
| **LSASS** | _Local Security Authority Subsystem Service_. Processo do Windows que cuida da autenticação e guarda credenciais na memória, por isso é alvo de ferramentas de roubo de senha. |
| **MAC** | _Media Access Control_. O endereço físico de uma placa de rede (como `3c:52:82:1a:9f:04`), usado para entregar quadros dentro da mesma rede local. |
| **MD5** | Um algoritmo de hash antigo, de 128 bits, hoje considerado quebrado para fins de segurança (é possível criar dois arquivos com o mesmo MD5). Ainda aparece como identificador em bases de malware. |
| **MDR / MSSP** | _Managed Detection and Response_ e _Managed Security Service Provider_. Empresas que prestam serviços de monitoramento e resposta para outras; o MDR foca em detectar e responder, o MSSP oferece um leque mais amplo de serviços gerenciados. |
| **MFA** | _Multi-Factor Authentication_ (autenticação multifator). Login que exige mais de uma prova de identidade, como a senha e um código no celular. |
| **MISP** | Plataforma open source para guardar e compartilhar inteligência de ameaças (indicadores, eventos, campanhas) entre organizações. |
| **MITRE** | Organização sem fins lucrativos dos EUA que mantém, entre outros, o ATT&CK, o D3FEND, o CWE e o programa CVE. |
| **MTTD / MTTR** | _Mean Time to Detect / Mean Time to Respond_. Tempo médio para detectar um incidente e para responder a ele. Métricas comuns de SOC. |
| **NAT** | _Network Address Translation_ (tradução de endereços de rede). Troca os endereços privados da rede interna por um endereço público na saída para a internet. Por isso, de fora, centenas de computadores aparecem com o mesmo IP. |
| **NDR** | _Network Detection and Response_. Ferramenta que analisa o tráfego de rede para detectar comportamento malicioso e ajudar na resposta. |
| **NIST** | _National Institute of Standards and Technology_. Instituto de padrões dos EUA que publica guias de segurança muito usados, como o Cybersecurity Framework (CSF) e a série SP 800. |
| **NTFS** | _New Technology File System_. O sistema de arquivos do Windows, que guarda permissões, registros de alterações (`$MFT`, `$UsnJrnl`) e fluxos alternativos (ADS). |
| **NTLM** | Protocolo de autenticação antigo da Microsoft, mantido por compatibilidade. É mais fraco que o Kerberos e alvo de ataques como pass-the-hash e relay. |
| **NTP** | _Network Time Protocol_. O protocolo que sincroniza os relógios dos computadores. Sem ele, as horas dos logs de máquinas diferentes não batem. |
| **NVD** | _National Vulnerability Database_. Base do NIST que complementa os CVEs com nota CVSS, tipo de falha (CWE) e produtos afetados (CPE). |
| **OAuth / OIDC** | _Open Authorization_ e _OpenID Connect_. O OAuth permite que um aplicativo acesse dados em nome do usuário sem receber a senha dele (com o consentimento do usuário); o OIDC acrescenta a autenticação, dizendo ao aplicativo quem o usuário é. |
| **OSI** | _Open Systems Interconnection_. Modelo de referência que divide a comunicação em rede em sete camadas, da física à aplicação. Usado sobretudo para dar nome às coisas ("um firewall de camada 7"). |
| **OWASP** | _Open Worldwide Application Security Project_. Comunidade aberta de segurança de aplicações, conhecida pelo OWASP Top 10. |
| **PCAP / PCAPNG** | _Packet Capture_. Os formatos de arquivo que guardam pacotes capturados da rede, abertos com Wireshark, TShark ou Zeek. O PCAPNG é a versão mais nova, com mais metadados. |
| **PKI** | _Public Key Infrastructure_. O conjunto de regras e serviços que emite e valida certificados digitais. |
| **PoC** | _Proof of Concept_ (prova de conceito). Um exploit simples que demonstra que uma vulnerabilidade é real. Quando é publicado, a exploração em massa costuma acelerar. |
| **PTR** | O tipo de registro DNS da consulta reversa: dado um IP, qual nome está associado a ele. Quem controla o bloco de IPs controla o PTR, então ele não prova nada sozinho. |
| **RBA** | _Risk-Based Alerting_. Em vez de alertar a cada evento suspeito, o SIEM soma pontos de risco por usuário ou máquina e só alerta quando o total passa de um limite. |
| **RCE** | _Remote Code Execution_ (execução remota de código). Vulnerabilidade que permite a um atacante, pela rede, executar os próprios comandos no sistema vulnerável. A categoria mais grave. |
| **RDAP** | _Registration Data Access Protocol_. Substituto moderno do WHOIS para consultar quem registrou um domínio ou um bloco de IPs. |
| **RDP** | _Remote Desktop Protocol_. A área de trabalho remota do Windows (porta 3389), muito usada por atacantes para se mover entre máquinas. |
| **ReDoS** | _Regular expression Denial of Service_. Travar um sistema com uma entrada que faz uma expressão regular mal escrita levar um tempo enorme para ser avaliada. |
| **SAML** | _Security Assertion Markup Language_. Padrão usado para login único (SSO) entre uma empresa e serviços externos. |
| **SBOM** | _Software Bill of Materials_. A "lista de ingredientes" de um software: quais bibliotecas, de quais versões, ele contém. Permite saber rapidamente se um produto é afetado por uma falha numa biblioteca. |
| **SCA** | _Software Composition Analysis_. Verificação automática das bibliotecas de terceiros de um projeto em busca de versões com vulnerabilidades conhecidas. |
| **SHA-256** | Algoritmo de hash da família SHA-2 que gera 256 bits (64 caracteres hexadecimais). O padrão atual para identificar arquivos e verificar integridade. |
| **SID** | _Security Identifier_. O identificador único e permanente de uma conta ou grupo no Windows, como `S-1-5-21-...-1104`. O nome pode mudar; o SID, não. |
| **SIEM** | _Security Information and Event Management_. Sistema que reúne os logs de muitas fontes (servidores, firewall, nuvem), permite buscar e cruzar esses eventos e gera alertas. É a principal ferramenta de trabalho de um SOC. |
| **Sigma** | Formato aberto de regras de detecção, escrito em YAML, que pode ser convertido para a linguagem de vários SIEMs. |
| **Silver Ticket** | Ticket de serviço do Kerberos forjado com o hash da conta que roda o serviço. Dá acesso àquele serviço específico. |
| **SMB** | _Server Message Block_. O protocolo de compartilhamento de arquivos e impressoras do Windows (porta 445). Muito usado em movimentação lateral. |
| **SNI** | _Server Name Indication_. Campo do início de uma conexão TLS que informa o nome do site acessado, o que permite ver o destino mesmo com o tráfego criptografado. |
| **SOAR** | _Security Orchestration, Automation and Response_. Plataforma que automatiza tarefas repetitivas do SOC com playbooks, como enriquecer um alerta ou bloquear um IP. |
| **SOC** | _Security Operations Center_. O time que monitora os alertas de segurança de uma organização, investiga e responde a incidentes. |
| **SPAN / TAP** | Duas formas de obter uma cópia do tráfego para análise: o SPAN (_Switched Port Analyzer_), ou espelhamento de porta, é configurado no switch; o TAP (_Test Access Point_) é um equipamento físico colocado no cabo. |
| **SPL** | _Search Processing Language_. A linguagem de busca do Splunk. |
| **SPN** | _Service Principal Name_. Nome que identifica um serviço no Kerberos. Contas de serviço com SPN são alvo do Kerberoasting. |
| **SQL** | _Structured Query Language_. A linguagem usada para consultar e alterar bancos de dados relacionais. A injeção de SQL é uma das classes de falha mais conhecidas. |
| **SSH** | _Secure Shell_. Protocolo de acesso remoto seguro, muito usado em servidores Linux (porta 22). |
| **SSO** | _Single Sign-On_. Login único: uma autenticação dá acesso a vários sistemas. |
| **SSRF** | _Server-Side Request Forgery_. Falha em que o atacante faz o servidor buscar um endereço escolhido por ele, inclusive endereços internos que o atacante não alcançaria diretamente. |
| **SSVC** | _Stakeholder-Specific Vulnerability Categorization_. Método em árvore de decisão, adotado pela CISA, para decidir quais vulnerabilidades corrigir primeiro. |
| **STIX / TAXII** | Padrões abertos para compartilhar inteligência de ameaças: o STIX define o formato dos dados (indicadores, campanhas, grupos) e o TAXII define como transportá-los entre sistemas. |
| **SUID / SGID** | Permissões especiais do Linux que fazem um programa rodar com os privilégios do **dono** do arquivo (SUID) ou do **grupo** (SGID), e não de quem o executou. Um programa SUID de root mal escolhido é um caminho de escalação de privilégios. |
| **Sysmon** | _System Monitor_. Ferramenta gratuita da Microsoft (Sysinternals) que registra em detalhe a criação de processos, conexões de rede, alterações de arquivos e de registro no Windows. |
| **TCP** | _Transmission Control Protocol_. Protocolo de transporte com conexão e entrega confiável, usado por HTTPS, SSH e muitos outros. |
| **TGT / TGS** | Tickets do Kerberos: o TGT (_Ticket-Granting Ticket_) prova quem você é, e com ele você pede tickets de serviço (TGS) para acessar cada serviço. |
| **TLP** | _Traffic Light Protocol_. Etiquetas de cor (RED, AMBER, GREEN, CLEAR) que dizem com quem uma informação pode ser compartilhada. |
| **TLS** | _Transport Layer Security_. Protocolo que criptografa conexões, como o cadeado do HTTPS. |
| **TTL** | _Time To Live_. Em IP, o número máximo de roteadores que um pacote pode atravessar antes de ser descartado; em DNS, por quanto tempo uma resposta pode ficar em cache. |
| **TTP** | _Tactics, Techniques and Procedures_. O "modo de operar" de um atacante. Muda menos que um IP ou um hash, por isso vale mais para a detecção. |
| **UAC** | _User Account Control_ (controle de conta de usuário). O recurso do Windows que pede confirmação antes de um programa usar privilégios de administrador. |
| **UDP** | _User Datagram Protocol_ (protocolo de datagrama de usuário). Protocolo de transporte sem conexão e sem garantia de entrega, rápido e simples. Usado por DNS, DHCP, NTP, streaming e jogos. |
| **UEBA** | _User and Entity Behavior Analytics_. Análise que aprende o comportamento normal de usuários e máquinas e alerta sobre desvios, como um login de madrugada vindo de outro país. |
| **UTC** | _Coordinated Universal Time_ (tempo universal coordenado). A referência de horário mundial, sem fuso e sem horário de verão. Linhas do tempo de investigação devem ser montadas em UTC. Brasília está em UTC−3. |
| **VLAN** | _Virtual Local Area Network_. Uma rede local "virtual": divide um mesmo switch físico em redes separadas, como estações, servidores e visitantes. |
| **VPN** | _Virtual Private Network_ (rede privada virtual). Um túnel cifrado pela internet que liga um usuário ou um escritório à rede da empresa como se estivesse dentro dela. |
| **WAF** | _Web Application Firewall_ (firewall de aplicação web). Filtro que inspeciona pedidos HTTP e bloqueia padrões de ataque conhecidos, como injeção de SQL e XSS. Ajuda, mas não substitui a correção da falha. |
| **WMI** | _Windows Management Instrumentation_. Interface de administração do Windows, também usada por atacantes para executar comandos remotamente e criar persistência. |
| **XDR** | _Extended Detection and Response_. Evolução do EDR que junta dados de computadores, rede, e-mail, nuvem e identidade numa mesma plataforma de detecção e resposta. |
| **XSS** | _Cross-Site Scripting_. Falha em que a aplicação devolve ao navegador, sem tratar, um conteúdo com script enviado por alguém, que então roda no navegador de outra pessoa, com a sessão dela. |
| **YARA** | Linguagem de regras para encontrar arquivos ou trechos de memória por padrões de texto e bytes, muito usada para identificar famílias de malware. |
