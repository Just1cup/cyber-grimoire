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
| **AitM** | _Adversary-in-the-Middle_. Golpe de phishing em que o atacante fica entre a vítima e o site verdadeiro (um proxy reverso), captura a sessão depois do login e assim contorna o MFA. |
| **API** | _Application Programming Interface_. A "porta de entrada" pela qual programas conversam entre si. Na nuvem, quase toda ação administrativa é uma chamada de API e fica registrada em log. |
| **AQL** | _Ariel Query Language_. A linguagem de consulta do SIEM IBM QRadar, parecida com SQL. |
| **ASN** | _Autonomous System Number_. Número que identifica uma grande rede na internet, como um provedor ou uma nuvem. Ajuda a descobrir quem opera um endereço IP. |
| **ATT&CK** | _MITRE ATT&CK_. Base de conhecimento pública e gratuita que cataloga as táticas (objetivos) e técnicas (métodos) de atacantes reais, com um código para cada uma (ex.: T1059). |
| **AWS** | _Amazon Web Services_. A nuvem da Amazon. |
| **BEC** | _Business Email Compromise_. Fraude em que o criminoso invade ou imita o e-mail de alguém da empresa, como um diretor ou fornecedor, para desviar pagamentos. |
| **C2** | _Command and Control_ (comando e controle). Os servidores e domínios que o atacante usa para mandar ordens às máquinas que já comprometeu. |
| **CAPEC** | _Common Attack Pattern Enumeration and Classification_. Catálogo do MITRE com padrões de ataque, ou seja, as formas como os ataques costumam ser feitos. |
| **CISA** | _Cybersecurity and Infrastructure Security Agency_. A agência de cibersegurança do governo dos EUA. Publica alertas e mantém o catálogo KEV. |
| **CPE** | _Common Platform Enumeration_. Forma padronizada de escrever o nome e a versão de um produto, usada para ligar vulnerabilidades aos produtos afetados. |
| **CTI** | _Cyber Threat Intelligence_ (inteligência de ameaças). Informação analisada sobre quem ataca, como e com quais ferramentas, usada para orientar a defesa. |
| **CVE** | _Common Vulnerabilities and Exposures_. O "RG" de uma vulnerabilidade pública, no formato CVE-ano-número (ex.: CVE-2021-44228, o Log4Shell). |
| **CVSS** | _Common Vulnerability Scoring System_. Nota de 0 a 10 para a gravidade técnica de uma vulnerabilidade, mantida pelo FIRST. Gravidade não é o mesmo que risco: veja também EPSS e KEV. |
| **CWE** | _Common Weakness Enumeration_. Catálogo do MITRE com os tipos de erro de programação que causam vulnerabilidades (ex.: CWE-79, cross-site scripting). |
| **D3FEND** | Catálogo do MITRE de técnicas defensivas (contramedidas). É o "lado da defesa" do ATT&CK. |
| **DC** | _Domain Controller_ (controlador de domínio). O servidor que roda o Active Directory e autentica os usuários. É o alvo mais valioso numa rede Windows. |
| **DCSync** | Técnica em que o atacante finge ser um controlador de domínio e pede a replicação dos dados do AD, obtendo os hashes de senha de qualquer conta. |
| **DFIR** | _Digital Forensics and Incident Response_. Perícia digital e resposta a incidentes: investigar o que aconteceu, conter o ataque e recuperar o ambiente. |
| **DGA** | _Domain Generation Algorithm_. Algoritmo de um malware que gera muitos nomes de domínio aleatórios para achar o servidor de C2, o que dificulta o bloqueio. |
| **DNS** | _Domain Name System_. O "catálogo telefônico" da internet, que traduz nomes (como exemplo.com) em endereços IP. |
| **ECS** | _Elastic Common Schema_. Padrão de nomes de campo do Elastic (ex.: source.ip, user.name), para que logs de origens diferentes sejam consultados do mesmo jeito. |
| **EDR** | _Endpoint Detection and Response_. Software instalado em computadores e servidores que registra o que acontece neles (processos, arquivos, conexões), detecta comportamento malicioso e permite reagir, por exemplo isolando a máquina. |
| **Entra ID** | O serviço de identidade em nuvem da Microsoft (antigo Azure AD), usado no login do Microsoft 365 e do Azure. |
| **EPSS** | _Exploit Prediction Scoring System_. Estimativa, de 0 a 1, da probabilidade de uma vulnerabilidade ser explorada nos próximos 30 dias. Mantido pelo FIRST. |
| **EQL** | _Event Query Language_. Linguagem do Elastic para buscar sequências de eventos, como "um processo cria um arquivo e depois o executa". |
| **ES\|QL** | _Elasticsearch Query Language_. Linguagem de consulta do Elastic em que os comandos são encadeados por barras verticais (pipes). |
| **FIRST** | _Forum of Incident Response and Security Teams_. Fórum internacional de times de resposta a incidentes. Mantém o CVSS, o EPSS e o TLP. |
| **GCP** | _Google Cloud Platform_. A nuvem do Google. |
| **Golden Ticket** | Ticket de autenticação do Kerberos (TGT) forjado com o hash da conta krbtgt. Dá ao atacante acesso a praticamente tudo no domínio. |
| **HTTP / HTTPS** | O protocolo da web. O HTTPS é o HTTP protegido por TLS, ou seja, criptografado. |
| **IAM** | _Identity and Access Management_. Gestão de identidades e acessos: quem pode fazer o quê. Nas nuvens, é o serviço que define usuários, papéis e permissões. |
| **IOA** | _Indicator of Attack_. Comportamento que indica um ataque em andamento (ex.: o Word abrindo o PowerShell), não importa qual ferramenta o atacante use. |
| **IOC** | _Indicator of Compromise_. Vestígio concreto de que algo foi comprometido, como o hash de um malware, um IP ou um domínio malicioso. |
| **IP** | _Internet Protocol_. O protocolo que endereça e encaminha os pacotes na rede. O "endereço IP" identifica um dispositivo conectado. |
| **KEV** | _Known Exploited Vulnerabilities_. Catálogo da CISA com as vulnerabilidades que comprovadamente estão sendo exploradas. Estar no KEV é sinal para corrigir com prioridade. |
| **KQL** | Sigla de duas linguagens diferentes: _Kusto Query Language_ (Microsoft Sentinel e Defender) e _Kibana Query Language_ (Elastic). Confira sempre de qual se trata. |
| **LDAP** | _Lightweight Directory Access Protocol_. Protocolo para consultar e alterar diretórios, como o Active Directory. |
| **LOLBin** | _Living-off-the-Land Binary_. Programa legítimo do próprio sistema (como certutil.exe) usado pelo atacante para fins maliciosos, o que ajuda a passar despercebido. |
| **LSASS** | _Local Security Authority Subsystem Service_. Processo do Windows que cuida da autenticação e guarda credenciais na memória, por isso é alvo de ferramentas de roubo de senha. |
| **MFA** | _Multi-Factor Authentication_ (autenticação multifator). Login que exige mais de uma prova de identidade, como a senha e um código no celular. |
| **MISP** | Plataforma open source para guardar e compartilhar inteligência de ameaças (indicadores, eventos, campanhas) entre organizações. |
| **MITRE** | Organização sem fins lucrativos dos EUA que mantém, entre outros, o ATT&CK, o D3FEND, o CWE e o programa CVE. |
| **MTTD / MTTR** | _Mean Time to Detect / Mean Time to Respond_. Tempo médio para detectar um incidente e para responder a ele. Métricas comuns de SOC. |
| **NDR** | _Network Detection and Response_. Ferramenta que analisa o tráfego de rede para detectar comportamento malicioso e ajudar na resposta. |
| **NIST** | _National Institute of Standards and Technology_. Instituto de padrões dos EUA que publica guias de segurança muito usados, como o Cybersecurity Framework (CSF) e a série SP 800. |
| **NTLM** | Protocolo de autenticação antigo da Microsoft, mantido por compatibilidade. É mais fraco que o Kerberos e alvo de ataques como pass-the-hash e relay. |
| **NVD** | _National Vulnerability Database_. Base do NIST que complementa os CVEs com nota CVSS, tipo de falha (CWE) e produtos afetados (CPE). |
| **OWASP** | _Open Worldwide Application Security Project_. Comunidade aberta de segurança de aplicações, conhecida pelo OWASP Top 10. |
| **PKI** | _Public Key Infrastructure_. O conjunto de regras e serviços que emite e valida certificados digitais. |
| **RBA** | _Risk-Based Alerting_. Em vez de alertar a cada evento suspeito, o SIEM soma pontos de risco por usuário ou máquina e só alerta quando o total passa de um limite. |
| **RDAP** | _Registration Data Access Protocol_. Substituto moderno do WHOIS para consultar quem registrou um domínio ou um bloco de IPs. |
| **RDP** | _Remote Desktop Protocol_. A área de trabalho remota do Windows (porta 3389), muito usada por atacantes para se mover entre máquinas. |
| **SAML** | _Security Assertion Markup Language_. Padrão usado para login único (SSO) entre uma empresa e serviços externos. |
| **Sigma** | Formato aberto de regras de detecção, escrito em YAML, que pode ser convertido para a linguagem de vários SIEMs. |
| **SIEM** | _Security Information and Event Management_. Sistema que reúne os logs de muitas fontes (servidores, firewall, nuvem), permite buscar e cruzar esses eventos e gera alertas. É a principal ferramenta de trabalho de um SOC. |
| **Silver Ticket** | Ticket de serviço do Kerberos forjado com o hash da conta que roda o serviço. Dá acesso àquele serviço específico. |
| **SNI** | _Server Name Indication_. Campo do início de uma conexão TLS que informa o nome do site acessado, o que permite ver o destino mesmo com o tráfego criptografado. |
| **SOAR** | _Security Orchestration, Automation and Response_. Plataforma que automatiza tarefas repetitivas do SOC com playbooks, como enriquecer um alerta ou bloquear um IP. |
| **SOC** | _Security Operations Center_. O time que monitora os alertas de segurança de uma organização, investiga e responde a incidentes. |
| **SPL** | _Search Processing Language_. A linguagem de busca do Splunk. |
| **SPN** | _Service Principal Name_. Nome que identifica um serviço no Kerberos. Contas de serviço com SPN são alvo do Kerberoasting. |
| **SSH** | _Secure Shell_. Protocolo de acesso remoto seguro, muito usado em servidores Linux (porta 22). |
| **SSO** | _Single Sign-On_. Login único: uma autenticação dá acesso a vários sistemas. |
| **SSVC** | _Stakeholder-Specific Vulnerability Categorization_. Método em árvore de decisão, adotado pela CISA, para decidir quais vulnerabilidades corrigir primeiro. |
| **STIX / TAXII** | Padrões abertos para compartilhar inteligência de ameaças: o STIX define o formato dos dados (indicadores, campanhas, grupos) e o TAXII define como transportá-los entre sistemas. |
| **TCP** | _Transmission Control Protocol_. Protocolo de transporte com conexão e entrega confiável, usado por HTTPS, SSH e muitos outros. |
| **TGT / TGS** | Tickets do Kerberos: o TGT (_Ticket-Granting Ticket_) prova quem você é, e com ele você pede tickets de serviço (TGS) para acessar cada serviço. |
| **TLP** | _Traffic Light Protocol_. Etiquetas de cor (RED, AMBER, GREEN, CLEAR) que dizem com quem uma informação pode ser compartilhada. |
| **TLS** | _Transport Layer Security_. Protocolo que criptografa conexões, como o cadeado do HTTPS. |
| **TTP** | _Tactics, Techniques and Procedures_. O "modo de operar" de um atacante. Muda menos que um IP ou um hash, por isso vale mais para a detecção. |
| **UEBA** | _User and Entity Behavior Analytics_. Análise que aprende o comportamento normal de usuários e máquinas e alerta sobre desvios, como um login de madrugada vindo de outro país. |
| **WMI** | _Windows Management Instrumentation_. Interface de administração do Windows, também usada por atacantes para executar comandos remotamente e criar persistência. |
| **XDR** | _Extended Detection and Response_. Evolução do EDR que junta dados de computadores, rede, e-mail, nuvem e identidade numa mesma plataforma de detecção e resposta. |
| **YARA** | Linguagem de regras para encontrar arquivos ou trechos de memória por padrões de texto e bytes, muito usada para identificar famílias de malware. |
