---
title: Sistemas operacionais
description: "O que é um sistema operacional e o que ele faz por você: núcleo, processos, memória, arquivos, usuários, permissões e serviços. Inclui um primeiro contato com a linha de comando, explicando como ler qualquer comando antes de executá-lo."
nivel: fundamental
prerequisitos:
  - computacao/como-funciona-um-computador
sidebar:
  order: 2
---

**Em poucas palavras:** o **sistema operacional** (SO) é o programa que administra o computador. Ele decide qual programa usa o processador em cada instante, reparte a memória, organiza os arquivos, controla quem pode fazer o quê e oferece aos outros programas uma forma padronizada de usar o hardware. Windows, Linux e macOS são sistemas operacionais. Quase todo ataque tenta, em algum momento, enganar ou dominar o sistema operacional, e quase toda evidência que você vai analisar foi registrada por ele.

## O problema que o sistema operacional resolve

Imagine um prédio de escritórios sem administração: cada empresa pega a sala que quiser, usa o elevador quando bem entender e qualquer pessoa entra em qualquer sala. Viraria caos em minutos.

Um computador moderno roda centenas de programas ao mesmo tempo. Sem um administrador, cada programa precisaria saber falar com cada modelo de disco, de placa de rede e de impressora; dois programas poderiam escrever no mesmo pedaço de memória e corromper um ao outro; e qualquer programa poderia ler os arquivos de qualquer pessoa.

O sistema operacional é a administração do prédio. Ele resolve quatro problemas:

1. **Compartilhar** o processador e a memória entre muitos programas.
2. **Esconder a complexidade** do hardware: o programa pede "grave este arquivo", e o SO cuida de como o disco funciona.
3. **Isolar** os programas uns dos outros, para que um erro ou um programa malicioso não derrube os demais.
4. **Controlar o acesso:** quem pode ler, alterar ou executar cada coisa.

## Um pouco de história

Os primeiros computadores rodavam um programa de cada vez, carregado à mão. Nos anos 1960 surgiram sistemas que dividiam a máquina entre vários usuários. O **Unix**, criado em 1969 nos Bell Labs, consolidou ideias que existem até hoje: tudo organizado numa árvore de arquivos, usuários com permissões, pequenos programas que se combinam. O **Linux** (1991) e o **macOS** herdaram essas ideias. O **Windows**, da Microsoft, seguiu outra linhagem: a família Windows NT, base de todas as versões atuais, foi lançada em 1993.

Saber que Linux e macOS são "parentes" do Unix, e que o Windows tem outra origem, explica por que comandos, caminhos de arquivo e permissões são diferentes entre eles.

## Núcleo e espaço do usuário

O sistema operacional tem uma parte central, o **núcleo** ou **kernel**, que tem acesso total ao hardware. Os programas comuns, como navegador, Excel e até as ferramentas de linha de comando, rodam no **espaço do usuário** (_user mode_), com acesso limitado.

<figure class="figura">
<a href="/figuras/so-camadas.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/so-camadas-vertical.svg">
<img src="/figuras/so-camadas.svg" width="1010" height="712" loading="lazy" alt="Figura 1, as camadas de um sistema operacional, em três faixas empilhadas. No alto, o espaço do usuário (navegador, Excel, PowerShell), com acesso limitado. Abaixo, separado por uma linha tracejada chamada “chamadas de sistema”, atravessada por setas nos dois sentidos, fica o núcleo (kernel), que cuida de processos, memória, arquivos, rede e drivers, com acesso total. Na base, o hardware: processador, memória, disco e placa de rede, ligado ao núcleo. Nota: um programa comum não toca no hardware; ele pede ao núcleo por uma chamada de sistema, e o núcleo decide se atende.">
</picture>
</a>
</figure>

Quando um programa precisa de algo que só o núcleo pode fazer, como abrir um arquivo, criar um processo ou enviar dados pela rede, ele faz um pedido formal, a **chamada de sistema** (_system call_ ou _syscall_). É como o inquilino que não tem a chave da casa de máquinas e precisa pedir ao zelador.

Os **drivers** são pedaços de software que ensinam o núcleo a falar com um hardware específico, e muitos rodam dentro do núcleo, com acesso total.

**Relação com a segurança:**

- Como o núcleo tem poder total, um código malicioso que chega a ele, por um driver malicioso ou uma falha no núcleo, pode esconder processos e arquivos de qualquer ferramenta que rode no espaço do usuário. Esse tipo de malware se chama **rootkit**.
- Como toda ação importante passa por uma chamada de sistema, observar essas chamadas é uma forma poderosa de detectar comportamento. É o que fazem ferramentas como o EDR, o Sysmon e o auditd, que você vai conhecer mais adiante.

## Processos: o sistema operacional como maestro

No capítulo anterior você viu que um processo é um programa em execução. O sistema operacional cuida de cada processo do nascimento à morte:

- **Cria** o processo quando outro processo pede, e anota quem é o pai.
- **Dá um número** (PID) e uma **identidade**: todo processo roda em nome de um usuário, e herda as permissões dele.
- **Reparte o processador:** troca entre os processos milhares de vezes por segundo, dando a impressão de que tudo roda ao mesmo tempo.
- **Isola a memória:** cada processo enxerga a sua própria memória, chamada **memória virtual**, e não consegue ler a de outro, a menos que tenha permissão especial para isso.
- **Encerra** o processo e libera os recursos.

Os processos formam uma **árvore**, porque cada um tem um pai. No Windows, uma árvore típica do computador da Marina:

<figure class="figura">
<a href="/figuras/processos-comum.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/processos-comum-vertical.svg">
<img src="/figuras/processos-comum.svg" width="1010" height="628" loading="lazy" alt="Figura 2, uma árvore de processos comum. O wininit.exe é pai do services.exe (gerencia os serviços), que é pai do svchost.exe (hospeda serviços do Windows). Em outro ramo, o explorer.exe (área de trabalho da Marina) é pai do EXCEL.EXE, do msedge.exe e do OUTLOOK.EXE; o msedge.exe tem um filho msedge.exe (abas do navegador).">
</picture>
</a>
</figure>

*(Árvore simplificada e fictícia.)*

Agora compare com esta:

<figure class="figura">
<a href="/figuras/processos-suspeita.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/processos-suspeita-vertical.svg">
<img src="/figuras/processos-suspeita.svg" width="1010" height="458" loading="lazy" alt="Figura 3, uma árvore de processos suspeita. O explorer.exe é pai do OUTLOOK.EXE, que é pai do WINWORD.EXE (abriu um anexo), que é pai de powershell.exe -enc JABjAD0A..., destacado em vermelho: o Word abrindo um PowerShell com comando codificado. Nota: a árvore não prova nada sozinha (existem macros legítimas), mas é um indicador forte.">
</picture>
</a>
</figure>

O Word abrindo um PowerShell, e ainda com um comando codificado, é o tipo de **cadeia de processos** que a defesa aprende a reconhecer. A árvore não prova nada sozinha (existem macros legítimas), mas é um indicador forte, e você vai encontrá-la em [Como ataques acontecem](/ameacas/como-ataques-acontecem/) e nas regras de detecção.

Um processo pode ter várias **threads** (linhas de execução), que dividem a mesma memória e trabalham em paralelo. Para a maior parte do trabalho de defesa, basta saber que elas existem. Algumas técnicas de ataque injetam código como uma nova thread dentro de um processo legítimo, para se esconder atrás do nome dele.

## Usuários, grupos e permissões

O sistema operacional precisa saber **quem** está fazendo cada coisa. Para isso existem as **contas de usuário**. Cada pessoa, e também cada serviço, tem uma conta, e tudo o que ela executa roda com as permissões dessa conta.

Para não configurar permissões pessoa por pessoa, as contas são reunidas em **grupos**: "financeiro", "TI", "administradores". Dá-se a permissão ao grupo, e quem está no grupo a recebe.

Cada arquivo, pasta, processo e configuração tem regras dizendo quem pode **ler**, **alterar** e **executar**. Exemplos na Hanabi Pay:

| Recurso | Quem pode ler | Quem pode alterar |
|---|---|---|
| Pasta `\\FS01\Financeiro` | Grupo Financeiro | Grupo Financeiro |
| Configurações do sistema da estação da Marina | Todos os usuários | Só administradores |
| Arquivo de senhas do Linux `/etc/shadow` em `SRV-API01` | Só o root | Só o root |

### Administrador e root: o "superusuário"

Todo sistema tem uma conta, ou um grupo, com **poder total**: **Administrador** no Windows e **root** no Linux. Ela instala programas, lê qualquer arquivo, cria contas e desliga as proteções.

Por isso a conta administrativa é o objetivo de quase todo atacante. Conseguir mais permissões do que se tinha se chama **escalação de privilégio** (_privilege escalation_). E é por isso que vale o **princípio do menor privilégio**: cada pessoa e cada programa deve ter só as permissões necessárias para a sua tarefa. Se a conta da Marina for roubada, o estrago fica limitado ao que a Marina pode fazer. É o mesmo motivo de o Rafael ter uma conta comum e uma administrativa, como você viu em [Hanabi Pay](/comece-aqui/hanabi-pay/).

## Arquivos e sistemas de arquivos

O **sistema de arquivos** é a forma como o SO organiza os bytes no disco em arquivos e pastas, guardando nome, tamanho, datas e permissões de cada um. O Windows usa principalmente o **NTFS**; o Linux, em geral, o **ext4**, o **XFS** ou o **Btrfs**.

A forma de escrever um **caminho**, o "endereço" de um arquivo, muda entre os sistemas:

| | Windows | Linux |
|---|---|---|
| Raiz | Uma letra por disco: `C:\` | Uma única árvore começando em `/` |
| Separador | Barra invertida `\` | Barra `/` |
| Exemplo | `C:\Users\marina.costa\Documents\fechamento.xlsx` | `/home/rafael/scripts/backup.sh` |
| Pasta do usuário | `C:\Users\<nome>` | `/home/<nome>` |
| Programas do sistema | `C:\Windows\System32` | `/usr/bin`, `/usr/sbin` |
| Arquivos temporários | `C:\Users\<nome>\AppData\Local\Temp` | `/tmp` |
| Maiúsculas e minúsculas | Indiferentes (`Temp` = `temp`) | Diferentes (`Temp` ≠ `temp`) |

Um caminho **absoluto** começa na raiz (`C:\...` ou `/...`). Um caminho **relativo** parte da pasta em que você está (`Documents\fechamento.xlsx`).

**Relação com a segurança:** a pasta de onde um programa roda diz muito. `C:\Windows\System32\svchost.exe` é um componente do Windows. Já `C:\Users\marina.costa\AppData\Local\Temp\svchost.exe` é um arquivo com o mesmo nome rodando de uma pasta temporária: um disfarce clássico.

## Serviços e tarefas agendadas

Muitos programas rodam sem ninguém clicar neles, em segundo plano:

- **Serviços** (no Windows) ou **daemons** (no Linux) são programas que o sistema inicia sozinho, normalmente durante a inicialização, e mantém rodando: o servidor de arquivos, o antivírus, o agente do SIEM.
- **Tarefas agendadas** (no Windows) ou **cron** e **timers do systemd** (no Linux) executam programas em horários definidos: o backup das 3h, a limpeza semanal.

Esses mecanismos são úteis e legítimos, e por isso mesmo são usados por atacantes para **persistência**, ou seja, para continuar no computador depois de um reinício. Criar um serviço ou uma tarefa agendada fora das janelas de mudança é um sinal clássico que você vai aprender a detectar nos capítulos de [Windows](/fundamentos/windows/) e [Linux](/fundamentos/linux/).

## O sistema registra o que acontece

O sistema operacional anota boa parte do que faz: quem fez login, que serviço foi instalado, que erro aconteceu. Esses registros são os **logs**. No Windows, ficam no **Visualizador de Eventos**; no Linux, em arquivos de `/var/log` e no **journal** do systemd. Eles são a principal fonte de evidência do trabalho de defesa e ganham uma parte inteira do livro, a [Parte V: Logs e telemetria](/logs/).

## Primeiro contato com a linha de comando

Os computadores podem ser usados de dois jeitos: pela **interface gráfica**, com janelas e cliques, ou pela **linha de comando**, digitando instruções em texto. Profissionais de segurança usam muito a linha de comando, por três motivos:

- **Precisão:** um comando diz exatamente o que fazer, e o resultado pode ser copiado e documentado.
- **Automação:** comandos podem ser combinados e repetidos em scripts.
- **Alcance:** servidores Linux e ferramentas de investigação muitas vezes nem têm interface gráfica.

O programa que lê o que você digita e executa os comandos se chama **shell** (casca, a camada em volta do núcleo). No Windows, os shells são o **PowerShell** e o antigo **Prompt de Comando** (`cmd.exe`). No Linux, o mais comum é o **Bash**. A janela onde você digita é o **terminal**.

### Como ler um comando

Quase todo comando tem a mesma anatomia:

<figure class="figura">
<a href="/figuras/comando-ps.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/comando-ps-vertical.svg">
<img src="/figuras/comando-ps.svg" width="1010" height="394" loading="lazy" alt="Figura 4, as partes do comando ps -o pid,ppid,user,cmd -u rafael. Primeira parte, ps: o programa a executar. Segunda, -o pid,ppid,user,cmd: uma opção com valor, que diz quais colunas mostrar. Terceira, -u rafael: outra opção com seu valor, que limita aos processos do usuário rafael.">
</picture>
</a>
</figure>

- **Programa:** o primeiro termo é sempre o programa (`ps`, `ls`, `Get-Process`).
- **Opções** (ou _flags_, parâmetros): mudam o comportamento. No Linux, normalmente começam com `-` ou `--` (`-l`, `--help`). No PowerShell, com `-` e um nome (`-Name`). No `cmd.exe`, às vezes com `/` (`/v`).
- **Argumentos:** o alvo do comando, como um arquivo ou um nome (`ls /var/log`).

:::tip[Antes de executar qualquer comando]
Faça três perguntas: **que programa é esse?**, **o que cada opção faz?** e **o que ele altera?** Comandos de leitura, como listar e mostrar, são seguros. Comandos que apagam, alteram ou enviam algo exigem cuidado. Para descobrir o que um comando faz, use a ajuda embutida: `man ps` ou `ps --help` no Linux, e `Get-Help Get-Process` no PowerShell.
:::

### Exemplo 1: quem sou eu?

**Problema:** saber em nome de qual conta o terminal está rodando. Parece trivial, mas é a primeira pergunta de quem investiga um computador, e também a primeira de quem o invade.

```bash
whoami
```

O comando `whoami` ("quem sou eu") existe no Windows e no Linux e não tem opções obrigatórias. Saídas possíveis:

```text
hanabi\marina.costa        ← Windows: domínio\usuário
rafael                     ← Linux: só o nome do usuário
```

**Interpretação:** no Windows, `hanabi\marina.costa` mostra que a conta é do domínio `HANABI` (veja [Active Directory](/fundamentos/active-directory/)), e não uma conta local daquele computador. Na investigação, um `whoami` executado por um processo que não deveria estar perguntando isso é um indicador de reconhecimento: atacantes recém-chegados costumam rodá-lo para saber onde caíram.

### Exemplo 2: listar processos no Linux

**Problema:** ver o que está rodando no servidor `SRV-API01` e quem iniciou cada processo.

```bash
ps -eo pid,ppid,user,cmd --forest
```

| Parte | Significado |
|---|---|
| `ps` | Programa que lista processos (_process status_) |
| `-e` | Todos os processos, de todos os usuários (sem ela, só os do terminal atual) |
| `-o pid,ppid,user,cmd` | Escolhe as colunas: PID, PID do pai (PPID), usuário e linha de comando |
| `--forest` | Desenha a árvore de parentesco |

Saída de exemplo (fictícia e encurtada):

```text
    PID    PPID USER     CMD
      1       0 root     /sbin/init
    812       1 root     /usr/sbin/sshd -D
   4410     812 root      \_ sshd: rafael [priv]
   4432    4410 rafael        \_ sshd: rafael@pts/0
   4433    4432 rafael            \_ -bash
   4519    4433 rafael                \_ ps -eo pid,ppid,user,cmd --forest
   1020       1 hanabi   /opt/hanabi/api-server --port 8443
```

**Como interpretar:**

- O processo 1 (`init`) é o primeiro do sistema; todos descendem dele.
- O Rafael entrou por SSH (acesso remoto seguro): o serviço `sshd` (PID 812) criou uma sessão para ele, que abriu um shell `bash` (4433), de onde ele rodou o próprio `ps`.
- A API da empresa roda como o usuário `hanabi`, e não como `root`: é o menor privilégio aplicado.
- Se aparecesse um `bash` como filho de `api-server`, seria muito suspeito. Um servidor de API não deveria abrir shells, e esse padrão é típico de uma aplicação invadida que dá ao atacante uma linha de comando.

**Limitações:** o `ps` mostra o que está rodando **agora**. Um processo que já terminou não aparece. Para o passado, você precisa de logs (veja [Linux](/fundamentos/linux/)).

### Exemplo 3: permissões de um arquivo no Linux

**Problema:** saber quem pode ler um arquivo.

```bash
ls -l /srv/relatorios/fechamento-2026-11.csv
```

`ls` lista arquivos; `-l` pede o formato longo, com permissões, dono e data. Saída:

```text
-rw-r----- 1 hanabi financeiro 48213 dez 13 10:02 /srv/relatorios/fechamento-2026-11.csv
```

Lendo da esquerda para a direita:

| Trecho | Significado |
|---|---|
| `-` | Tipo: arquivo comum (`d` seria diretório, `l` um atalho) |
| `rw-` | O **dono** pode ler (`r`) e escrever (`w`), mas não executar |
| `r--` | O **grupo** pode só ler |
| `---` | **Outros** usuários não podem nada |
| `1` | Número de nomes (links) que apontam para este arquivo |
| `hanabi` | Dono do arquivo |
| `financeiro` | Grupo do arquivo |
| `48213` | Tamanho em bytes |
| `dez 13 10:02` | Data da última modificação |

**Interpretação:** só o usuário `hanabi` e o grupo `financeiro` conseguem ler os relatórios. Se a última coluna de permissões fosse `r--` (outros podem ler), qualquer conta do servidor, inclusive a de um atacante que invadisse outro serviço, poderia ler dados financeiros.

### Entradas, saídas e o "cano"

Todo processo de linha de comando tem três canais: **entrada padrão** (_stdin_, normalmente o teclado), **saída padrão** (_stdout_, o resultado, normalmente a tela) e **saída de erro** (_stderr_, as mensagens de erro). Os shells permitem redirecionar esses canais:

| Símbolo | O que faz | Exemplo |
|---|---|---|
| `>` | Envia a saída para um arquivo (substitui o conteúdo) | `ps -ef > processos.txt` |
| `>>` | Acrescenta ao fim do arquivo | `date >> registro.txt` |
| `\|` | **Pipe** ("cano"): a saída de um comando vira a entrada do próximo | `ps -ef \| grep ssh` |

O pipe é a ideia mais poderosa da linha de comando. Em `ps -ef | grep ssh`, o `ps` lista todos os processos e o `grep` filtra só as linhas que contêm "ssh". Combinando programas pequenos, você monta análises que nenhum deles faz sozinho. O capítulo [Programação para analistas](/computacao/programacao/) volta a esse tema.

Todo comando também termina com um **código de saída**: `0` significa sucesso, e qualquer outro número indica erro. No Bash ele fica na variável `$?`; no PowerShell, em `$LASTEXITCODE`.

## Windows e Linux lado a lado

| Conceito | Windows | Linux |
|---|---|---|
| Superusuário | Administrador, grupo Administrators, conta SYSTEM | root (UID 0) |
| Shell | PowerShell, `cmd.exe` | Bash, zsh |
| Serviços | Serviços do Windows (`services.msc`) | Daemons gerenciados pelo systemd |
| Agendamento | Agendador de Tarefas | cron, timers do systemd |
| Configuração | Registro do Windows e arquivos | Arquivos de texto em `/etc` |
| Logs | Visualizador de Eventos (arquivos `.evtx`) | `/var/log`, journal do systemd |
| Listar processos | `tasklist`, `Get-Process` | `ps`, `top` |
| Contas em rede | Active Directory | LDAP, ou integração com o Active Directory |

Os capítulos [Windows](/fundamentos/windows/) e [Linux](/fundamentos/linux/) aprofundam cada coluna pela ótica de quem defende.

## Exercícios

1. Por que um programa comum não acessa o disco diretamente e precisa pedir ao núcleo?
2. Na árvore de processos abaixo, o que chama a atenção?
<figure class="figura">
<a href="/figuras/processos-exercicio.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/processos-exercicio-vertical.svg">
<img src="/figuras/processos-exercicio.svg" width="1010" height="318" loading="lazy" alt="Figura 5, exercício. Árvore de processos: o services.exe é pai do sqlservr.exe, que é pai de cmd.exe /c whoami.">
</picture>
</a>
</figure>
3. Leia a permissão `-rwxrwxrwx` e diga quem pode fazer o quê. Por que isso seria um problema num script executado pelo root todo dia?
4. Explique o que faz `ps -ef | grep api-server`.

<details>
<summary>Respostas comentadas</summary>

1. Para que o sistema possa **compartilhar** o disco entre todos os programas, **isolar** um do outro e **verificar permissões**. Se cada programa acessasse o hardware direto, nenhuma regra de acesso funcionaria.
2. O banco de dados (`sqlservr.exe`) criou um `cmd.exe` que executou `whoami`. Bancos de dados raramente abrem linhas de comando, e `whoami` é um comando típico de reconhecimento. É um indicador forte de que alguém está usando o banco para executar comandos no servidor, por exemplo por uma falha ou por um recurso perigoso habilitado. Ainda é preciso investigar: algumas rotinas de administração fazem isso, e o contexto decide.
3. Dono, grupo e todos os outros usuários podem ler, alterar e executar. Se o root executa esse script todo dia, **qualquer usuário** pode alterá-lo para incluir comandos próprios, que depois rodarão como root. É uma escalação de privilégio clássica.
4. `ps -ef` lista todos os processos em formato completo, e o pipe envia essa lista ao `grep`, que mostra só as linhas contendo "api-server". O resultado mostra se o serviço está rodando, com qual PID e usuário. Um detalhe: a própria linha do `grep api-server` também costuma aparecer no resultado, porque ela contém o texto procurado.

</details>

## Fontes

- Microsoft Learn. [User mode and kernel mode](https://learn.microsoft.com/windows-hardware/drivers/gettingstarted/user-mode-and-kernel-mode).
- Microsoft Learn. [Processes and Threads](https://learn.microsoft.com/windows/win32/procthread/processes-and-threads).
- Linux man-pages. [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html), [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html), [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html).
- Microsoft Learn. [about_Redirection](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_redirection).
- The Open Group. [POSIX.1-2024 (IEEE Std 1003.1)](https://pubs.opengroup.org/onlinepubs/9799919799/), shell e utilitários.
