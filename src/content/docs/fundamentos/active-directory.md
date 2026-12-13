---
title: Active Directory e identidade
description: "O Active Directory controla usuários, senhas e permissões na maioria das empresas que usam Windows, por isso é o alvo preferido dos atacantes. Veja, do zero, o que são domínio, controlador de domínio, objetos, GPOs e contas de serviço; como funcionam o Kerberos e o NTLM; como ler os eventos dos controladores de domínio; os abusos mais comuns e como detectá-los; e a versão em nuvem, o Entra ID."
nivel: avancado
prerequisitos:
  - fundamentos/windows
  - fundamentos/criptografia
sidebar:
  order: 5
---

**Em poucas palavras:** o **Active Directory** (AD) é o catálogo central de uma rede Windows: ele sabe quem são os usuários, quais computadores fazem parte da empresa, quem pertence a qual grupo e quem pode acessar o quê. É ele que permite à Marina fazer login uma vez e abrir pastas, sistemas e impressoras sem digitar a senha de novo. Por concentrar todas as identidades, **comprometer o AD é, na prática, comprometer a organização**. Este capítulo constrói o AD do zero, explica o Kerberos com uma analogia antes dos detalhes, mostra como ler os eventos dos controladores de domínio e termina com os abusos mais comuns e como detectá-los.

## O problema que o AD resolve

Imagine a Hanabi Pay sem um diretório central: 400 computadores, cada um com as suas próprias contas locais. Para a Marina usar três computadores, seriam três contas, três senhas. Quando alguém sai da empresa, seria preciso apagar a conta em cada máquina, e sempre sobraria uma esquecida. Para mudar uma configuração de segurança, alguém teria de visitar computador por computador.

Um **serviço de diretório** resolve isso: um banco de dados central de identidades e recursos, consultado por todos os computadores. A Microsoft lançou o **Active Directory** com o Windows 2000 Server, construído sobre padrões abertos: **LDAP** para consultas, **DNS** para localizar os servidores e **Kerberos** para autenticação.

## As peças do Active Directory

O Active Directory Domain Services (AD DS) é o serviço de diretório da Microsoft para identidade corporativa: usuários, grupos, computadores, GPOs e relações de confiança. O **AD CS** (Active Directory Certificate Services) é a PKI interna ([Criptografia aplicada](/fundamentos/criptografia/)). Na nuvem, o **Microsoft Entra ID** (antigo Azure AD) cuida de SSO, MFA e acesso condicional, e costuma ser sincronizado com o AD local.

| Peça | O que é | Na Hanabi Pay |
|---|---|---|
| **Domínio** | O limite administrativo: um conjunto de usuários, computadores e regras sob a mesma administração, identificado por um nome DNS | `corp.hanabipay.example`, nome curto `HANABI` |
| **Controlador de domínio** (DC, _Domain Controller_) | Servidor que guarda uma cópia do banco do AD e autentica os usuários. Há sempre mais de um, que replicam as alterações entre si | `DC01` e `DC02` |
| **Objetos** | Cada item do diretório: usuários, grupos, computadores, impressoras. Cada um tem atributos (nome, e-mail, senha, membros) | `marina.costa`, `HNB-WS-042$`, o grupo `Financeiro` |
| **Unidades organizacionais** (OUs) | Pastas para organizar objetos e aplicar regras a grupos deles | `OU=Estacoes`, `OU=Servidores`, `OU=Contas de Servico` |
| **GPO** (_Group Policy Object_, "objeto de política de grupo") | Um pacote de configurações aplicado automaticamente aos computadores e usuários de uma OU | "Bloquear macros da internet no Office", "Senha com no mínimo 14 caracteres" |
| **Floresta** e **relações de confiança** | Uma floresta reúne um ou mais domínios; relações de confiança permitem que usuários de um domínio acessem recursos de outro | A Hanabi Pay tem uma floresta com um domínio |

O banco de dados do AD fica em cada DC, no arquivo `NTDS.dit`. Ele contém, entre outras coisas, **os hashes das senhas de todas as contas do domínio**. Roubar esse arquivo, ou extrair os hashes por replicação (DCSync, abaixo), equivale a roubar as chaves de toda a empresa.

### Contas que merecem atenção especial

- **Grupos privilegiados:** `Domain Admins` (administradores do domínio), `Enterprise Admins` (da floresta) e `Administrators` (dos DCs) têm controle total. Devem ter pouquíssimos membros, usados só para administrar o AD.
- **A conta `krbtgt`:** uma conta especial, desativada para login, cuja chave o Kerberos usa para assinar todos os "passaportes" do domínio (os TGTs, explicados abaixo). Quem tem o hash da `krbtgt` consegue forjar passaportes para qualquer usuário.
- **Contas de serviço:** contas usadas por programas, como `svc_backup` e `svc_sql`. Costumam ter senhas antigas, permissões amplas e ninguém acompanhando seu uso.
- **Contas de computador:** cada computador do domínio também tem uma conta, com nome terminado em `$` (`HNB-WS-042$`), e se autentica na rede.

### SPN: o endereço de um serviço

Um **SPN** (_Service Principal Name_) é um nome que identifica um serviço na rede e diz **qual conta** o executa. Por exemplo, `MSSQLSvc/SQL01.corp.hanabipay.example:1433` está associado à conta `svc_sql`. Quando um cliente quer usar esse serviço, o Kerberos usa o SPN para saber com qual chave cifrar o ticket. Guarde essa ideia: ela é a base do Kerberoasting.

### O modelo de camadas

Uma prática central de defesa do AD é o **modelo de contas em camadas** (_tiering_), que a Microsoft hoje descreve no _Enterprise Access Model_: contas que administram os DCs (camada 0) nunca fazem login em servidores comuns (camada 1) nem em estações (camada 2). A razão é o LSASS: toda máquina onde um administrador faz login guarda credenciais dele na memória ([Windows](/fundamentos/windows/)). Se o administrador do domínio entra numa estação comprometida, o atacante pega a credencial mais valiosa da empresa.

## Kerberos

### A ideia, com uma analogia

Pense num parque de diversões:

1. Na **entrada**, você mostra o documento e recebe uma **pulseira** que vale pelo dia todo. A entrada é o **KDC**; a pulseira é o **TGT**.
2. Para cada brinquedo, você vai a um **guichê**, mostra a pulseira e recebe um **bilhete** daquele brinquedo específico. É o **ticket de serviço**.
3. No brinquedo, o operador confere o bilhete e deixa você entrar, **sem ligar para a entrada**. O bilhete é a prova.

Você mostrou o documento uma única vez. É assim que o Kerberos dá login único. E repare onde estão os pontos fracos: quem **falsifica a pulseira** entra em qualquer guichê; quem **falsifica um bilhete** entra naquele brinquedo; e quem **rouba a pulseira ou o bilhete** de alguém entra como se fosse ele.

### Os passos formais

O KDC (_Key Distribution Center_, "centro de distribuição de chaves") roda em cada controlador de domínio (DC) e usa a base do AD DS.

<figure class="figura">
<a href="/figuras/kerberos.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/kerberos-vertical.svg">
<img src="/figuras/kerberos.svg" width="1010" height="730" loading="lazy" alt="Figura 1, Kerberos, do login ao arquivo, como troca de mensagens entre a estação da Marina (HNB-WS-042), o DC01 (KDC, controlador de domínio) e o FS01 (servidor de arquivos). Passo 1: a estação envia AS-REQ (“sou a marina”) ao DC01, que responde AS-REP com o TGT, a pulseira; gera o evento 4768. Passo 2: a estação envia TGS-REQ com o TGT e o pedido de cifs/FS01; o DC01 responde TGS-REP com o ticket de serviço, o bilhete; evento 4769. Passo 3: a estação apresenta o ticket ao FS01 em AP-REQ e recebe acesso liberado; evento 4624 no FS01. Nota: o FS01 valida o ticket sozinho, sem consultar o DC; quem falsifica ou rouba um ticket entra se passando pela vítima.">
</picture>
</a>
</figure>

1. **AS-REQ / AS-REP:** o usuário se autentica e recebe um **TGT** (Ticket-Granting Ticket), cifrado com a chave da conta `krbtgt`. Evento **4768** no DC.
2. **TGS-REQ / TGS-REP:** com o TGT, o cliente pede um **ticket de serviço** para um SPN. O ticket é cifrado com a chave da conta do serviço. Evento **4769**.
3. **AP-REQ:** o cliente apresenta o ticket ao serviço, que o valida sem consultar o DC.

Kerberos oferece SSO e autenticação mútua. As fraquezas aparecem quando chaves de contas podem ser quebradas ou forjadas:

- O TGT é cifrado com a chave da **`krbtgt`** → com o hash dela, forja-se qualquer TGT (_Golden Ticket_).
- O ticket de serviço é cifrado com a chave da **conta do serviço** → qualquer usuário do domínio pode pedir um ticket para qualquer SPN e tentar quebrar a senha da conta de serviço offline (_Kerberoasting_). Com o hash dessa conta, forja-se um ticket daquele serviço (_Silver Ticket_).

Por padrão, um TGT vale 10 horas e pode ser renovado por até 7 dias. O Kerberos também exige que os relógios estejam sincronizados com o DC, com tolerância padrão de 5 minutos ([Modelos de camadas e protocolos](/redes/modelos-e-protocolos/)).

### Ler um evento 4769

Quando a Marina abre a pasta do `FS01`, o `DC01` registra o pedido do ticket de serviço (fictício e encurtado):

| Campo | Valor | Como ler |
|---|---|---|
| `TargetUserName` | `marina.costa@CORP.HANABIPAY.EXAMPLE` | Quem pediu o ticket |
| `ServiceName` | `FS01$` | Para qual conta de serviço. Aqui, a conta do computador `FS01` |
| `TicketEncryptionType` | `0x12` | Algoritmo do ticket: `0x12` = AES256, `0x11` = AES128, `0x17` = **RC4** (fraco) |
| `IpAddress` | `::ffff:10.20.10.42` | De onde veio o pedido (o prefixo `::ffff:` é a forma IPv6 de escrever um IPv4) |
| `Status` | `0x0` | Sucesso |

Agora compare com um pedido do caso **HP-02** da Hanabi Pay:

| Campo | Valor |
|---|---|
| `TargetUserName` | `rafael.lima@CORP.HANABIPAY.EXAMPLE` |
| `ServiceName` | `svc_backup` |
| `TicketEncryptionType` | `0x17` |
| `IpAddress` | `::ffff:10.20.30.7` |

Um ticket **RC4** para uma **conta de usuário** usada como serviço (o nome não termina em `$`), pedido pela estação do Rafael às 23h58. Sozinho, um evento assim pode ter explicação legítima (sistemas antigos ainda pedem RC4). O que transforma o evento em indicador forte é o **padrão**: no caso HP-02, a mesma conta pediu tickets RC4 para **37 SPNs diferentes em dois minutos**. Ninguém trabalha assim; ferramentas de Kerberoasting, sim.

## NTLM

O **NTLM** é o protocolo de autenticação mais antigo do Windows, ainda usado quando o Kerberos não está disponível: acesso por endereço IP em vez de nome, computadores fora do domínio, aplicações antigas.

Ele funciona por **desafio e resposta**: o servidor envia um número aleatório (o desafio), o cliente calcula uma resposta a partir do desafio e do **hash NT** da senha, e o servidor confere. A senha não trafega, mas o hash é tudo o que é preciso para responder, e daí vem o _pass-the-hash_.

Protocolo legado de desafio e resposta. Em contas de domínio, o servidor repassa a validação ao DC (evento **4776**). Não oferece autenticação mútua e é vulnerável a **NTLM Relay** e **Pass-the-Hash**. No **NTLM Relay**, o atacante se coloca entre o cliente e o servidor e simplesmente repassa o desafio e a resposta, autenticando-se no servidor como a vítima, sem nunca saber a senha nem o hash. Audite o uso de NTLM antes de restringi-lo via GPO, para não quebrar aplicações legadas. A Microsoft anunciou a descontinuação progressiva do NTLM nas versões futuras do Windows.

## Abusos comuns e como detectá-los

| Técnica | ATT&CK | O que acontece | Como detectar |
|---|---|---|---|
| **Kerberoasting** | T1558.003 | Pedido de tickets de serviço para contas com SPN e quebra offline da senha | 4769 com `TicketEncryptionType` = `0x17` (RC4), serviço que não termina em `$`, muitos SPNs distintos pedidos pela mesma conta |
| **AS-REP Roasting** | T1558.004 | Contas sem pré-autenticação Kerberos devolvem material quebrável | 4768 com `PreAuthType` = 0; audite contas com "não exigir pré-autenticação" |
| **Golden Ticket** | T1558.001 | TGT forjado com o hash da `krbtgt` | Uso de TGS sem 4768 correspondente, tempo de vida fora da política, campos inconsistentes. Resposta: redefinir a senha da `krbtgt` **duas vezes** |
| **Silver Ticket** | T1558.002 | Ticket de serviço forjado com o hash da conta do serviço; nunca passa pelo DC | Difícil no DC; detecte no host do serviço (logons sem 4769 correspondente) |
| **Pass-the-Ticket** | T1550.003 | Reuso de ticket roubado | Ticket usado a partir de host diferente do emissor |
| **DCSync** | T1003.006 | Conta não-DC usa o protocolo de replicação do AD DS (DRSUAPI) para extrair hashes | 4662 com os GUIDs de replicação `1131f6aa-9c07-11d1-f79f-00c04fc2dcd2` e `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`, vindo de conta que não é DC |
| **DCShadow** | T1207 | Registra um DC falso para injetar alterações por replicação | Criação de objeto `nTDSDSA` (5137) e SPNs de DC em computador que não é DC |
| **Abuso de AD CS** | T1649 | Modelos de certificado mal configurados (ESC1 a ESC8 e outros) permitem emitir certificado em nome de outro usuário, até de um Domain Admin | 4886/4887 na CA com SAN diferente do solicitante; audite os modelos com Certify ou Locksmith |

Por que redefinir a senha da `krbtgt` **duas vezes**? Porque o AD guarda a senha atual e a anterior dessa conta, para não invalidar tickets em circulação durante uma troca. Uma única troca deixa a senha comprometida como "anterior", ainda aceita. Entre as duas trocas, deve-se esperar a replicação e o tempo de vida dos tickets, para não derrubar a rede inteira.

:::note
DCSync e DCShadow abusam da **replicação do AD DS**, não do AD CS. O AD CS é a PKI e tem a sua própria família de abusos (pesquisa "Certified Pre-Owned", SpecterOps, 2021).
:::

Monitore também: alterações em grupos privilegiados (Domain Admins, Enterprise Admins, Administrators), mudanças em GPOs, alteração do atributo `AdminSDHolder` e delegações (unconstrained, constrained, RBCD). As **delegações** permitem que um serviço aja em nome do usuário perante outros serviços; mal configuradas, viram atalhos para o atacante se passar por administradores.

## O caso HP-02, do começo ao fim

Com as peças acima, o caso **HP-02: Serviço barulhento** da [Hanabi Pay](/comece-aqui/hanabi-pay/) fica legível. Linha do tempo (fictícia, em UTC):

| Quando | O que aconteceu | Evidência |
|---|---|---|
| 07/12, 23h58 | A conta `rafael.lima`, a partir da estação `HNB-IT-07`, pede tickets RC4 para 37 SPNs diferentes em 2 minutos | 37 eventos 4769 no `DC01`, com `0x17` |
| 08/12, madrugada | (Inferido) A senha da `svc_backup` é quebrada offline, fora da rede, a partir do ticket | Nenhuma evidência direta: a quebra acontece no computador do atacante |
| 08/12, 03h10 a 03h40 | A `svc_backup` faz logon de rede em 12 servidores a partir de `10.20.30.7` | 4624 tipo 3 nos servidores; o backup legítimo roda a partir do servidor de backup, não de uma estação |

**O que essa história ensina:** a conta `rafael.lima` não "fez" nada de errado por vontade própria; algo rodando na estação dele, provavelmente instalado por phishing dias antes, usou a sessão dele. A quebra da senha não deixa rastro no ambiente, por isso a detecção precisa pegar o **pedido em massa** de tickets ou o **uso anormal** da conta de serviço. E as defesas que teriam evitado o caso são conhecidas: senha longa e aleatória na `svc_backup` (ou uma conta de serviço gerenciada, gMSA, com senha trocada automaticamente), RC4 desabilitado, e a conta de serviço impedida de fazer logon a partir de estações.

O capítulo [Linguagens de consulta](/deteccao/linguagens-de-consulta/) mostra a consulta que encontra esse padrão no SIEM.

## Entra ID

O **Microsoft Entra ID** é o provedor de identidade na nuvem da Microsoft: ele autentica o acesso ao Microsoft 365, ao Azure e a milhares de aplicativos, com MFA e **acesso condicional** (regras como "só permitir acesso de dispositivos gerenciados" ou "exigir MFA fora do escritório"). Na Hanabi Pay, como na maioria das empresas, as contas do AD são **sincronizadas** com o Entra ID (pela ferramenta Microsoft Entra Connect), então a mesma identidade existe nos dois mundos, e um ataque pode começar num e continuar no outro.

Os conceitos de SSO, tokens, OAuth e MFA estão em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/).

Fontes de log principais (nomes de tabela do Microsoft Sentinel):

- `SigninLogs` e `AADNonInteractiveUserSignInLogs`: logons interativos e não interativos.
- `AuditLogs`: alterações de diretório (usuários, grupos, aplicações, métodos de MFA).
- `AADServicePrincipalSignInLogs`: logons de aplicações.

Cenários a monitorar: logon de país ou ASN incomum, viagem impossível, sucesso após muitas falhas (password spraying), novo método de MFA cadastrado logo após um logon suspeito, consentimento a aplicação OAuth com permissões amplas e alterações em políticas de acesso condicional ou em domínios federados. "Viagem impossível" é quando a mesma conta faz login de dois lugares distantes num intervalo menor que o necessário para viajar entre eles. O Microsoft Graph API permite automatizar consultas e respostas.

## Exercícios

1. Explique com a analogia do parque de diversões a diferença entre TGT e ticket de serviço. Qual dos dois é forjado num Golden Ticket?
2. Por que qualquer usuário do domínio consegue fazer Kerberoasting, sem nenhum privilégio especial?
3. Um evento 4769 mostra `ServiceName` = `HNB-WS-042$` e `TicketEncryptionType` = `0x12`. Por que isso não é suspeito?
4. Um evento 4662 com o GUID `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2` foi gerado pela conta `DC02$`. É DCSync? E se a conta fosse `adm.rafael`?
5. Por que o modelo de camadas proíbe que contas de Domain Admin façam login em estações?
6. No caso HP-02, por que trocar só a senha da `svc_backup` pode não ser suficiente como resposta?

<details>
<summary>Respostas comentadas</summary>

1. O TGT é a pulseira: obtido uma vez, com o documento (a senha), e trocado por bilhetes. O ticket de serviço é o bilhete de um brinquedo específico. No Golden Ticket, o atacante forja a **pulseira** (TGT), usando o hash da `krbtgt`, e com ela consegue bilhetes para qualquer serviço.
2. Porque o Kerberos entrega um ticket de serviço a qualquer usuário autenticado que o peça, para qualquer SPN; quem decide se o usuário pode usar o serviço é o próprio serviço, depois. Como o ticket vem cifrado com a chave da conta do serviço, o atacante pode tentar adivinhar a senha offline, sem gerar falhas de login.
3. Porque o serviço é uma **conta de computador** (termina em `$`), cuja senha é longa, aleatória e trocada automaticamente, e o algoritmo é **AES256**. É o padrão normal de um acesso a um computador do domínio.
4. Com `DC02$`, é **replicação normal**: controladores de domínio replicam entre si o tempo todo. Com `adm.rafael`, uma conta de pessoa, é o padrão de **DCSync**: alguém usando o protocolo de replicação para extrair hashes. Exige investigação imediata, mesmo que a conta tenha permissão para isso.
5. Porque toda máquina onde a conta faz login guarda material de credencial dela na memória do LSASS. Estações são as máquinas mais expostas (e-mail, navegação, anexos). Se uma estação comprometida receber um login de Domain Admin, o atacante pode roubar a credencial e controlar o domínio inteiro.
6. Porque o atacante pode ter usado a `svc_backup` para criar persistência (outras contas, tarefas, serviços, chaves), pode ter obtido outras credenciais nos 12 servidores (pelo LSASS deles) e a estação de origem continua comprometida. A resposta precisa conter a estação, investigar o que foi feito em cada servidor, trocar a senha (de preferência migrando para gMSA) e verificar outras contas expostas.

</details>

## Fontes

- Microsoft Learn. [Active Directory Domain Services overview](https://learn.microsoft.com/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview) e [Securing privileged access: Enterprise access model](https://learn.microsoft.com/security/privileged-access-workstations/privileged-access-access-model).
- Microsoft Learn. [Kerberos authentication overview](https://learn.microsoft.com/windows-server/security/kerberos/kerberos-authentication-overview), [4768](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4768), [4769](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769), [4776](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4776) e [4662](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4662).
- Microsoft Learn. [Service principal names](https://learn.microsoft.com/windows/win32/ad/service-principal-names), [Group Managed Service Accounts overview](https://learn.microsoft.com/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview) e [AD Forest Recovery: Resetting the krbtgt password](https://learn.microsoft.com/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password).
- Microsoft. [The evolution of Windows authentication](https://techcommunity.microsoft.com/blog/windows-itpro-blog/the-evolution-of-windows-authentication/4204505) (descontinuação do NTLM), 2024.
- Microsoft Learn. [Microsoft Entra sign-in logs](https://learn.microsoft.com/entra/identity/monitoring-health/concept-sign-ins) e [Microsoft Entra Connect](https://learn.microsoft.com/entra/identity/hybrid/connect/whatis-azure-ad-connect).
- IETF. [RFC 4120: The Kerberos Network Authentication Service (V5)](https://www.rfc-editor.org/rfc/rfc4120).
- SpecterOps. [Certified Pre-Owned: Abusing Active Directory Certificate Services](https://specterops.io/wp-content/uploads/sites/3/2022/06/Certified_Pre-Owned.pdf), 2021.
- MITRE ATT&CK. [T1558 Steal or Forge Kerberos Tickets](https://attack.mitre.org/techniques/T1558/), [T1003.006 DCSync](https://attack.mitre.org/techniques/T1003/006/), [T1207 Rogue Domain Controller](https://attack.mitre.org/techniques/T1207/), [T1649 Steal or Forge Authentication Certificates](https://attack.mitre.org/techniques/T1649/), [T1557.001 LLMNR/NBT-NS Poisoning and SMB Relay](https://attack.mitre.org/techniques/T1557/001/).
