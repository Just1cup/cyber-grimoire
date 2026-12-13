---
title: Como um computador funciona
description: "O ponto de partida do livro: o que é um computador, de que partes ele é feito, o que são bits e bytes, a diferença entre memória e armazenamento, o que é um programa e por que tudo isso importa para quem defende sistemas."
nivel: fundamental
prerequisitos:
  - comece-aqui/pensar-como-investigador
sidebar:
  order: 1
---

**Em poucas palavras:** um computador é uma máquina que **guarda informação e segue instruções** para transformá-la. Ele tem um processador, que executa as instruções, uma memória rápida e temporária, onde ficam os programas em uso, um armazenamento lento e permanente, onde ficam os arquivos, e dispositivos para conversar com o mundo, como teclado, tela e placa de rede. Tudo o que ele guarda e processa é, no fundo, uma sequência de zeros e uns. Entender essas peças explica coisas que você vai encontrar em todo o livro: por que desligar um computador invadido pode destruir provas, por que um ransomware ataca arquivos e por que a rede é a porta de entrada de tantos ataques.

## O que é um computador e que problema ele resolve

Antes dos computadores eletrônicos, "computador" era uma profissão: pessoas que faziam cálculos à mão, por exemplo para tabelas de navegação ou de artilharia. O problema era claro. Cálculos longos eram lentos, caros e cheios de erros humanos.

As primeiras máquinas eletrônicas, nos anos 1940, resolviam esse problema para tarefas específicas, mas cada nova tarefa exigia reconectar cabos. A grande virada veio com a ideia do **programa armazenado**, descrita em 1945 num relatório associado ao matemático John von Neumann: as **instruções** ficam guardadas na mesma memória que os **dados**. Para mudar o que a máquina faz, basta carregar outras instruções. É por isso que o mesmo computador serve para escrever um texto, assistir a um vídeo e analisar logs.

Essa ideia tem uma consequência que importa para a segurança: **se instruções e dados moram no mesmo lugar, um dado malicioso pode, em certas condições, ser executado como instrução**. Boa parte das vulnerabilidades graves que você vai estudar em [Vulnerabilidades](/ameacas/vulnerabilidades/) nasce disso.

## As partes de um computador

Pense num restaurante:

| Peça | Analogia | O que faz |
|---|---|---|
| **Processador** (CPU, _Central Processing Unit_, ou "unidade central de processamento") | O cozinheiro | Executa as instruções, uma após a outra, bilhões de vezes por segundo |
| **Memória** (RAM, _Random Access Memory_, ou "memória de acesso aleatório") | A bancada da cozinha | Guarda o que está em uso agora: programas abertos e os dados com que eles trabalham. É rápida, mas **perde tudo quando o computador desliga** |
| **Armazenamento** (disco rígido, HD, ou SSD, _Solid State Drive_) | A despensa | Guarda arquivos e programas de forma **permanente**, mesmo desligado. É bem mais lento que a memória |
| **Dispositivos de entrada e saída** | O garçom e o salão | Teclado, mouse, tela, impressora, USB: a forma de o computador receber e entregar informação |
| **Placa de rede** (NIC, _Network Interface Card_) | O telefone do restaurante | Permite conversar com outros computadores, por cabo ou Wi-Fi |

O cozinheiro não cozinha direto da despensa: primeiro traz os ingredientes para a bancada. Da mesma forma, para executar um programa o computador **copia** o programa do armazenamento para a memória, e só então o processador começa a seguir as instruções.

<figure class="figura">
<a href="/figuras/computador.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/computador-vertical.svg">
<img src="/figuras/computador.svg" width="1010" height="840" loading="lazy" alt="Figura 1, as peças de um computador. O armazenamento (HD ou SSD), permanente e lento, guarda arquivos e programas mesmo desligado; na analogia, é a despensa. Uma seta 'carrega' leva o programa até a memória (RAM), temporária e rápida, que guarda o que está em uso e apaga ao desligar; é a bancada. Uma seta de duas pontas, 'executa', liga a memória ao processador (CPU), que segue as instruções bilhões de vezes por segundo; é o cozinheiro. Também ligados à memória por setas de duas pontas: entrada e saída (teclado, mouse, tela, USB), o garçom e o salão, e a placa de rede, que conversa com outros computadores e é porta de entrada de ataques; é o telefone. Um quadro resume o caminho de um programa: fica no armazenamento, é copiado para a memória e o processador executa as instruções. Desligou, a memória se apaga, por isso a perícia coleta a RAM antes.">
</picture>
</a>
</figure>

### Por que a diferença entre memória e armazenamento importa para a segurança

- **A memória é volátil.** Se você desligar um computador invadido, tudo o que estava só na memória desaparece: programas maliciosos que nunca gravaram nada no disco, conexões abertas, senhas que estavam carregadas. Por isso a resposta a incidentes coleta a memória **antes** de desligar ou reinstalar a máquina (veja [Metodologia de investigação](/investigacao/metodologia/)).
- **O armazenamento guarda histórico.** Arquivos, registros e rastros de execução sobrevivem ao desligamento e permitem reconstruir o que aconteceu dias depois. É a matéria-prima da forense ([Malware e DFIR](/investigacao/malware-e-dfir/)).
- **Senhas e chaves passam pela memória.** Para conferir sua senha, o sistema precisa tê-la, ou algo derivado dela, na memória por algum tempo. Atacantes que conseguem ler a memória de certos programas roubam credenciais sem precisar adivinhar nada. Você vai ver isso com o processo LSASS, no capítulo de [Windows](/fundamentos/windows/).

## Bits e bytes: como a informação é guardada

Um computador é feito de circuitos que estão **ligados ou desligados**, com ou sem corrente elétrica. Isso dá dois estados, que representamos por **1** e **0**. Cada um desses valores é um **bit** (de _binary digit_, "dígito binário"), a menor unidade de informação.

Um bit sozinho diz pouco: sim ou não. Juntando bits, as possibilidades crescem rápido. Com 2 bits há 4 combinações (00, 01, 10, 11); com 8 bits, 256. Um grupo de **8 bits** se chama **byte**, e é a unidade básica que você vai encontrar em toda parte: tamanho de arquivo, de pacote de rede, de memória.

| Unidade | Tamanho aproximado | Para ter uma ideia |
|---|---|---|
| 1 byte | 8 bits | Uma letra num texto simples |
| 1 KB (quilobyte) | mil bytes | Um e-mail curto |
| 1 MB (megabyte) | um milhão de bytes | Uma foto de celular comprimida |
| 1 GB (gigabyte) | um bilhão de bytes | Um filme curto |
| 1 TB (terabyte) | um trilhão de bytes | Um disco de computador comum |

:::note[KB ou KiB?]
Por tradição, a computação às vezes usa potências de 2: 1 KiB (kibibyte) = 1.024 bytes, 1 MiB = 1.048.576 bytes. As normas da IEC recomendam KB para 1.000 e KiB para 1.024, mas muitos sistemas ainda escrevem "KB" querendo dizer 1.024. Na prática isso explica por que um disco de "1 TB" aparece com cerca de 931 "GB" no sistema.
:::

Como tudo vira número, **texto, imagem, som, programa e pacote de rede são todos sequências de bytes**. O que muda é a regra usada para interpretá-los. O capítulo [Dados, codificação e hashes](/computacao/dados-e-codificacao/) mostra essas regras e como enxergar os bytes "crus" de um arquivo, uma habilidade básica de análise.

## O que é um programa

Um **programa** é uma lista de instruções que o processador sabe executar: "some estes dois números", "copie este valor para aquele lugar da memória", "se este valor for zero, pule para tal instrução". Cada instrução é muito simples. A força vem da quantidade e da velocidade.

Quase ninguém escreve essas instruções diretamente. Programadores usam **linguagens de programação** (Python, C, Go, JavaScript...), mais próximas da linguagem humana, e ferramentas que traduzem o texto escrito, o **código-fonte**, para as instruções da máquina. O resultado da tradução é um **arquivo executável**: no Windows, normalmente terminado em `.exe` ou `.dll`; no Linux, em geral sem extensão.

Algumas linguagens, como Python e PowerShell, não geram um executável antes: um programa chamado **interpretador** lê o código e executa as instruções na hora. Esses códigos interpretados se chamam **scripts**. Para a segurança, isso tem uma consequência importante: atacantes adoram scripts, porque não precisam levar um programa novo para a máquina. Basta usar o interpretador que já está instalado, como o PowerShell no Windows. Você vai reencontrar esse tema muitas vezes.

## Programa e processo

Um **programa** é o arquivo guardado no disco. Um **processo** é esse programa **em execução**, carregado na memória, com os recursos que o sistema reservou para ele.

Analogia: a receita do bolo, escrita no caderno, é o programa. Cada vez que alguém está fazendo o bolo, com forno ligado e ingredientes na bancada, é um processo. A mesma receita pode estar sendo feita por três pessoas ao mesmo tempo: são três processos do mesmo programa.

Exemplo: se você abrir o navegador três vezes, verá um único programa (`chrome.exe`, `firefox`...) e vários processos. O sistema dá a cada processo um número de identificação, o **PID** (_Process ID_, "identificador de processo"), e anota **quem o criou**. O processo que cria outro se chama **processo pai**; o criado, **processo filho**.

Essa relação de parentesco é uma das evidências mais úteis da defesa. O Word criar um processo do PowerShell, por exemplo, é estranho: editores de texto normalmente não abrem linhas de comando. Esse padrão aparece em muitos ataques por documento malicioso. O capítulo [Sistemas operacionais](/computacao/sistemas-operacionais/) aprofunda processos, e o de [Windows](/fundamentos/windows/) mostra como eles são registrados.

## O que é um arquivo

Um **arquivo** é um conjunto de bytes guardado no armazenamento com um **nome** e algumas informações sobre ele, os **metadados**: tamanho, datas de criação e modificação, dono, permissões. Os arquivos ficam organizados em **pastas** (ou diretórios), formando uma árvore.

A **extensão** do nome (`.pdf`, `.docx`, `.exe`) é só uma convenção que ajuda o sistema a escolher que programa abre o arquivo. Ela **não garante** o que o arquivo é. Um arquivo chamado `fatura.pdf.exe`, com a extensão final escondida pelo sistema, aparece como `fatura.pdf` e é, na verdade, um programa. Esse truque é antigo e ainda funciona. Por isso analistas identificam arquivos pelo **conteúdo**, e não pelo nome, como mostra [Dados, codificação e hashes](/computacao/dados-e-codificacao/).

## Ligar o computador: do botão ao sistema

Quando você aperta o botão de ligar:

1. Um pequeno programa gravado na placa-mãe, o **firmware** (hoje, quase sempre UEFI, _Unified Extensible Firmware Interface_), testa o hardware e procura de onde carregar o sistema.
2. Ele carrega o **carregador de inicialização** (_bootloader_), que por sua vez carrega o **núcleo** do sistema operacional.
3. O sistema operacional inicia os serviços em segundo plano e, por fim, a tela de login.

Cada etapa confia na anterior. Se um atacante altera uma etapa inicial, tudo o que vem depois pode ser enganado, inclusive as ferramentas de segurança. É por isso que existem proteções como a **Inicialização Segura** (_Secure Boot_), que confere a assinatura digital de cada etapa antes de executá-la. Os detalhes estão nos capítulos de [Windows](/fundamentos/windows/) e [Linux](/fundamentos/linux/).

## Um computador na Hanabi Pay

Vamos olhar o computador da Marina, `HNB-WS-042`, com estas peças em mente:

| Peça | No computador da Marina | Por que a segurança se importa |
|---|---|---|
| Armazenamento | SSD de 512 GB com Windows 11, o Office e as planilhas do financeiro | Os arquivos são o alvo de um ransomware; os registros do sistema contam a história depois |
| Memória | 16 GB de RAM com o Excel, o navegador e o Teams abertos | Contém sessões abertas e credenciais; desaparece ao desligar |
| Processos | `EXCEL.EXE`, `msedge.exe`, `Teams.exe`, todos filhos do `explorer.exe`, que é a área de trabalho | Um processo estranho, ou um pai inesperado, é um dos primeiros sinais de ataque |
| Placa de rede | Cabo ligado ao segmento das estações, com endereço `10.20.10.42` | É por onde chegam e-mails, páginas e, eventualmente, o atacante |

Se a Marina abrir um anexo malicioso, a sequência típica será: o arquivo chega pela **rede**, é gravado no **armazenamento**, é aberto e vira um **processo**, que se carrega na **memória** e talvez abra uma nova conexão de **rede** para o atacante. Cada etapa deixa rastros diferentes, em lugares diferentes. Saber onde procurar cada um é o que você vai aprender nas próximas partes.

## Exercícios

1. Explique com suas palavras a diferença entre memória (RAM) e armazenamento. Qual das duas você coletaria primeiro num computador invadido, e por quê?
2. Qual a diferença entre programa e processo? Se a Marina abrir duas planilhas em duas janelas do Excel, quantos programas e quantos processos podem existir?
3. Um arquivo chega por e-mail com o nome `relatorio.pdf`. Por que o nome não basta para saber que ele é um PDF?
4. Por que atacantes preferem usar programas que já estão instalados, como o PowerShell, em vez de levar programas próprios?

<details>
<summary>Respostas comentadas</summary>

1. A memória é rápida e temporária: guarda o que está em uso e é apagada ao desligar. O armazenamento é lento e permanente. Coleta-se a **memória primeiro**, porque ela se perde se a máquina for desligada ou reiniciada, e pode conter o malware, conexões ativas e credenciais.
2. Programa é o arquivo no disco, e processo é o programa em execução. Haverá **um programa** (o Excel). O número de processos depende de como o Excel foi feito: ele normalmente reaproveita um único processo para várias janelas, mas outros programas, como os navegadores, criam vários. A ideia central é que um mesmo programa pode gerar um ou mais processos.
3. Porque a extensão é só uma convenção no nome. O arquivo pode ser um executável renomeado, ou ter extensão dupla escondida. O tipo real se descobre pelo conteúdo, olhando os primeiros bytes.
4. Porque esses programas são legítimos, assinados pelo fabricante e usados no dia a dia. Por isso costumam ser permitidos pelas ferramentas de segurança e chamam menos atenção. Detectar seu uso malicioso exige olhar o **comportamento** (quem chamou, com que argumentos), e não só o nome do programa.

</details>

## Fontes

- von Neumann, John. _First Draft of a Report on the EDVAC_, 1945.
- IEC 80000-13:2008, _Quantities and units — Part 13: Information science and technology_ (prefixos binários KiB, MiB).
- UEFI Forum. [UEFI Specification](https://uefi.org/specifications).
- Microsoft Learn. [Secure the Windows boot process](https://learn.microsoft.com/windows/security/operating-system-security/system-security/secure-the-windows-10-boot-process).
