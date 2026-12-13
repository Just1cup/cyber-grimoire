---
title: Windows para defensores
description: "Como o Windows funciona por dentro, explicado para quem defende: os processos que todo computador tem, contas e privilégios, o LSASS, o sistema de arquivos NTFS, o Registro, serviços e tarefas. Depois, como ler um evento de segurança campo a campo, quais eventos importam numa investigação, como o Sysmon amplia essa visão, as proteções nativas e os abusos mais comuns."
nivel: intermediario
prerequisitos:
  - computacao/sistemas-operacionais
  - fundamentos/identidade-e-autenticacao
sidebar:
  order: 3
---

**Em poucas palavras:** o Windows está na maioria dos computadores das empresas e é o centro das redes corporativas, por isso é também onde a maioria das investigações acontece. Para defendê-lo, é preciso saber três coisas: **como ele é por dentro quando está normal** (quais processos existem, onde ficam as configurações, como as contas funcionam), **o que ele registra** (os eventos de segurança e do Sysmon) e **como atacantes abusam de recursos legítimos** para não chamar atenção. Este capítulo segue essa ordem. Os conceitos gerais de processo, permissão e serviço estão em [Sistemas operacionais](/computacao/sistemas-operacionais/); os de autenticação, em [Identidade e autenticação](/fundamentos/identidade-e-autenticacao/).

## Por que o Windows importa tanto

Na Hanabi Pay, como em quase toda empresa, as estações dos funcionários, os controladores de domínio, o servidor de arquivos e o banco de dados rodam Windows. Isso faz do Windows o alvo natural: é onde o e-mail malicioso é aberto, onde as credenciais ficam na memória e de onde o atacante parte para os servidores.

A boa notícia para a defesa é que o Windows registra muita coisa, se configurado para isso. A má é que, sem conhecer o normal, esses registros são um mar de eventos sem sentido. Por isso este capítulo começa pelo normal.

## O Windows normal: os processos de todo dia

Todo Windows inicia os mesmos processos de sistema, sempre com o mesmo "pai", o mesmo caminho e a mesma quantidade. Conhecer esse padrão é a forma mais rápida de perceber um intruso disfarçado.

| Processo | Função | Pai esperado | Quantas instâncias | Caminho |
|---|---|---|---|---|
| `System` (PID 4) | O núcleo do Windows | Nenhum | 1 | — |
| `smss.exe` | Gerenciador de sessões: inicia as sessões do sistema e dos usuários | `System` | 1 (cópias temporárias saem logo) | `C:\Windows\System32` |
| `csrss.exe` | Subsistema de processos de cada sessão | `smss.exe` (que encerra, então aparece sem pai) | 1 por sessão | `C:\Windows\System32` |
| `wininit.exe` | Inicia serviços essenciais na sessão do sistema | `smss.exe` (aparece sem pai) | 1 | `C:\Windows\System32` |
| `services.exe` | Gerenciador de serviços | `wininit.exe` | 1 | `C:\Windows\System32` |
| `lsass.exe` | Autoridade de segurança local: confere senhas, gera os "crachás" de acesso | `wininit.exe` | **1** | `C:\Windows\System32` |
| `svchost.exe` | Hospeda serviços do Windows | `services.exe` | Muitas | `C:\Windows\System32` |
| `winlogon.exe` | Tela de login de cada sessão | `smss.exe` (aparece sem pai) | 1 por sessão | `C:\Windows\System32` |
| `explorer.exe` | A área de trabalho do usuário | `userinit.exe` (que encerra, então aparece sem pai) | 1 por usuário conectado | `C:\Windows` |
| `RuntimeBroker.exe` | Controla as permissões dos aplicativos da Microsoft Store (câmera, localização...) | `svchost.exe` | Uma ou mais | `C:\Windows\System32` |

**Como isso ajuda a investigar:**

- Dois `lsass.exe`? Um deles é falso.
- Um `svchost.exe` cujo pai não é `services.exe`, ou que roda de `C:\Users\...\AppData`, merece investigação imediata.
- Um `scvhost.exe` (letras trocadas) ou `lsas.exe` (letra a menos) é um disfarce clássico, feito para enganar quem olha rápido.

Essa tabela segue o pôster _Hunt Evil_ do SANS, uma referência muito usada por analistas.

## Contas, privilégios e o "crachá" de cada processo

### Tipos de conta

| Conta | O que é |
|---|---|
| **Contas locais** | Existem só naquele computador, guardadas no banco local SAM. Exemplo: o `Administrador` local |
| **Contas de domínio** | Existem no Active Directory e valem em todos os computadores do domínio: `HANABI\marina.costa` |
| **SYSTEM** | A conta do próprio sistema operacional, com mais poder que o administrador local. SID `S-1-5-18` |
| **LOCAL SERVICE** e **NETWORK SERVICE** | Contas de poucos privilégios para rodar serviços |

### O token de acesso

Quando alguém faz login, o `lsass.exe` confere a credencial e cria um **token de acesso**: um "crachá" que diz quem é o usuário, de quais grupos ele faz parte e quais privilégios tem. **Todo processo que esse usuário inicia recebe uma cópia do token**, e é esse token que o Windows confere a cada acesso a arquivo, registro ou rede.

Cada sessão de login também ganha um número, o **Logon ID**, que aparece nos eventos e permite ligar todas as ações de uma mesma sessão. Na investigação, ele é o fio que conecta "este login" a "este processo" e a "este acesso a arquivo".

### UAC: administrador, mas não o tempo todo

Mesmo quem é administrador trabalha, por padrão, com um token **sem** os privilégios administrativos. Quando algo precisa de privilégio, aparece a janela de confirmação do **UAC** (_User Account Control_, "controle de conta de usuário"), e só então o processo ganha o token completo. Isso reduz o estrago de um malware que rode na sessão de um administrador. Não é uma fronteira de segurança completa: existem técnicas conhecidas para contornar o UAC, catalogadas no ATT&CK como T1548.002.

### LSASS: o cofre das credenciais

O `lsass.exe` (_Local Security Authority Subsystem Service_) confere senhas, conversa com os controladores de domínio e, para permitir o login único, **guarda na memória material de credenciais** das sessões ativas: hashes NT, tickets Kerberos e, em configurações antigas, até senhas recuperáveis.

Por isso ler a memória do LSASS é um dos objetivos mais comuns de um atacante que ganhou privilégio de administrador numa máquina: com o que estiver lá, ele se autentica em outras máquinas. Ferramentas como o Mimikatz fazem isso. As defesas (Credential Guard, LSA Protection) e a detecção (acesso à memória do LSASS) aparecem adiante.

## Como o Windows inicia

- **Boot:** UEFI (ou BIOS legado) → Windows Boot Manager → `winload.efi` → kernel. Secure Boot e Measured Boot protegem essa cadeia. O **Secure Boot** confere a assinatura de cada etapa; o **Measured Boot** registra uma "medida" (hash) de cada etapa num chip de segurança, o TPM, para que se possa verificar depois se algo foi alterado.
- Depois do kernel, `smss.exe` cria as sessões, `wininit.exe` inicia os serviços e o `lsass.exe`, e `winlogon.exe` mostra a tela de login, como na tabela de processos acima.

Um código malicioso que se instale antes do sistema operacional (_bootkit_) consegue enganar tudo o que roda depois, inclusive o antivírus. É raro, mas existe, e é por isso que o Secure Boot importa.

## NTFS: o sistema de arquivos

O **NTFS** guarda, além do conteúdo, muitos metadados que interessam à forense:

- **Master File Table** (`$MFT`): uma tabela com um registro para cada arquivo e pasta, com nome, tamanho, datas e onde estão os dados. Mesmo depois que um arquivo é apagado, o registro pode continuar lá por um tempo.
- **USN Journal** (`$UsnJrnl`): um diário das mudanças no sistema de arquivos (criado, renomeado, apagado). Permite reconstruir o que aconteceu com arquivos, inclusive os que já não existem.
- **Alternate Data Streams** (ADS): um arquivo NTFS pode ter mais de um fluxo de dados. O principal é o conteúdo normal; os alternativos ficam "escondidos" e não aparecem no tamanho mostrado pelo Explorer. São usados legitimamente e também para esconder conteúdo.

O ADS legítimo mais útil para a defesa é o `Zone.Identifier`, a **marca da web** (_Mark of the Web_): quando você baixa um arquivo da internet, o navegador grava nesse fluxo de onde ele veio.

```text
C:\Users\marina.costa\Downloads\fatura.pdf:Zone.Identifier

[ZoneTransfer]
ZoneId=3
ReferrerUrl=https://login-microsoftonline.example/
HostUrl=https://login-microsoftonline.example/download/fatura.pdf
```

*(Exemplo fictício.)* `ZoneId=3` significa "internet". O conteúdo diz de onde o arquivo foi baixado, uma evidência valiosa. É por isso que o Office abre documentos baixados em "modo protegido", e é por isso que atacantes entregam arquivos dentro de imagens `.iso`, que em versões antigas do Windows não propagavam essa marca para os arquivos de dentro.

O capítulo [Malware e DFIR](/investigacao/malware-e-dfir/) mostra como esses artefatos são coletados e analisados.

## O Registro do Windows

### O que é

O **Registro** é o banco de dados de configurações do Windows: quase tudo, de qual programa abre um `.pdf` a quais serviços iniciam no boot, está lá. Ele é organizado como uma árvore de **chaves** (parecidas com pastas) que contêm **valores** (nome, tipo e dado).

As raízes principais:

| Raiz | Conteúdo | Arquivo em disco (_hive_) |
|---|---|---|
| `HKLM\SYSTEM` | Configuração do sistema, serviços, drivers | `C:\Windows\System32\config\SYSTEM` |
| `HKLM\SOFTWARE` | Programas instalados e configurações gerais | `...\config\SOFTWARE` |
| `HKLM\SAM` | Contas locais e hashes das suas senhas | `...\config\SAM` |
| `HKLM\SECURITY` | Segredos de segurança locais | `...\config\SECURITY` |
| `HKCU` | Configurações do usuário conectado | `C:\Users\<nome>\NTUSER.DAT` |

`HKLM` (_HKEY_LOCAL_MACHINE_) vale para o computador inteiro e só administradores alteram. `HKCU` (_HKEY_CURRENT_USER_) é do usuário atual, que pode alterá-lo sem privilégio.

### Persistência pelo Registro

Chaves de execução automática (`Run`, `RunOnce`, serviços) são lugares clássicos de persistência: um valor numa chave `Run` faz um programa iniciar a cada login.

**Problema:** verificar o que inicia automaticamente quando a Marina faz login.

```text
reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run
```

`reg query` lê uma chave do Registro e mostra seus valores. Saída de exemplo:

```text
HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run
    OneDrive        REG_SZ    "C:\Users\marina.costa\AppData\Local\Microsoft\OneDrive\OneDrive.exe" /background
    AtualizaFatura  REG_SZ    "C:\Users\marina.costa\AppData\Roaming\Updater\upd.exe"
```

**Interpretação:** o OneDrive é esperado. `AtualizaFatura`, apontando para um executável em `AppData\Roaming` com nome genérico, não é um programa corporativo conhecido. Não prova infecção, mas é o tipo de entrada que se investiga: que arquivo é esse (hash, assinatura), quando a chave foi criada (o Sysmon registra alterações no Registro, evento 13) e quem a criou.

A mesma consulta deve ser feita em `HKLM\...\Run`, que vale para todos os usuários. Para uma visão completa dos pontos de execução automática, a ferramenta **Autoruns**, do Sysinternals, lista centenas de locais de uma vez.

## Serviços e tarefas agendadas

Serviços e tarefas são legítimos e, por isso mesmo, ótimos para persistência e para executar comandos remotamente.

**Problema:** listar tarefas agendadas que não são da Microsoft, para procurar algo estranho.

```powershell
Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*' |
  Select-Object TaskName, TaskPath, State, @{n='Acao';e={$_.Actions.Execute}}
```

| Parte | Significado |
|---|---|
| `Get-ScheduledTask` | Lista todas as tarefas agendadas |
| `Where-Object TaskPath -notlike '\Microsoft\*'` | Mantém só as que não estão na pasta de tarefas da Microsoft |
| `Select-Object ...` | Escolhe as colunas; a última, calculada, mostra o programa que a tarefa executa |

Saída de exemplo:

```text
TaskName            TaskPath  State  Acao
--------            --------  -----  ----
GoogleUpdateTaskM   \         Ready  C:\Program Files (x86)\Google\Update\GoogleUpdate.exe
SyncHelper          \         Ready  powershell.exe
```

Uma tarefa chamada `SyncHelper` que executa `powershell.exe` merece um olhar nos argumentos (`$_.Actions.Arguments`). Atacantes adoram tarefas que rodam PowerShell com comandos codificados. Lembre-se de que o filtro por pasta é só uma triagem: um atacante pode criar a tarefa dentro de `\Microsoft\` justamente para se esconder.

Para serviços, `Get-CimInstance Win32_Service | Select-Object Name, State, StartName, PathName` mostra o executável e a conta de cada um. Um serviço cujo caminho aponta para uma pasta temporária, ou que executa `cmd.exe /c ...`, é suspeito.

## Os logs do Windows

### O que são e onde ficam

O Windows grava eventos em **canais** (logs), cada um com um propósito. Os arquivos ficam em `C:\Windows\System32\winevt\Logs\`, com extensão `.evtx`, e podem ser lidos pelo **Visualizador de Eventos** (`eventvwr.msc`), pelo PowerShell ou pelo agente do SIEM.

| Canal | O que registra |
|---|---|
| **Security** | Logons, uso de privilégios, alterações de contas e grupos, criação de processos (se habilitada) |
| **System** | Serviços, drivers, desligamentos |
| **Application** | Eventos dos programas |
| **Microsoft-Windows-PowerShell/Operational** | Scripts do PowerShell executados (se habilitado) |
| **Microsoft-Windows-Sysmon/Operational** | Telemetria do Sysmon, se instalado |

Cada evento tem um **ID** numérico, que identifica o tipo, a data e hora, o computador e uma lista de **campos** com os detalhes.

:::caution[O que não foi configurado não é registrado]
Muitos eventos importantes **não vêm habilitados por padrão**: a criação de processos (4688) precisa da política de auditoria correspondente e de outra configuração para incluir a linha de comando; o registro de scripts do PowerShell (4104) precisa ser ativado; e o Sysmon precisa ser instalado. Antes de concluir "não aconteceu porque não há evento", verifique se o evento estava sendo gerado. A Microsoft documenta as configurações recomendadas em _Advanced security audit policy_.
:::

### Anatomia de um evento: o 4624

Quando a Marina abre `\\FS01\Financeiro`, o servidor de arquivos registra um logon de rede. O evento 4624, como XML (fictício e encurtado):

```xml
<Event>
  <System>
    <EventID>4624</EventID>
    <TimeCreated SystemTime="2026-12-13T12:05:41.338Z" />
    <Computer>FS01.corp.hanabipay.example</Computer>
  </System>
  <EventData>
    <Data Name="TargetUserSid">S-1-5-21-1004336348-1177238915-682003330-1104</Data>
    <Data Name="TargetUserName">marina.costa</Data>
    <Data Name="TargetDomainName">HANABI</Data>
    <Data Name="TargetLogonId">0x8a3f21</Data>
    <Data Name="LogonType">3</Data>
    <Data Name="LogonProcessName">Kerberos</Data>
    <Data Name="AuthenticationPackageName">Kerberos</Data>
    <Data Name="WorkstationName">-</Data>
    <Data Name="IpAddress">10.20.10.42</Data>
    <Data Name="IpPort">52311</Data>
  </EventData>
</Event>
```

| Campo | Valor | Como ler |
|---|---|---|
| `EventID` | 4624 | Logon bem-sucedido |
| `TimeCreated` | `2026-12-13T12:05:41Z` | Em UTC (9h05 em Brasília) |
| `Computer` | `FS01` | **Onde** o logon aconteceu: o servidor que foi acessado, não a estação |
| `TargetUserName` / `TargetDomainName` | `HANABI\marina.costa` | **Quem** fez logon |
| `TargetLogonId` | `0x8a3f21` | Identificador da sessão, para ligar a outros eventos (acessos a arquivos, logoff) |
| `LogonType` | 3 | Logon **de rede**: acesso a um recurso pela rede, sem sessão interativa (tabela abaixo) |
| `AuthenticationPackageName` | Kerberos | O protocolo usado. `NTLM` aqui, onde se esperava Kerberos, pode ser um sinal (veja _pass-the-hash_) |
| `IpAddress` | `10.20.10.42` | **De onde** veio: a estação da Marina |

**O que esse evento prova:** que a credencial da Marina foi usada a partir de `10.20.10.42` para acessar `FS01` às 12h05 UTC, com Kerberos. **O que não prova:** que foi a Marina sentada ao computador, nem quais arquivos foram abertos (isso viria dos eventos de acesso a compartilhamento, 5140 e 5145, se habilitados).

Repare que a mesma ação gera eventos em lugares diferentes: o **controlador de domínio** registra o pedido do ticket Kerberos (4769), o **servidor de arquivos** registra o logon (4624) e o acesso (5140). Montar a história exige juntar esses pedaços.

### Ler eventos pelo PowerShell

**Problema:** ver as últimas falhas de logon de um computador.

```powershell
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } -MaxEvents 5 |
  Select-Object TimeCreated, Id, @{n='Usuario';e={$_.Properties[5].Value}}, @{n='IP';e={$_.Properties[19].Value}}
```

| Parte | Significado |
|---|---|
| `Get-WinEvent` | Lê eventos de logs do Windows (substitui o antigo `Get-EventLog`) |
| `-FilterHashtable @{ ... }` | Filtro aplicado pelo próprio serviço de logs, bem mais rápido que filtrar depois: canal Security, ID 4625 |
| `-MaxEvents 5` | Só os 5 mais recentes |
| `$_.Properties[5]` e `[19]` | Posições dos campos `TargetUserName` e `IpAddress` dentro do evento 4625 |

O comando exige uma janela do PowerShell como administrador, porque o canal Security é protegido. Saída de exemplo:

```text
TimeCreated          Id   Usuario       IP
-----------          --   -------       --
13/12/2026 03:12:09  4625 administrador 203.0.113.77
13/12/2026 03:12:08  4625 admin         203.0.113.77
13/12/2026 03:12:08  4625 hanabi        203.0.113.77
```

**Interpretação:** várias falhas por segundo, com nomes de usuário genéricos, vindas de um IP externo: adivinhação automatizada de senhas contra algum serviço exposto, provavelmente RDP. A primeira pergunta é: **por que esse computador recebe tentativas de logon da internet?**

**Limitação:** acessar campos por posição (`Properties[5]`) é frágil, porque a posição muda de evento para evento. Scripts mais robustos convertem o evento em XML e buscam o campo pelo nome, como mostra [Automação](/nuvem-automacao/automacao/). Num ambiente com SIEM, essa consulta é feita no SIEM, com os campos já extraídos.

## Eventos de segurança que todo analista precisa reconhecer

Canal **Security**, salvo indicação:

| ID | Significado | Observação |
|---|---|---|
| 4624 / 4625 | Logon bem-sucedido / falho | O campo **LogonType** é essencial (tabela abaixo) |
| 4634 / 4647 | Logoff | Calcula a duração de sessões |
| 4648 | Logon com credenciais explícitas | `runas`, movimentação lateral |
| 4672 | Privilégios especiais atribuídos ao logon | Logon de conta administrativa |
| 4688 | Criação de processo | Ative a auditoria da linha de comando |
| 4697 / 7045 (System) | Serviço instalado | PsExec e muitos malwares criam serviços |
| 4698 | Tarefa agendada criada | Persistência |
| 4720 / 4722 | Conta criada / habilitada | |
| 4728 / 4732 / 4756 | Membro adicionado a grupo global / local / universal | Escalada para grupos privilegiados |
| 4740 | Conta bloqueada | Força bruta ou senha antiga em cache |
| 4768 / 4769 / 4771 | TGT pedido / ticket de serviço pedido / pré-autenticação falhou | Base para detectar abusos de Kerberos |
| 4776 | Validação de credencial NTLM | |
| 4662 | Operação em objeto do AD | Usado para detectar DCSync |
| 5140 / 5145 | Acesso a compartilhamento de rede / verificação detalhada | |
| 1102 | Log de segurança apagado | Quase sempre merece investigação |
| 4104 (PowerShell/Operational) | Script Block Logging | Mostra o script já decodificado |

Os eventos de Kerberos (4768, 4769, 4771), NTLM (4776) e de objetos do AD (4662) são gerados nos **controladores de domínio** e explicados em [Active Directory](/fundamentos/active-directory/).

### Os tipos de logon

O **LogonType** diz **como** a sessão começou. Ele muda completamente a leitura de um logon:

| Tipo | Nome | Quando acontece | Exemplo na Hanabi Pay |
|---|---|---|---|
| 2 | Interativo | Login no teclado do próprio computador | A Marina entra na `HNB-WS-042` de manhã |
| 3 | Rede | Acesso a um recurso pela rede | A Marina abre `\\FS01\Financeiro` |
| 4 | Batch | Tarefa agendada | O backup da madrugada |
| 5 | Serviço | Um serviço iniciou com uma conta | O SQL Server iniciando com `svc_sql` |
| 7 | Desbloqueio | Desbloqueio da tela | A Marina volta do almoço |
| 8 | Rede em texto claro | Credencial enviada sem proteção (alguns serviços web, IIS com autenticação básica) | Deveria ser raro |
| 9 | Novas credenciais | `runas /netonly`: credenciais diferentes só para acessos de rede | Comum em _pass-the-hash_ |
| 10 | Interativo remoto | Área de trabalho remota (RDP) | O Rafael acessando o `SQL01` |
| 11 | Interativo com cache | Login sem contato com o controlador de domínio, usando credencial em cache | Notebook fora da rede |

Uma leitura rápida: um logon tipo **10** (RDP) na estação de um funcionário do financeiro, vindo de outra estação, é muito mais suspeito que um tipo **3** num servidor de arquivos.

## Sysmon: mais olhos no Windows

O **Sysmon** (_System Monitor_, da coleção Sysinternals da Microsoft) é um serviço gratuito que registra atividade com muito mais detalhe que os logs nativos, no canal `Microsoft-Windows-Sysmon/Operational`. Ele é instalado com um arquivo de configuração que define o que registrar e o que ignorar:

```text
sysmon64.exe -accepteula -i sysmonconfig.xml
```

`-accepteula` aceita a licença sem janela; `-i` instala com a configuração indicada. Use uma configuração mantida pela comunidade (por exemplo, a de SwiftOnSecurity ou a sysmon-modular) como ponto de partida e ajuste ao seu ambiente: registrar tudo gera volume demais, e registrar pouco cria pontos cegos.

| ID | Evento |
|---|---|
| 1 | Criação de processo (com hash e linha de comando) |
| 3 | Conexão de rede |
| 7 | Imagem (DLL) carregada |
| 8 | CreateRemoteThread (injeção) |
| 10 | Acesso a processo (ex.: leitura da memória do `lsass.exe`) |
| 11 | Arquivo criado |
| 12 / 13 / 14 | Registro: criação/exclusão, alteração de valor, renomeação |
| 15 | Alternate Data Stream criado |
| 17 / 18 | Named pipe criado / conectado |
| 19 / 20 / 21 | Persistência via WMI (filter, consumer, binding) |
| 22 | Consulta DNS |
| 23 / 26 | Arquivo excluído (arquivado / apenas detectado) |
| 25 | Adulteração de processo (process hollowing/herpaderping) |

O evento 1 é o mais usado: traz o processo, a linha de comando completa, o **processo pai**, o usuário e o hash do executável. É com ele que se enxerga a cadeia `WINWORD.EXE → powershell.exe -enc ...` que você viu em [Sistemas operacionais](/computacao/sistemas-operacionais/).

:::note
O Sysmon não registra logons. Logons vêm do canal Security (4624/4625).
:::

## Proteções nativas

O Windows traz várias camadas de proteção. Saber o que cada uma faz ajuda a entender alertas e a perceber quando alguém tenta desligá-las:

| Proteção | O que faz |
|---|---|
| **UAC** | Exige confirmação para elevar privilégios (veja acima) |
| **ASLR** (_Address Space Layout Randomization_) | Sorteia onde cada parte de um programa fica na memória, dificultando a exploração de falhas que dependem de endereços fixos |
| **DEP** (_Data Execution Prevention_) | Impede executar código em áreas de memória destinadas a dados, contra a confusão entre dados e instruções vista em [Como um computador funciona](/computacao/como-funciona-um-computador/) |
| **Credential Guard** | Isola segredos do LSASS com virtualização, de modo que nem um administrador consegue lê-los da memória |
| **LSA Protection** (RunAsPPL) | Faz o LSASS rodar como processo protegido, bloqueando a leitura da sua memória por programas comuns |
| **Windows Defender Application Control** e **AppLocker** | Permitem executar só programas aprovados |
| **Microsoft Defender Antivirus** e **Defender for Endpoint** | Antivírus e EDR (antigo "ATP"), que registram e bloqueiam comportamento malicioso |
| **Attack Surface Reduction** (ASR) | Regras como bloquear processos filhos do Office e roubo de credenciais do LSASS |
| **Controlled Folder Access** | Proteção contra ransomware em pastas protegidas |
| **BitLocker** e o **firewall nativo** | Criptografia de disco ([Criptografia aplicada](/fundamentos/criptografia/)) e filtro de conexões no próprio computador |

Desativar essas proteções é um passo comum de atacantes antes de agir. Alterações na configuração do Defender, exclusões de pastas no antivírus e serviços de segurança parados são sinais a monitorar (ATT&CK T1562.001).

## Abusos comuns (visão defensiva)

### Viver da terra

Atacantes preferem usar ferramentas que já estão no Windows, como PowerShell, `certutil`, `rundll32`, `mshta`, `wmic` e `regsvr32`. Essa estratégia se chama **viver da terra** (_living off the land_), e os programas usados assim são chamados de **LOLBins**. Eles são assinados pela Microsoft e usados por administradores, então não chamam atenção por si sós. O projeto [LOLBAS](https://lolbas-project.github.io/) cataloga os usos abusivos de cada um. A detecção depende de **contexto**: quem chamou, com que argumentos, em que máquina. `certutil` baixando um arquivo da internet numa estação do financeiro é bem diferente de `certutil` gerenciando certificados num servidor.

### Roubo e reutilização de credenciais

| Técnica | O que é | Sinais |
|---|---|---|
| Pass-the-Hash (T1550.002) | Autenticar com o hash NTLM, sem a senha | 4624 tipo 9 com `seclogo`, ou tipo 3 NTLM de origem incomum |
| Pass-the-Ticket (T1550.003) | Reutilizar ticket Kerberos roubado | Ticket usado em host diferente de onde foi emitido |
| Overpass-the-Hash | Usar o hash para pedir um TGT | 4768 com cifra RC4 numa conta que normalmente usa AES |
| Despejo de credenciais (T1003.001) | Ler a memória do LSASS (Mimikatz, procdump) | Sysmon 10 com `TargetImage` = `lsass.exe` e acesso incomum |
| Kerberoasting, DCSync, Golden Ticket | Abusos de identidade | Veja [Active Directory](/fundamentos/active-directory/) |

O caminho típico de um ataque a uma rede Windows junta essas peças: entrar numa estação (phishing), conseguir privilégio de administrador local, ler a memória do LSASS, reutilizar as credenciais encontradas para chegar a outros computadores e repetir até achar uma conta de administrador do domínio. É exatamente o que a separação entre `rafael.lima` e `adm.rafael`, o Credential Guard e o modelo de contas em camadas tentam impedir.

## Exercícios

1. Uma lista de processos mostra `lsass.exe` com pai `explorer.exe`, rodando de `C:\Users\Public\`. O que isso indica?
2. Qual a diferença entre um logon tipo 2, tipo 3 e tipo 10? Dê um exemplo de cada na Hanabi Pay.
3. O evento 4624 registrado no `FS01` mostra `IpAddress` = `10.20.10.42`. Em qual computador o evento foi gravado, e de qual computador veio o acesso?
4. Você procura eventos 4688 com a linha de comando de um processo suspeito e não encontra nenhum. Que explicações existem além de "o processo não rodou"?
5. Por que um atacante com o hash NT de uma conta não precisa quebrar a senha para usá-la?
6. Uma chave `Run` aponta para `C:\Users\marina.costa\AppData\Roaming\Updater\upd.exe`. Liste três verificações que você faria antes de concluir algo.

<details>
<summary>Respostas comentadas</summary>

1. É quase certamente um **impostor**: o `lsass.exe` legítimo é único, tem pai `wininit.exe` e roda de `C:\Windows\System32`. Um processo com esse nome, iniciado pela área de trabalho e numa pasta pública, é um disfarce. Próximos passos: hash e assinatura do arquivo, conexões de rede do processo, como ele chegou ali.
2. Tipo 2 é interativo, no teclado do próprio computador: a Marina entrando na estação. Tipo 3 é de rede, acessando um recurso: a Marina abrindo a pasta do `FS01`. Tipo 10 é área de trabalho remota: o Rafael acessando o `SQL01` por RDP.
3. O evento foi gravado no **`FS01`**, o computador que recebeu o acesso. O acesso veio de **`10.20.10.42`**, a estação da Marina, como indicado no campo `IpAddress`.
4. A auditoria de criação de processos pode estar **desligada**; a inclusão da linha de comando pode não estar configurada; o log pode ter sido **apagado** (procure o evento 1102) ou ter sido sobrescrito por falta de espaço; o evento pode não ter sido coletado pelo SIEM; ou você pode estar procurando no computador errado.
5. Porque, nos protocolos NTLM do Windows, a prova de identidade é calculada a partir do hash, e não da senha. Quem tem o hash consegue responder ao desafio de autenticação como se soubesse a senha. É o _pass-the-hash_.
6. Exemplos: calcular o **hash** do arquivo e pesquisá-lo em threat intel; verificar a **assinatura digital** e o editor; descobrir **quando** a chave foi criada e por qual processo (Sysmon 13, EDR); ver se o mesmo programa existe em **outras estações** (software corporativo legítimo costuma estar em muitas); ver as **conexões de rede** do processo.

</details>

## Fontes

- Microsoft Learn. [Advanced security audit policy settings](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/advanced-security-audit-policy-settings) e [4624(S): An account was successfully logged on](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624).
- Microsoft Learn. [Events to monitor (Appendix L)](https://learn.microsoft.com/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor) e [Command line process auditing](https://learn.microsoft.com/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing).
- Microsoft Learn. [Sysmon](https://learn.microsoft.com/sysinternals/downloads/sysmon), [Autoruns](https://learn.microsoft.com/sysinternals/downloads/autoruns) e [about_Logging_Windows (PowerShell Script Block Logging)](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_logging_windows).
- Microsoft Learn. [Access tokens](https://learn.microsoft.com/windows/win32/secauthz/access-tokens), [How User Account Control works](https://learn.microsoft.com/windows/security/application-security/application-control/user-account-control/how-it-works), [Credential Guard](https://learn.microsoft.com/windows/security/identity-protection/credential-guard/) e [Configure added LSA protection](https://learn.microsoft.com/windows-server/security/credentials-protection-and-management/configuring-additional-lsa-protection).
- Microsoft Learn. [Attack surface reduction rules reference](https://learn.microsoft.com/defender-endpoint/attack-surface-reduction-rules-reference) e [Secure the Windows boot process](https://learn.microsoft.com/windows/security/operating-system-security/system-security/secure-the-windows-10-boot-process).
- Microsoft Learn. [Get-WinEvent](https://learn.microsoft.com/powershell/module/microsoft.powershell.diagnostics/get-winevent), [Get-ScheduledTask](https://learn.microsoft.com/powershell/module/scheduledtasks/get-scheduledtask) e [reg query](https://learn.microsoft.com/windows-server/administration/windows-commands/reg-query).
- SANS. [Hunt Evil poster](https://www.sans.org/posters/hunt-evil/).
- LOLBAS Project. [Living Off The Land Binaries, Scripts and Libraries](https://lolbas-project.github.io/).
- MITRE ATT&CK. [T1003.001 LSASS Memory](https://attack.mitre.org/techniques/T1003/001/), [T1550.002 Pass the Hash](https://attack.mitre.org/techniques/T1550/002/), [T1550.003 Pass the Ticket](https://attack.mitre.org/techniques/T1550/003/), [T1547.001 Registry Run Keys](https://attack.mitre.org/techniques/T1547/001/), [T1053.005 Scheduled Task](https://attack.mitre.org/techniques/T1053/005/), [T1548.002 Bypass UAC](https://attack.mitre.org/techniques/T1548/002/), [T1562.001 Disable or Modify Tools](https://attack.mitre.org/techniques/T1562/001/), [T1564.004 NTFS File Attributes](https://attack.mitre.org/techniques/T1564/004/).
