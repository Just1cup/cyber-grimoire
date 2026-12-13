---
title: Dados, codificação e hashes
description: "Como bytes viram números, textos, arquivos e datas: binário, hexadecimal, ASCII, UTF-8, Base64, assinaturas de arquivo, carimbos de tempo e hashes. É a base para ler um arquivo suspeito, decodificar um comando escondido e identificar um malware pela sua impressão digital."
nivel: basico
prerequisitos:
  - computacao/sistemas-operacionais
sidebar:
  order: 3
---

**Em poucas palavras:** para o computador, tudo é uma sequência de bytes. O que transforma bytes em texto, imagem, data ou programa é a **regra de interpretação**, a codificação. Quem analisa segurança precisa enxergar essas regras, porque atacantes as usam para esconder coisas: um comando escrito em Base64, um executável disfarçado de PDF, uma data num formato estranho. Este capítulo ensina a ler bytes em hexadecimal, a reconhecer as codificações mais comuns e a usar **hashes**, as "impressões digitais" de arquivos que permitem identificar um malware sem abri-lo.

## O problema: os mesmos bytes, significados diferentes

Os seis bytes abaixo estão gravados num arquivo:

```text
72 97 110 97 98 105
```

São seis números? Seis letras? Parte de uma imagem? A resposta depende da regra usada para lê-los. Pela tabela ASCII, que você vai conhecer daqui a pouco, eles formam a palavra `Hanabi`. Numa imagem, seriam a cor de dois pixels. Num programa, um pedaço de uma instrução.

Esse é o ponto central: **o byte não carrega o próprio significado**. Quem interpreta é o programa. Por isso, analistas aprendem a olhar os bytes diretamente, sem confiar no nome do arquivo, na extensão ou no que um programa diz que ele é.

## Sistemas de numeração: decimal, binário e hexadecimal

Contamos em **decimal** (base 10) porque temos dez dedos: dez símbolos, de 0 a 9, e cada posição à esquerda vale dez vezes mais.

O computador trabalha em **binário** (base 2): dois símbolos, 0 e 1, e cada posição vale o dobro da anterior.

```text
Binário    1    0    1    1    0    1    1    1
Valor    128   64   32   16    8    4    2    1
Soma     128 +  0 + 32 + 16 +  0 +  4 +  2 +  1  = 183
```

Binário é ótimo para circuitos e péssimo para pessoas: o número 183 ocupa oito dígitos. Por isso se usa o **hexadecimal** (base 16, ou "hex"), que tem dezesseis símbolos: 0 a 9 e depois A (10), B (11), C (12), D (13), E (14) e F (15).

A vantagem do hex é que **cada dígito hex corresponde exatamente a 4 bits**, então **um byte é sempre escrito com dois dígitos hex**:

| Decimal | Binário | Hex |
|---|---|---|
| 0 | 0000 0000 | `00` |
| 10 | 0000 1010 | `0A` |
| 72 | 0100 1000 | `48` |
| 183 | 1011 0111 | `B7` |
| 255 | 1111 1111 | `FF` |

Para deixar claro que um número está em hex, escreve-se `0x` na frente (`0x48`) ou um `h` no fim (`48h`). Você vai ver hex por toda parte: endereços de memória (`0x7ff6a1c0`), códigos de erro do Windows (`0xC000006A`), endereços físicos de placas de rede (`00:1A:2B:3C:4D:5E`), cores (`#FFCF5A`) e hashes.

**Exemplo de segurança:** no capítulo de [Active Directory](/fundamentos/active-directory/), um campo chamado `TicketEncryptionType` com valor `0x17` indica o uso de criptografia RC4, antiga e fraca. `0x17` em hex é 23 em decimal. Saber converter evita confusão quando uma ferramenta mostra 23 e outra mostra 0x17.

## Texto: ASCII, Unicode e UTF-8

Para guardar texto, é preciso um acordo dizendo qual número representa cada letra. Esse acordo é uma **codificação de caracteres**.

### ASCII

O **ASCII** (_American Standard Code for Information Interchange_, "código padrão americano para troca de informações"), de 1963, define 128 caracteres: letras sem acento, números, pontuação e alguns caracteres de controle, como a quebra de linha. Alguns valores:

| Caractere | Decimal | Hex |
|---|---|---|
| `A` | 65 | `41` |
| `a` | 97 | `61` |
| `0` | 48 | `30` |
| espaço | 32 | `20` |
| quebra de linha (LF) | 10 | `0A` |

Por isso `48 61 6E 61 62 69` em hex (72 97 110 97 98 105 em decimal) é `Hanabi`.

### Unicode, UTF-8 e UTF-16

O ASCII não tem `ç`, `ã`, nem letras de outros alfabetos. O **Unicode** resolveu isso dando um número, o **ponto de código**, a cada caractere de praticamente todos os sistemas de escrita: `ç` é U+00E7, e o hanja `典` da capa deste livro é U+5178.

O Unicode diz **qual número** cada caractere tem. Para gravar esse número em bytes, existem formatos diferentes:

- **UTF-8:** usa de 1 a 4 bytes por caractere e é compatível com o ASCII (as letras sem acento ocupam 1 byte, igual ao ASCII). É o padrão da web e do Linux. Em UTF-8, `ç` vira dois bytes: `C3 A7`.
- **UTF-16:** usa 2 ou 4 bytes por caractere. É o formato interno do Windows. Em UTF-16 _little-endian_ (bytes menos significativos primeiro), `ç` vira `E7 00`, e o `A` vira `41 00`.

**Por que isso importa:** um texto em UTF-16 tem um byte zero (`00`) entre as letras do alfabeto latino. Se você procurar a palavra `senha` num arquivo do Windows com uma ferramenta que só entende ASCII, pode não achar nada, porque lá está gravado `s.e.n.h.a.`. Ferramentas de análise, como o `strings` e o FLOSS, procuram os dois formatos por esse motivo. E o texto acentuado aparecendo como `Ã§` em vez de `ç` é o sintoma clássico de UTF-8 lido como se fosse outra codificação.

## Ver os bytes de verdade: o hexdump

**Problema:** você quer ver o conteúdo real de um arquivo, byte a byte, sem que nenhum programa o interprete.

**Ferramentas:** no Linux, `hexdump -C` (ou `xxd`, quando instalado); no PowerShell, `Format-Hex`.

```bash
hexdump -C nome.txt
```

| Parte | Significado |
|---|---|
| `hexdump` | Programa que mostra bytes em hexadecimal |
| `-C` | Formato "canônico": endereço, bytes em hex e, à direita, os caracteres ASCII imprimíveis |
| `nome.txt` | O arquivo a examinar |

Para um arquivo contendo só a palavra `Hanabi`, a saída é:

```text
00000000  48 61 6e 61 62 69                                 |Hanabi|
00000006
```

- `00000000`: o **deslocamento** (_offset_), em hex, do primeiro byte da linha a partir do início do arquivo.
- `48 61 6e 61 62 69`: os bytes, em hex.
- `|Hanabi|`: os mesmos bytes lidos como ASCII. Bytes que não são caracteres imprimíveis aparecem como `.`.
- `00000006`: o tamanho total, 6 bytes.

O equivalente no PowerShell é `Format-Hex -Path .\nome.txt`.

## Assinaturas de arquivo: o tipo está no conteúdo

A maioria dos formatos de arquivo começa com alguns bytes fixos que os identificam, a **assinatura** ou **número mágico** (_magic number_). Os programas usam esses bytes, e não a extensão, para saber o que estão abrindo.

| Formato | Primeiros bytes (hex) | Como aparecem em ASCII |
|---|---|---|
| Executável do Windows (PE: `.exe`, `.dll`) | `4D 5A` | `MZ` |
| Executável do Linux (ELF) | `7F 45 4C 46` | `.ELF` |
| PDF | `25 50 44 46` | `%PDF` |
| ZIP (e também `.docx`, `.xlsx`, `.jar`, `.apk`) | `50 4B 03 04` | `PK..` |
| PNG | `89 50 4E 47` | `.PNG` |
| Documento antigo do Office (`.doc`, `.xls`) | `D0 CF 11 E0` | |

O `MZ` homenageia Mark Zbikowski, um dos criadores do formato do MS-DOS. Repare também que `.docx` e `.xlsx` são, por dentro, arquivos ZIP com vários arquivos XML.

**Problema:** um anexo chamado `fatura.pdf` chegou à Marina. Ele é mesmo um PDF?

**Ferramenta:** o comando `file`, no Linux, lê os primeiros bytes e compara com um banco de assinaturas.

```bash
file fatura.pdf
```

Saídas possíveis:

```text
fatura.pdf: PDF document, version 1.7
fatura.pdf: PE32+ executable (GUI) x86-64, for MS Windows
```

**Interpretação:** a primeira é um PDF de verdade, o que não quer dizer que seja inofensivo, porque PDFs também podem conter conteúdo malicioso. A segunda mostra um **executável do Windows com nome de PDF**, um disfarce que por si só justifica bloquear o arquivo e investigar quem o enviou.

**Limitações:** o `file` olha só o começo do arquivo. Um arquivo pode ter uma assinatura válida e conteúdo malicioso, ou ter dados extras escondidos depois do fim legítimo. A assinatura responde "que tipo de arquivo é isso?", não "isso é seguro?".

## Base64: texto que carrega bytes

Muitos sistemas foram feitos para transportar **texto**: e-mail, cabeçalhos da web, campos de formulários. Para enviar bytes quaisquer por esses canais, como uma imagem anexada a um e-mail, eles precisam ser convertidos em caracteres "seguros".

O **Base64** faz isso: pega os bytes de 3 em 3 (24 bits), divide em 4 grupos de 6 bits e troca cada grupo por um de 64 caracteres (`A–Z`, `a–z`, `0–9`, `+` e `/`). Quando os bytes não fecham um múltiplo de 3, o resultado é completado com `=`. O resultado fica cerca de 33% maior que o original. A definição está na [RFC 4648](https://www.rfc-editor.org/rfc/rfc4648).

```text
Hanabi   →   SGFuYWJp
```

:::caution[Base64 não é criptografia]
Base64 é uma **codificação**: qualquer pessoa reverte, sem chave nenhuma. Ele não protege nada. Mesmo assim, atacantes o usam porque esconde o conteúdo de quem olha rápido e de regras de detecção que procuram palavras específicas.
:::

### Exemplo de segurança: o PowerShell codificado

O PowerShell aceita um comando em Base64 pela opção `-EncodedCommand` (abreviada como `-enc` ou `-e`). Administradores usam isso para passar comandos com aspas e caracteres especiais sem problemas, e atacantes usam para esconder o que estão executando. Um detalhe: o texto precisa estar em **UTF-16LE** antes de virar Base64.

Imagine que o EDR registrou este processo na estação da Marina:

```text
powershell.exe -NoProfile -enc RwBlAHQALQBEAGEAdABlAA==
```

**Problema:** descobrir o que esse comando executa.

```bash
echo 'RwBlAHQALQBEAGEAdABlAA==' | base64 -d | iconv -f UTF-16LE -t UTF-8
```

| Parte | Significado |
|---|---|
| `echo '...'` | Escreve o texto em Base64 na saída |
| `\| base64 -d` | Passa o texto ao programa `base64`, que com `-d` (_decode_) converte de volta para bytes |
| `\| iconv -f UTF-16LE -t UTF-8` | Converte os bytes de UTF-16LE (formato usado pelo PowerShell) para UTF-8, para exibir no terminal |

Saída:

```text
Get-Date
```

Neste exemplo o comando é inofensivo: só mostra a data. Num ataque real, o texto decodificado costuma ser um comando que baixa e executa algo da internet. Sem o `iconv`, a saída apareceria como `G e t - D a t e` com caracteres invisíveis entre as letras, os bytes `00` do UTF-16.

A pista para reconhecer Base64 de UTF-16 a olho nu: textos em inglês codificados assim costumam ter muitos `A` alternados, como em `RwBlAHQA`, por causa dos bytes zero.

**Ferramenta visual:** o [CyberChef](https://gchq.github.io/CyberChef/), do GCHQ britânico, faz essas conversões no navegador, com receitas como "From Base64" seguida de "Decode text (UTF-16LE)". Cuidado com dados sensíveis em ferramentas on-line. O CyberChef roda no seu navegador, mas pode ser baixado e usado sem internet.

### Outras codificações que você vai encontrar

| Codificação | Aparência | Onde aparece |
|---|---|---|
| **URL encoding** (codificação percentual) | `%20` para espaço, `%2F` para `/` | Endereços web e logs de servidores web. `..%2F..%2Fetc%2Fpasswd` é `../../etc/passwd`, uma tentativa de ler arquivos fora da pasta permitida |
| **Hex em texto** | `0x48616e616269` ou `\x48\x61` | Scripts ofuscados, cargas de exploração |
| **HTML entities** | `&lt;script&gt;` | Páginas web e e-mails; `&lt;` é `<` |

## Datas e horários: o tempo também é codificado

Uma investigação é uma linha do tempo, e as datas aparecem em formatos muito diferentes:

| Formato | Exemplo | Onde aparece |
|---|---|---|
| **ISO 8601** com fuso | `2026-12-13T10:32:45Z` | Logs modernos, JSON, o SIEM. O `Z` significa UTC |
| **Syslog tradicional** | `Dec 13 10:32:45` | Logs de Linux e equipamentos de rede. **Sem ano e sem fuso!** |
| **Unix epoch** | `1797157965` | Segundos desde 1º de janeiro de 1970, 00:00 UTC. Comum em Linux, bancos de dados e APIs |
| **FILETIME do Windows** | `134416315650000000` | Intervalos de 100 nanossegundos desde 1º de janeiro de 1601, UTC. Comum em artefatos forenses do Windows |

Os quatro exemplos da tabela representam **o mesmo instante**: 13 de dezembro de 2026, às 10h32min45s em UTC (7h32min45s no horário de Brasília). Para converter um epoch no Linux:

```bash
date -u -d @1797157965
```

`date` mostra datas; `-u` usa UTC; `-d @número` interpreta o número como epoch. Saída: `dom 13 dez 2026 10:32:45 UTC` (o formato acompanha o idioma do sistema).

**UTC** (Tempo Universal Coordenado) é a referência mundial de horário, sem horário de verão. Investigações usam UTC porque reúnem registros de máquinas em fusos diferentes.

:::caution[A armadilha do fuso horário]
`Dec 13 10:32:45` está em UTC ou no horário de Brasília? O formato syslog não diz. Se um registro estiver em UTC e outro em horário local, eventos ligados entre si vão parecer separados por três horas, e a ordem dos acontecimentos pode se inverter. Antes de comparar registros, descubra o fuso de cada fonte. Esse cuidado volta em [Logs, eventos e telemetria](/logs/logs-e-telemetria/).
:::

## Dados estruturados: JSON, CSV e XML

Logs e ferramentas trocam dados em formatos que organizam a informação em **campos** com nome e valor:

```json
{
  "timestamp": "2026-12-13T10:32:45Z",
  "host": "HNB-WS-042",
  "user": "marina.costa",
  "process": "powershell.exe",
  "parent": "WINWORD.EXE"
}
```

- **JSON** (_JavaScript Object Notation_): pares `"campo": valor` entre chaves. É o formato mais comum em SIEMs e APIs modernas.
- **CSV** (_Comma-Separated Values_): uma linha por registro, com valores separados por vírgula. Planilhas e exportações.
- **XML** (_eXtensible Markup Language_): campos entre marcações, como `<User>marina.costa</User>`. O formato dos logs de eventos do Windows.

O capítulo [Logs, eventos e telemetria](/logs/logs-e-telemetria/) mostra por que logs estruturados assim são muito mais fáceis de analisar do que uma linha de texto livre.

## Hashes: a impressão digital dos dados

### O problema

Como saber se dois arquivos são idênticos sem comparar byte a byte? Como confirmar que um arquivo baixado não foi alterado no caminho? Como avisar outras empresas sobre um malware sem enviar o próprio malware?

### O que é

Uma **função de hash** recebe dados de qualquer tamanho e devolve um valor de **tamanho fixo**, o **hash** (ou resumo, _digest_). Uma boa função de hash criptográfica tem estas propriedades:

1. **Determinística:** os mesmos bytes sempre geram o mesmo hash.
2. **Tamanho fixo:** um arquivo de 3 bytes e um de 3 GB geram hashes do mesmo tamanho.
3. **Efeito avalanche:** mudar um único bit muda o hash inteiro, de forma imprevisível.
4. **Unidirecional:** a partir do hash, não dá para reconstruir os dados.
5. **Resistente a colisões:** é inviável encontrar dois conteúdos diferentes com o mesmo hash.

**Analogia:** a impressão digital identifica uma pessoa com alta confiança, mas não permite reconstruir a pessoa a partir dela.

### Exemplo simples

```bash
printf 'relatorio' | sha256sum
printf 'relatorio.' | sha256sum
```

`printf` escreve o texto exatamente como está, sem quebra de linha no fim, e `sha256sum` calcula o hash SHA-256 do que recebe. Saídas:

```text
8a311c3c66b3206f003fcf7b1d572fc7dd5747dec135c6fbe79e2b4af4d4e59b  -
e5591352e01bde25d0bc57b404ba5895cc5ffae61d3f28b49761dc487b58f988  -
```

Um único ponto a mais mudou o hash por completo: é o efeito avalanche. O `-` no fim indica que os dados vieram da entrada padrão, e não de um arquivo. O SHA-256 tem sempre 256 bits, ou 64 dígitos hex.

:::note[Atenção à quebra de linha]
`echo relatorio | sha256sum` daria outro resultado, porque o `echo` acrescenta uma quebra de linha (`0A`) ao fim. Para o hash, essa quebra é mais um byte. Diferenças invisíveis como essa explicam muitos "o hash não bateu".
:::

### Algoritmos que você vai encontrar

| Algoritmo | Tamanho | Situação |
|---|---|---|
| **MD5** | 128 bits (32 hex) | **Quebrado** para colisões desde 2004. Ainda aparece em bases de malware antigas, mas não serve para garantir integridade contra adversários |
| **SHA-1** | 160 bits (40 hex) | **Quebrado** para colisões (ataque SHAttered, 2017). Em desuso |
| **SHA-256** | 256 bits (64 hex) | Padrão atual para identificar arquivos e verificar integridade |
| **SHA-512**, **SHA-3** | 512 bits ou variável | Alternativas fortes, menos comuns em threat intel |

O NIST mantém os algoritmos SHA-2 e SHA-3 aprovados nas normas FIPS 180-4 e FIPS 202.

### Na prática: calcular o hash de um arquivo

**Problema:** identificar o anexo `fatura.pdf` para pesquisar em bases de threat intel e registrar como evidência.

No Linux:

```bash
sha256sum fatura.pdf
```

No PowerShell:

```powershell
Get-FileHash -Algorithm SHA256 .\fatura.pdf
```

`Get-FileHash` calcula o hash; `-Algorithm SHA256` escolhe o algoritmo (o padrão já é SHA256, mas escrever deixa o comando explícito). Saída típica:

```text
Algorithm       Hash                                                                   Path
---------       ----                                                                   ----
SHA256          9F2B...C41A                                                            C:\Analise\fatura.pdf
```

*(Hash encurtado no exemplo.)*

### Para que a segurança usa hashes

- **Identificar malware:** pesquisar o hash no VirusTotal ou no MalwareBazaar diz se aquele arquivo exato já é conhecido, sem enviar o arquivo. Veja [Threat intel e hunting](/ameacas/threat-intel-e-hunting/).
- **Compartilhar indicadores:** relatórios de ameaça listam hashes de arquivos maliciosos para que outros os procurem nos seus ambientes.
- **Garantir integridade de evidências:** o hash calculado na coleta prova depois que a evidência não mudou. É a base da cadeia de custódia ([Metodologia de investigação](/investigacao/metodologia/)).
- **Guardar senhas:** sistemas guardam um hash da senha, e não a senha. Isso exige funções especiais, lentas de propósito, como mostra [Criptografia aplicada](/fundamentos/criptografia/).

### Limitações

- **O hash identifica um arquivo exato.** Mudar um byte gera outro hash, e atacantes fazem isso de propósito para cada vítima. Na [Pirâmide da Dor](/ameacas/threat-intel-e-hunting/#pirâmide-da-dor), o hash é o indicador mais fácil de contornar.
- **Hash desconhecido não significa arquivo seguro.** Pode ser só um malware novo.
- **Hashes "aproximados"** (_fuzzy hashing_, como ssdeep e TLSH) existem justamente para achar arquivos **parecidos**. São assunto avançado, usado na análise de malware.

## Codificação, hash e criptografia: não confunda

| | Codificação (Base64, UTF-8) | Hash (SHA-256) | Criptografia (AES) |
|---|---|---|---|
| Objetivo | Representar dados num formato | Identificar ou verificar dados | Esconder dados de quem não tem a chave |
| Reversível? | Sim, por qualquer pessoa | Não | Sim, com a chave certa |
| Usa chave? | Não | Não | Sim |
| Exemplo de uso | Anexo de e-mail | Verificar um download | HTTPS, disco protegido |

Confundir os três é um erro comum, inclusive em relatórios profissionais. "A senha estava criptografada em Base64" significa, na prática, que a senha estava visível para qualquer um.

## Exercícios

1. Converta para decimal: `0x0A`, `0xFF` e `0x17`.
2. Os primeiros bytes de um arquivo chamado `foto.jpg` são `4D 5A 90 00`. O que ele provavelmente é?
3. Decodifique `SGFuYWJp` (dica: é Base64 de um texto ASCII).
4. Um log de firewall mostra `Dec 13 10:32:45`, e o SIEM mostra o mesmo evento como `2026-12-13T13:32:45Z`. O que explica a diferença de três horas?
5. Por que dois analistas podem calcular o hash do "mesmo arquivo" e obter valores diferentes?

<details>
<summary>Respostas comentadas</summary>

1. `0x0A` = 10, `0xFF` = 255 e `0x17` = 1 × 16 + 7 = 23.
2. `4D 5A` é `MZ`, a assinatura de um **executável do Windows**. É um programa com nome de foto e merece análise antes de qualquer coisa.
3. `Hanabi`. No Linux: `echo SGFuYWJp | base64 -d`.
4. O firewall provavelmente registra no horário local de Brasília (UTC−3), sem indicar o fuso, e o SIEM converte para UTC. São o mesmo instante. Confirmar o fuso de cada fonte é o primeiro passo antes de montar uma linha do tempo.
5. Porque os arquivos podem não ser exatamente iguais: um foi baixado de novo e mudou, um tem uma quebra de linha diferente (Windows usa `0D 0A`, Linux `0A`), ou um dos dois calculou outro algoritmo (MD5 em vez de SHA-256). Para o hash, qualquer byte diferente gera um resultado totalmente diferente.

</details>

## Fontes

- IETF. [RFC 4648: The Base16, Base32, and Base64 Data Encodings](https://www.rfc-editor.org/rfc/rfc4648).
- IETF. [RFC 3629: UTF-8](https://www.rfc-editor.org/rfc/rfc3629) e [RFC 3986: URI Generic Syntax](https://www.rfc-editor.org/rfc/rfc3986) (codificação percentual).
- The Unicode Consortium. [The Unicode Standard](https://www.unicode.org/standard/standard.html).
- IETF. [RFC 3339: Date and Time on the Internet](https://www.rfc-editor.org/rfc/rfc3339) (perfil da ISO 8601).
- NIST. [FIPS 180-4: Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) e [FIPS 202: SHA-3](https://csrc.nist.gov/pubs/fips/202/final).
- Stevens, M. et al. [The first collision for full SHA-1](https://shattered.io/), 2017.
- Microsoft Learn. [about_PowerShell_exe (-EncodedCommand)](https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_powershell_exe) e [Get-FileHash](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/get-filehash).
- Microsoft Learn. [FILETIME structure](https://learn.microsoft.com/windows/win32/api/minwinbase/ns-minwinbase-filetime).
- Linux man-pages. [file(1)](https://man7.org/linux/man-pages/man1/file.1.html), [hexdump(1)](https://man7.org/linux/man-pages/man1/hexdump.1.html), [date(1)](https://man7.org/linux/man-pages/man1/date.1.html).
