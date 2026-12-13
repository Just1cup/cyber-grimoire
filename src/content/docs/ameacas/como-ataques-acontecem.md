---
title: Como ataques acontecem
description: "Quem ataca e por quê, as etapas de uma intrusão (da Cyber Kill Chain às táticas do MITRE ATT&CK), as portas de entrada mais comuns, os tipos de malware e de engenharia social, e um ataque de ransomware à Hanabi Pay contado etapa por etapa, com a evidência que cada uma deixa e a defesa que poderia interrompê-la."
nivel: basico
prerequisitos:
  - logs/do-log-ao-alerta
sidebar:
  order: 1
---

**Em poucas palavras:** um ataque raramente é um único golpe. Quase sempre é uma **sequência de etapas**: escolher o alvo, entrar, se firmar, conseguir mais privilégios, se espalhar e, por fim, atingir o objetivo (roubar dados, cifrar arquivos, desviar dinheiro). Cada etapa exige ações diferentes e deixa rastros diferentes. Para a defesa, isso é uma boa notícia: **basta interromper uma etapa para frustrar o ataque**, e cada etapa é uma chance de detecção. Este capítulo apresenta quem ataca, os modelos que descrevem as etapas, as portas de entrada mais comuns e um ataque completo à Hanabi Pay, do primeiro e-mail ao pedido de resgate.

## Quem ataca, e por quê

Entender a motivação ajuda a prever o comportamento:

| Tipo de atacante | Motivação | Como costuma agir | Exemplo de objetivo na Hanabi Pay |
|---|---|---|---|
| **Crime organizado** | Dinheiro | Ransomware, fraude de pagamento (BEC), roubo de dados para venda. Muitas vezes como um negócio, com divisão de tarefas | Cifrar os servidores e cobrar resgate; desviar pagamentos de fornecedores |
| **Grupos ligados a Estados** | Espionagem, sabotagem, vantagem estratégica | Pacientes, discretos, com recursos; ficam meses sem ser notados | Dados de transações, informações de clientes estratégicos |
| **Hacktivistas** | Causa política ou social | Derrubar sites (DDoS), vazar dados, desfigurar páginas | Tirar o site do ar como protesto |
| **Internos** (_insiders_) | Vingança, dinheiro, descuido | Usam acessos legítimos que já têm | Um ex-funcionário que ainda tem conta ativa |
| **Oportunistas** | Qualquer ganho fácil | Varrem a internet atrás de falhas conhecidas e senhas fracas, sem alvo específico | Um servidor com RDP exposto e senha fraca |

O crime cibernético moderno funciona como uma cadeia de fornecedores. **Corretores de acesso inicial** (_initial access brokers_) invadem empresas e vendem o acesso; grupos de **ransomware como serviço** (RaaS) alugam o malware e a infraestrutura para **afiliados**, que fazem o ataque e dividem o resgate. Por isso a mesma intrusão pode ter "mãos" diferentes em etapas diferentes.

Termos que você vai ver em relatórios: **APT** (_Advanced Persistent Threat_, "ameaça persistente avançada") designa grupos sofisticados e persistentes, em geral ligados a Estados; **TTPs** são as táticas, técnicas e procedimentos de um grupo, o seu "modo de operar".

## As etapas de um ataque

### A Cyber Kill Chain

Em 2011, pesquisadores da Lockheed Martin adaptaram um conceito militar, a "cadeia de abate", para descrever intrusões. A **Cyber Kill Chain** tem sete etapas:

| Etapa | O que o atacante faz | Exemplo |
|---|---|---|
| 1. **Reconhecimento** | Estuda o alvo | Descobre no LinkedIn quem trabalha no financeiro da Hanabi Pay |
| 2. **Armamento** | Prepara a arma | Monta um documento malicioso ou uma página falsa de login |
| 3. **Entrega** | Faz a arma chegar ao alvo | Envia o e-mail de "fatura vencida" |
| 4. **Exploração** | Faz a arma funcionar | A vítima abre o anexo ou digita a senha na página falsa |
| 5. **Instalação** | Garante permanência | Instala um programa que sobrevive a reinícios |
| 6. **Comando e controle** (C2) | Estabelece um canal de controle remoto | O programa passa a "chamar" o servidor do atacante |
| 7. **Ações sobre os objetivos** | Faz o que veio fazer | Rouba dados, cifra arquivos, desvia pagamentos |

A grande contribuição do modelo foi a ideia de que **o defensor não precisa vencer em todas as etapas**: o atacante precisa de todas, e a defesa só precisa quebrar uma. A crítica principal é que ele descreve bem a entrada, mas pouco do que acontece **depois** que o atacante está dentro da rede, que é onde passa a maior parte do tempo.

### As táticas do MITRE ATT&CK

O **MITRE ATT&CK**, que você vai estudar em [Threat intel e hunting](/ameacas/threat-intel-e-hunting/), detalha justamente o que acontece depois da entrada. A matriz Enterprise organiza o comportamento dos atacantes em 14 **táticas**, os objetivos de cada momento:

| Tática | Objetivo do atacante | Exemplo de técnica |
|---|---|---|
| **Reconhecimento** | Coletar informações sobre o alvo | Pesquisar funcionários e tecnologias usadas |
| **Desenvolvimento de recursos** | Montar a infraestrutura do ataque | Registrar domínios, alugar servidores |
| **Acesso inicial** | Entrar | Phishing (T1566), exploração de aplicação exposta (T1190), contas válidas (T1078) |
| **Execução** | Rodar código | PowerShell (T1059.001) |
| **Persistência** | Continuar lá depois de reinícios e trocas de senha | Chave `Run` (T1547.001), tarefa agendada (T1053.005) |
| **Escalação de privilégios** | Ganhar mais poder | Explorar uma falha local, abusar de configuração |
| **Evasão de defesas** | Não ser visto | Desativar o antivírus (T1562.001), apagar logs (T1070) |
| **Acesso a credenciais** | Roubar senhas, hashes e tokens | Ler a memória do LSASS (T1003.001), Kerberoasting (T1558.003) |
| **Descoberta** | Entender o ambiente por dentro | Listar usuários, grupos e computadores do AD |
| **Movimentação lateral** | Pular para outras máquinas | Serviços remotos como SMB e RDP (T1021) |
| **Coleta** | Juntar os dados de interesse | Copiar pastas do servidor de arquivos |
| **Comando e controle** | Manter o controle remoto | Protocolos web (T1071.001) |
| **Exfiltração** | Levar os dados para fora | Enviar para um serviço de nuvem (T1567) |
| **Impacto** | Causar o dano final | Cifrar dados (T1486), apagar backups (T1490) |

As táticas **não são uma ordem obrigatória**: um atacante pode voltar à descoberta várias vezes, escalar privilégios em cada nova máquina, ou pular etapas. Elas servem como um mapa do que procurar.

Outros modelos complementam esses dois. O **Diamond Model** descreve cada evento de intrusão por quatro vértices (adversário, infraestrutura, capacidade e vítima) e é usado em inteligência de ameaças; a **Unified Kill Chain** combina a Kill Chain e o ATT&CK num ciclo de 18 fases. Eles aparecem em [Raciocínio e vieses](/investigacao/raciocinio-e-vieses/).

## As portas de entrada

Relatórios anuais de incidentes, como o _Data Breach Investigations Report_ (DBIR) da Verizon e o _M-Trends_ da Mandiant, apontam de forma consistente os mesmos caminhos principais de acesso inicial:

| Porta de entrada | Como funciona | Defesas principais |
|---|---|---|
| **Credenciais roubadas ou fracas** | Login com usuário e senha válidos, obtidos por vazamento, phishing ou adivinhação | MFA resistente a phishing, senhas fortes, monitoramento de logins ([Identidade e autenticação](/fundamentos/identidade-e-autenticacao/)) |
| **Phishing** | E-mail ou mensagem que leva a vítima a entregar credenciais ou executar algo | Filtro de e-mail, bloqueio de macros, conscientização, MFA forte |
| **Exploração de vulnerabilidades em sistemas expostos** | Falha num serviço acessível pela internet (VPN, firewall, servidor web, e-mail) | Correção rápida, priorizando falhas exploradas ([Vulnerabilidades](/ameacas/vulnerabilidades/)) |
| **Serviços remotos expostos** | RDP, SSH ou VPN acessíveis pela internet, com senha fraca ou sem MFA | Não expor RDP; VPN com MFA; limitar origens |
| **Cadeia de suprimentos** | Comprometer um fornecedor de software ou de serviço para chegar aos clientes dele | Avaliação de fornecedores, monitoramento de atualizações, menor privilégio para ferramentas de terceiros ([Casos reais](/ameacas/casos-reais/)) |
| **Mídia removível e acesso físico** | Pen drive infectado, dispositivo plugado na rede | Bloqueio de USB, controle de acesso físico e à rede |

## Malware: os principais tipos

**Malware** (de _malicious software_) é qualquer programa feito para causar dano ou dar controle indevido. Os tipos se definem pelo que fazem, e um mesmo malware pode ter várias funções:

| Tipo | O que faz |
|---|---|
| **Vírus** | Infecta outros arquivos e se espalha quando eles são executados |
| **Worm** | Se espalha sozinho pela rede, explorando falhas, sem precisar de ação humana. Exemplo: WannaCry, em 2017 |
| **Cavalo de Troia** (_trojan_) | Se disfarça de programa legítimo para ser executado pela vítima |
| **Ransomware** | Cifra os dados e exige resgate pela chave; hoje quase sempre também rouba os dados antes, para ameaçar vazá-los (**dupla extorsão**) |
| **Infostealer** | Rouba senhas salvas no navegador, cookies de sessão, carteiras de criptomoedas. Muito usado para obter acesso inicial a empresas |
| **RAT** (_Remote Access Trojan_) | Dá controle remoto completo do computador ao atacante |
| **Loader / dropper** | Programa pequeno cuja função é baixar e instalar outros malwares |
| **Rootkit** | Esconde a presença de outros programas, às vezes modificando o núcleo do sistema |
| **Botnet** | Rede de computadores infectados controlados em conjunto, usada para DDoS, spam ou fraude |
| **Minerador** (_cryptominer_) | Usa o processador da vítima para minerar criptomoedas |
| **Wiper** | Apaga dados de forma irreversível, para destruir. Às vezes se disfarça de ransomware |

Nem todo ataque usa malware. Muitas intrusões modernas são feitas só com **credenciais roubadas** e **ferramentas legítimas** do sistema (o "viver da terra" que você viu em [Windows](/fundamentos/windows/)), e às vezes com programas de acesso remoto comerciais, como os de suporte técnico. O termo **sem arquivo** (_fileless_) designa ataques que evitam gravar executáveis no disco, rodando direto na memória ou dentro de interpretadores como o PowerShell.

## Engenharia social: atacar a pessoa

**Engenharia social** é manipular pessoas para que façam algo que beneficia o atacante: entregar uma senha, aprovar um pagamento, abrir um arquivo. Ela explora características humanas como urgência, medo, autoridade e vontade de ajudar.

| Forma | Como aparece |
|---|---|
| **Phishing** | E-mail genérico enviado a muitas pessoas |
| **Spear phishing** | E-mail personalizado para uma pessoa ou um setor, com detalhes reais |
| **BEC** (_Business Email Compromise_, "comprometimento de e-mail corporativo") | O atacante usa ou imita a conta de um executivo ou fornecedor para pedir pagamentos ou alterar dados bancários |
| **Vishing** e **smishing** | Por ligação telefônica ou por SMS e mensageiros |
| **Phishing por QR code** | O link vem num QR code, que escapa de alguns filtros de e-mail e costuma ser aberto no celular, fora da proteção da empresa |
| **Pretexto** | Uma história montada: "sou do suporte, preciso que você aprove esta notificação" |

O caso **HP-01** da Hanabi Pay é uma combinação de spear phishing, roubo de sessão e preparação para BEC.

## Um ataque de ransomware à Hanabi Pay, etapa por etapa

Para juntar tudo, eis como um ataque de ransomware típico poderia se desenrolar na Hanabi Pay. *(Cenário fictício, montado a partir de padrões descritos em relatórios públicos de incidentes, como os da CISA e do The DFIR Report.)*

| # | Etapa | O que o atacante faz | Tática ATT&CK | Evidência que fica | Onde se vê | Defesa que interromperia |
|---|---|---|---|---|---|---|
| 1 | Acesso inicial | Envia ao Rafael um e-mail com um link para um arquivo `.zip` contendo um atalho `.lnk` malicioso | Acesso inicial (T1566.002) | Entrega do e-mail, clique no link, download | Gateway de e-mail, proxy | Filtro de e-mail, bloqueio de arquivos perigosos no proxy |
| 2 | Execução | O atalho executa o PowerShell, que baixa e roda um _loader_ na memória | Execução (T1059.001) | `explorer.exe → powershell.exe` com comando codificado | EDR, Sysmon 1, log 4104 do PowerShell | Regras ASR, bloqueio de scripts, EDR |
| 3 | Comando e controle | O loader passa a "chamar" um servidor externo a cada 60 segundos | C2 (T1071.001) | Conexões periódicas para um domínio recém-criado | Proxy, Zeek, DNS | Bloqueio de domínios novos no proxy, detecção de beaconing |
| 4 | Descoberta | O atacante lista usuários, grupos e computadores do AD | Descoberta (T1087.002) | Volume alto de consultas LDAP a partir de uma estação | Logs do DC, EDR, NDR | Detecção de enumeração em massa |
| 5 | Acesso a credenciais | Faz Kerberoasting e quebra a senha da `svc_backup` (o caso HP-02) | Acesso a credenciais (T1558.003) | Pedidos de ticket RC4 em massa | Evento 4769 no DC | Senhas longas em contas de serviço, gMSA, RC4 desabilitado |
| 6 | Movimentação lateral | Usa a `svc_backup` para acessar 12 servidores por SMB e RDP | Movimentação lateral (T1021.001, T1021.002) | Logons tipo 3 e 10 de uma estação em servidores | 4624 nos servidores, firewall interno | Segmentação, contas de serviço sem logon interativo |
| 7 | Escalação de privilégios | Num servidor, encontra na memória do LSASS a credencial do `adm.rafael`, que tinha feito login ali | Acesso a credenciais (T1003.001) | Acesso à memória do LSASS | Sysmon 10, EDR | Credential Guard, modelo de camadas |
| 8 | Evasão de defesas | Desativa o antivírus nos servidores e apaga logs | Evasão (T1562.001, T1070.001) | Alterações no Defender, evento 1102 | EDR, SIEM (os logs já enviados continuam lá) | Proteção contra adulteração do EDR; logs centralizados |
| 9 | Coleta e exfiltração | Compacta pastas do `FS01` e envia 80 GB para um serviço de armazenamento em nuvem | Exfiltração (T1567.002) | Volume de envio anormal, ferramenta de sincronização incomum | Firewall, proxy, Zeek | Alertas de volume de saída, bloqueio de serviços não aprovados |
| 10 | Impacto | Apaga as cópias de sombra e os backups acessíveis e cifra os servidores numa sexta-feira à noite | Impacto (T1490, T1486) | `vssadmin delete shadows`, milhares de arquivos alterados | EDR, logs do Windows | Backups isolados e imutáveis, detecção de cifragem em massa |

Repare em três coisas:

1. **Há pelo menos dez oportunidades de detecção** antes do impacto, e várias delas ficaram dias abertas. Na prática, o tempo entre o acesso inicial e o ransomware varia de horas a semanas.
2. **Quase nada disso exige malware sofisticado.** As etapas 4 a 8 usam ferramentas legítimas e credenciais roubadas.
3. **As evidências estão espalhadas**: e-mail, proxy, EDR, controladores de domínio, servidores, firewall. Só a [correlação](/logs/do-log-ao-alerta/) monta a história.

## A vantagem de quem defende

É comum ouvir que "o atacante só precisa acertar uma vez, e o defensor precisa acertar sempre". Isso vale para a **entrada**. Depois que o atacante está dentro, a lógica se inverte: **ele precisa passar despercebido em todas as etapas, e o defensor só precisa notá-lo em uma**. Dentro da rede, o atacante está num terreno que a defesa conhece melhor (ou deveria conhecer), onde cada ação gera registros.

É por isso que o restante do livro se concentra em **ver** essas etapas: as fontes de dados, as consultas, as regras e o método de investigação. O [MITRE D3FEND](/ameacas/threat-intel-e-hunting/#mitre-d3fend) organiza as contramedidas para cada técnica.

## Exercícios

1. Qual a diferença entre a Cyber Kill Chain e as táticas do ATT&CK? Por que o ATT&CK é mais útil para quem monitora a rede interna?
2. No cenário de ransomware, qual etapa você considera a melhor oportunidade de detecção, e por quê?
3. Um relatório diz que um grupo "usou credenciais válidas para acesso inicial". Que fontes de log você consultaria para procurar essa técnica no seu ambiente?
4. Por que a dupla extorsão torna os backups insuficientes como única defesa contra ransomware?
5. Classifique cada item pela tática do ATT&CK: (a) `vssadmin delete shadows /all /quiet`; (b) `net group "Domain Admins" /domain`; (c) uma tarefa agendada que roda um script a cada login; (d) uploads de 80 GB para um serviço de nuvem desconhecido.

<details>
<summary>Respostas comentadas</summary>

1. A Kill Chain descreve sete etapas lineares, com foco na entrada. O ATT&CK descreve 14 táticas, não lineares, com centenas de técnicas, e detalha o que acontece **depois** da entrada (descoberta, credenciais, movimentação lateral). Como é dentro da rede que o atacante passa a maior parte do tempo, e onde os logs internos enxergam, o ATT&CK é mais útil para planejar o monitoramento.
2. Não há resposta única, mas boas candidatas são a **execução** (etapa 2: Word ou Explorer abrindo PowerShell codificado é um sinal forte e precoce) e o **acesso a credenciais** (etapa 5: o pedido em massa de tickets RC4 é muito característico). Quanto mais cedo, menor o dano.
3. Logs de autenticação: logins do Entra ID e da VPN (origens, horários, países, ASNs incomuns), eventos 4624 e 4625 nos servidores e estações, logins de SSH, e qualquer login bem-sucedido logo após muitas falhas. A pergunta é "quais logins válidos não se parecem com o dono da conta?".
4. Porque o atacante já levou uma cópia dos dados antes de cifrar e ameaça publicá-los. Restaurar o backup resolve a indisponibilidade, mas não o vazamento. Por isso também é preciso detectar e impedir a exfiltração.
5. (a) **Impacto** (T1490, inibir a recuperação do sistema). (b) **Descoberta** (T1069.002, grupos de domínio). (c) **Persistência** (T1053.005). (d) **Exfiltração** (T1567, para um serviço web).

</details>

## Fontes

- Hutchins, E.; Cloppert, M.; Amin, R. [Intelligence-Driven Computer Network Defense Informed by Analysis of Adversary Campaigns and Intrusion Kill Chains](https://www.lockheedmartin.com/content/dam/lockheed-martin/rms/documents/cyber/LM-White-Paper-Intel-Driven-Defense.pdf). Lockheed Martin, 2011.
- MITRE ATT&CK. [Enterprise Tactics](https://attack.mitre.org/tactics/enterprise/).
- Caltagirone, S.; Pendergast, A.; Betz, C. [The Diamond Model of Intrusion Analysis](https://www.activeresponse.org/wp-content/uploads/2013/07/diamond.pdf), 2013.
- Pols, P. [The Unified Kill Chain](https://www.unifiedkillchain.com/), 2017.
- CISA. [#StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) e [avisos #StopRansomware](https://www.cisa.gov/stopransomware/official-alerts-statements-cisa).
- Verizon. [Data Breach Investigations Report](https://www.verizon.com/business/resources/reports/dbir/); Google Cloud / Mandiant. [M-Trends](https://cloud.google.com/security/resources/m-trends).
- NIST. [SP 800-83 Rev. 1: Guide to Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final), 2013.
- The DFIR Report. [thedfirreport.com](https://thedfirreport.com/).
