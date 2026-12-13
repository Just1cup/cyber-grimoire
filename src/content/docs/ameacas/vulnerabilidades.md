---
title: Vulnerabilidades e classes de falhas
description: "O que é uma vulnerabilidade, como ela nasce, é descoberta, divulgada e corrigida; as classes de falhas mais comuns explicadas com exemplos (injeção, XSS, path traversal, corrupção de memória, controle de acesso); como uma falha é identificada (CVE), classificada (CWE) e priorizada (CVSS, EPSS e KEV); e como transformar um aviso de falha numa detecção, sem confundir tentativa com comprometimento."
nivel: intermediario
prerequisitos:
  - ameacas/como-ataques-acontecem
sidebar:
  order: 2
---

**Em poucas palavras:** uma **vulnerabilidade** é uma fraqueza num sistema que alguém pode aproveitar para fazer o que não deveria: ler dados alheios, executar comandos, derrubar um serviço. Todo software tem falhas, e milhares de vulnerabilidades novas são divulgadas por ano. Ninguém consegue corrigir tudo ao mesmo tempo, então o trabalho real é **entender** cada falha, **priorizar** as que importam para o seu ambiente e **detectar** quando alguém tenta explorá-las. Este capítulo começa pelos conceitos e pelas classes de falhas, com exemplos, e termina na prática do dia a dia: a ficha de análise de uma CVE e a diferença entre ver uma tentativa e confirmar um comprometimento.

## Conceitos antes das siglas

| Termo | O que é | Analogia |
|---|---|---|
| **Defeito** (_bug_) | Um erro no software: ele não faz o que deveria | A janela não fecha direito |
| **Vulnerabilidade** | Um defeito, ou uma configuração, que pode ser **aproveitado** para violar a segurança | A janela não fecha direito e dá para a rua |
| **Exploit** | O código ou a técnica que aproveita a vulnerabilidade | A forma de abrir a janela por fora |
| **PoC** (_proof of concept_, "prova de conceito") | Um exploit simples que demonstra que a falha é real, muitas vezes publicado por pesquisadores | Um vídeo mostrando que a janela abre |
| **Dia zero** (_zero-day_) | Vulnerabilidade explorada **antes** de existir correção, ou antes de o fabricante saber dela | Ladrões já usam a janela, e o fabricante não sabe |
| **Correção** (_patch_) | A atualização que elimina a falha | Trocar a fechadura da janela |
| **Mitigação** | Uma medida que reduz o risco sem eliminar a falha | Pôr uma grade enquanto a fechadura nova não chega |
| **Risco** | A combinação da chance de algo ruim acontecer com o tamanho do dano | Janela aberta no térreo de um banco é diferente de janela aberta no 20º andar de um depósito vazio |

Nem toda vulnerabilidade é um defeito de código. **Configurações erradas** também são vulnerabilidades: uma senha padrão nunca trocada, um repositório de arquivos na nuvem aberto para qualquer pessoa (o caso **HP-03** da [Hanabi Pay](/comece-aqui/hanabi-pay/)), um serviço exposto à internet sem necessidade.

### A sigla que mais assusta: RCE

**RCE** (_Remote Code Execution_, "execução remota de código") é a vulnerabilidade que permite a um atacante, pela rede, **executar os próprios comandos** no sistema vulnerável. É a categoria mais grave, porque dá ao atacante o controle do sistema, com os privilégios do programa vulnerável. Quando uma falha de RCE atinge um sistema exposto à internet e não exige autenticação, a exploração em massa costuma começar em horas ou poucos dias.

## A vida de uma vulnerabilidade

<figure class="figura">
<a href="/figuras/vida-vulnerabilidade.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/vida-vulnerabilidade-vertical.svg">
<img src="/figuras/vida-vulnerabilidade.svg" width="1010" height="881" loading="lazy" alt="Figura 1, a vida de uma vulnerabilidade, em cinco etapas. 1, introdução no código: alguém escreve um código com um erro, às vezes anos antes de ele ser notado. 2, descoberta, por um pesquisador, pelo fabricante ou por um atacante; se for o atacante e ele usar a falha em segredo, é um dia zero. 3, divulgação coordenada, com CVE: o fabricante prepara a correção antes do aviso público. 4, correção disponível: sai a atualização, com um aviso de segurança. 5, exploração em massa em quem não corrigiu: atacantes estudam a correção e criam exploits. Nota: n-day é a falha conhecida e corrigida, mas ainda explorada em quem não atualizou.">
</picture>
</a>
</figure>

1. **Introdução:** alguém escreve um código com um erro, às vezes anos antes de ele ser notado.
2. **Descoberta:** por um pesquisador, pelo próprio fabricante ou por um atacante. Se for o atacante e ele usar a falha em segredo, é um dia zero.
3. **Divulgação coordenada:** o pesquisador avisa o fabricante, que prepara a correção; a divulgação pública acontece junto com a correção, ou depois de um prazo combinado (normas como a ISO/IEC 29147 descrevem o processo).
4. **Correção:** o fabricante publica a atualização e um aviso de segurança.
5. **Exploração:** com o aviso público, atacantes estudam a correção para entender a falha e criam exploits. A janela entre a correção e a exploração em massa vem diminuindo. Falhas conhecidas e corrigidas, mas ainda exploradas em quem não atualizou, são chamadas de **n-day**.

A maioria das invasões por vulnerabilidade **não** usa dias zero: usa falhas conhecidas, com correção disponível, em sistemas que não foram atualizados.

## As classes de falhas mais comuns

Entender a **classe** de uma falha ajuda a prever onde a próxima vai aparecer e quais logs vão mostrá-la. As principais, com exemplos simples:

### Injeção

O programa mistura **dados** fornecidos pelo usuário com **comandos** que ele mesmo executa, sem separar um do outro. O dado "escapa" e vira parte do comando: é a confusão entre dados e instruções que você viu em [Como um computador funciona](/computacao/como-funciona-um-computador/).

**Injeção de SQL** (CWE-89). Uma aplicação monta a consulta ao banco de dados juntando textos:

```sql
SELECT * FROM clientes WHERE email = '<o que o usuário digitou>';
```

Se o usuário digitar `' OR '1'='1`, a consulta vira:

```sql
SELECT * FROM clientes WHERE email = '' OR '1'='1';
```

Como `'1'='1'` é sempre verdadeiro, a consulta devolve **todos** os clientes. A correção é separar dados de comandos com **consultas parametrizadas**, em que o banco recebe o comando e os dados por canais diferentes.

**Injeção de comando de sistema** (CWE-78) é a mesma ideia com comandos do sistema operacional: uma página que roda `ping <endereço digitado>` e recebe `8.8.8.8; cat /etc/passwd`.

### XSS: script injetado na página

No **XSS** (_Cross-Site Scripting_, CWE-79), a aplicação devolve ao navegador um conteúdo enviado por alguém sem tratá-lo, e esse conteúdo inclui um script. O script roda no navegador **de outra pessoa**, com a sessão dela, e pode, por exemplo, roubar o cookie de sessão ou agir em nome da vítima.

### Path traversal: sair da pasta permitida

No **path traversal** (CWE-22), a aplicação monta um caminho de arquivo com um dado do usuário. Com `../` (subir uma pasta), o atacante sai da pasta permitida:

```text
GET /download?arquivo=../../../../etc/passwd
```

Em logs de servidores web, essa tentativa costuma aparecer **codificada** (`..%2F..%2F`), como você viu em [Dados, codificação e hashes](/computacao/dados-e-codificacao/).

### Corrupção de memória

Em linguagens como C e C++, o programador controla a memória diretamente. Se o programa copia 300 bytes para um espaço reservado para 100, os 200 extras sobrescrevem a memória vizinha: é o **estouro de buffer** (_buffer overflow_, parte de CWE-787, escrita fora dos limites). Com cuidado, o atacante faz essa sobra conter instruções suas e desvia o programa para executá-las. Proteções como ASLR e DEP ([Windows](/fundamentos/windows/)) dificultam essa exploração, e linguagens com gerenciamento seguro de memória (Rust, Go, Java, C#) evitam a classe inteira.

### Controle de acesso quebrado

A aplicação verifica **quem** é o usuário, mas não **o que** ele pode acessar. Exemplo clássico, o **IDOR** (_Insecure Direct Object Reference_), chamado **BOLA** (_Broken Object Level Authorization_) no contexto de APIs:

```text
GET /api/faturas/10452    ← fatura da própria cliente
GET /api/faturas/10453    ← fatura de outra pessoa, devolvida sem verificação
```

Trocar um número no endereço basta para ler dados alheios. Não há "exploit" sofisticado, e por isso essa é uma das falhas mais comuns em APIs.

### Outras classes que você vai encontrar

| Classe | Ideia | CWE |
|---|---|---|
| **SSRF** (_Server-Side Request Forgery_) | Fazer o servidor buscar um endereço escolhido pelo atacante, inclusive endereços internos que o atacante não alcança diretamente | CWE-918 |
| **Desserialização insegura** | A aplicação reconstrói objetos a partir de dados enviados pelo usuário, e esses dados acabam disparando a execução de código | CWE-502 |
| **Autenticação quebrada** | Senhas padrão, recuperação de senha falha, sessões que não expiram | CWE-287, CWE-798 |
| **Configuração insegura** | Serviços expostos, permissões abertas, recursos de depuração ativos em produção | CWE-16 (categoria) |

## Classes de falhas: as listas de referência

- **CWE Top 25:** lista anual das fraquezas de software mais perigosas, publicada pelo MITRE com a CISA. Aparecem com frequência CWE-79 (XSS), CWE-787 (escrita fora dos limites de memória), CWE-89 (SQL Injection), CWE-22 (path traversal), CWE-78 (injeção de comando de SO) e CWE-502 (desserialização insegura).
- **OWASP Top 10:** riscos em aplicações web. Na edição 2025, A01 é *Broken Access Control* (que inclui CWE-22 e CWE-200), A03 é *Software Supply Chain Failures* e A05 é *Injection* (CWE-79, CWE-89 e outras). Na edição 2021, Injection era A03; confira sempre a edição que você está citando.
- **OWASP API Security Top 10:** riscos específicos de APIs, como BOLA (autorização por objeto quebrada).

## Identificar, classificar e pontuar: o ecossistema

Com milhares de falhas por ano, é preciso uma forma padronizada de **nomear** cada uma, **classificá-la** e **medir** sua gravidade. É para isso que existem as siglas abaixo:

| Sigla | O que é | Quem mantém |
|---|---|---|
| **CVE** | Identificador único de uma vulnerabilidade específica (CVE-AAAA-NNNNN) | Programa CVE (MITRE, com CNAs) |
| **NVD** | Base que enriquece as CVEs com CVSS, CWE e CPE | NIST |
| **CWE** | Catálogo de **classes** de fraqueza (ex.: CWE-89, SQL Injection) | MITRE |
| **CPE** | Nomenclatura padronizada de produtos e versões afetados | NIST |
| **CAPEC** | Catálogo de padrões de ataque | MITRE |
| **CVSS** | Pontuação de **severidade** de 0 a 10 (versão atual: 4.0) | FIRST |
| **EPSS** | Probabilidade (0 a 1) de atividade de exploração nos próximos 30 dias | FIRST |
| **KEV** | Catálogo de vulnerabilidades com exploração confirmada | CISA |

Os **CNAs** (_CVE Numbering Authorities_) são organizações autorizadas a atribuir números CVE: grandes fabricantes, como Microsoft e Google, e coordenadores, como o CERT/CC. A diferença entre CVE e CWE confunde muita gente: **CVE é uma falha específica** num produto específico ("a falha X da versão 2.14 do Log4j"); **CWE é a classe** à qual ela pertence ("desserialização insegura", "injeção").

### Lendo um vetor CVSS

O CVSS descreve a falha com métricas resumidas num **vetor**, que gera a nota. Um exemplo com a versão 4.0:

```text
CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N   →   9.3 (Crítica)
```

| Métrica | Valor | Significado |
|---|---|---|
| `AV:N` | _Attack Vector: Network_ | Explorável pela rede, inclusive pela internet |
| `AC:L` | _Attack Complexity: Low_ | Sem condições difíceis de reproduzir |
| `AT:N` | _Attack Requirements: None_ | Não depende de condições especiais do alvo |
| `PR:N` | _Privileges Required: None_ | Não exige login |
| `UI:N` | _User Interaction: None_ | Não exige que alguém clique em nada |
| `VC:H/VI:H/VA:H` | Impacto alto em confidencialidade, integridade e disponibilidade **do sistema vulnerável** | Controle total do sistema |
| `SC:N/SI:N/SA:N` | Sem impacto direto em **outros** sistemas | |

Lido em português: "qualquer pessoa na internet, sem login e sem ajuda da vítima, consegue controle total do sistema". As faixas da nota são: nenhuma (0), baixa (0,1 a 3,9), média (4,0 a 6,9), alta (7,0 a 8,9) e crítica (9,0 a 10).

### CVSS mede severidade, não risco

A nota CVSS descreve a falha **em geral**, e não no **seu** ambiente. Uma falha crítica num produto que você não usa tem risco zero para você; uma falha média num servidor exposto, com exploração ativa, pode ser urgente. Daí as outras duas peças:

- O **EPSS** estima a probabilidade de a falha ser explorada nos próximos 30 dias, com base em dados reais de atividade. A maioria das CVEs tem EPSS baixíssimo; uma pequena parte concentra a exploração.
- O **KEV** é a lista mantida pela CISA de falhas com **exploração confirmada**. Para órgãos federais dos EUA, corrigir as falhas do KEV no prazo é obrigatório (diretiva BOD 22-01). Para todo mundo, é a melhor lista de "corrija isto primeiro".

:::tip[Priorizando correções]
CVSS mede severidade, não risco. Uma priorização sensata combina: **está no KEV?** (explorada de verdade) → **EPSS alto?** (provável de ser explorada) → **CVSS** (impacto técnico) → **contexto do ativo** (exposto à internet? guarda dados críticos? tem controle compensatório?). O framework SSVC, da CISA, formaliza esse tipo de decisão.
:::

### Exemplo: priorizar na Hanabi Pay

Numa segunda-feira, três avisos chegam ao time. *(Cenário fictício.)*

| Falha | CVSS | EPSS | KEV | Onde está na Hanabi Pay | Prioridade |
|---|---|---|---|---|---|
| A: RCE sem autenticação no gateway de VPN | 9.3 | 0,94 | Sim | Exposto à internet; acesso remoto de todos | **1ª: hoje** |
| B: Escalação de privilégio local no Windows | 7.8 | 0,05 | Não | Em todas as estações | 2ª: no ciclo normal de atualizações, acelerado |
| C: RCE crítica num servidor de banco de dados | 9.8 | 0,02 | Não | Só no ambiente de testes, sem acesso externo | 3ª: corrigir, com menor urgência |

A falha **C** tem a maior nota e fica em terceiro, porque o contexto reduz o risco. A **A** é emergência: explorada de verdade, num equipamento exposto, que é porta de entrada. Dispositivos de borda (VPNs, firewalls, gateways de e-mail e de acesso remoto) concentram boa parte das explorações em massa dos últimos anos.

## Do aviso à detecção: a ficha de análise de uma CVE

Corrigir leva tempo: testar, agendar a janela, aplicar. Enquanto isso, a pergunta é "**alguém já está explorando isso aqui?**". Use este modelo sempre que uma CVE relevante para o seu ambiente for divulgada:

| Campo | Pergunta |
|---|---|
| **Impacto** | Que produtos e versões são afetados? Qual o efeito em confidencialidade, integridade e disponibilidade? |
| **Pré-requisitos** | Exige autenticação? Interação do usuário? Acesso de rede ou local? Configuração específica? |
| **Exploração** | Está no KEV? Há PoC pública? Exploração em massa ou direcionada? |
| **Exposição** | Temos esse ativo? Ele está exposto à internet? (inventário, scanner, CPE) |
| **Artefatos** | Que rastros a exploração deixa? (requisições HTTP, processos filhos, arquivos, conexões de saída) |
| **Detecção** | Há regra Suricata, Sigma ou YARA? Que consulta no SIEM encontra tentativas e sucesso? |
| **Falsos positivos** | Scanners de vulnerabilidade e pesquisadores geram as mesmas strings sem sucesso real |
| **Mitigação** | Patch, workaround do fornecedor, regra de WAF, segmentação, desativação do recurso |
| **Investigação** | Se houve exploração bem-sucedida: o que veio depois? Persistência, credenciais, movimentação lateral |

Um **WAF** (_Web Application Firewall_, "firewall de aplicação web") é um filtro de camada 7 que inspeciona pedidos HTTP e bloqueia padrões de ataque conhecidos. É uma mitigação útil enquanto a correção não chega, mas não substitui a correção: atacantes variam o formato do pedido para escapar das regras.

### Tentativa ou sucesso? Lendo o log do servidor web

O site público da Hanabi Pay, no `WEB01`, registrou estas linhas no formato _combined_ *(fictícias)*:

```text
192.0.2.31 - - [13/Dec/2026:02:10:04 +0000] "GET /download?arquivo=..%2F..%2F..%2F..%2Fetc%2Fpasswd HTTP/1.1" 400 182 "-" "Mozilla/5.0 zgrab/0.x"
192.0.2.31 - - [13/Dec/2026:02:10:05 +0000] "GET /download?arquivo=....//....//etc/passwd HTTP/1.1" 404 196 "-" "Mozilla/5.0 zgrab/0.x"
203.0.113.66 - - [13/Dec/2026:04:41:52 +0000] "GET /download?arquivo=..%2F..%2Fconfig%2Fdb.ini HTTP/1.1" 200 734 "-" "curl/8.5.0"
```

| Campo | Linha 1 | Linha 3 |
|---|---|---|
| Origem | `192.0.2.31` | `203.0.113.66` |
| Pedido | Tenta ler `/etc/passwd` subindo pastas | Tenta ler `config/db.ini` |
| Código de status | `400` (pedido recusado) | **`200` (sucesso)** |
| Tamanho da resposta | 182 bytes (uma página de erro) | **734 bytes** |
| User-Agent | `zgrab`, um varredor conhecido | `curl`, uma ferramenta de linha de comando |

**Interpretação:** as duas primeiras linhas são **tentativas** recusadas, típicas de varredura automática que testa a mesma coisa em milhares de sites. A terceira é diferente: o servidor respondeu **200** com um conteúdo de tamanho plausível para um arquivo de configuração de banco de dados. É um forte indicador de que a leitura **funcionou**, e de que alguém pode ter obtido a senha do banco.

**Próximos passos:** confirmar no próprio servidor se o arquivo existe e o que contém; verificar se a senha do banco foi usada de algum lugar inesperado; procurar outros pedidos do mesmo IP; corrigir a falha e trocar as credenciais expostas.

:::caution[Tentativa não é comprometimento]
Ver o payload de uma exploração nos logs prova que alguém **tentou**. Para concluir que houve sucesso, procure as consequências: processo filho inesperado no servidor, conexão de saída para o endereço do payload, arquivo novo (webshell), conta criada.
:::

Uma **webshell** é um pequeno script que o atacante grava no servidor web e acessa pelo navegador para executar comandos. É um dos sinais mais comuns de exploração bem-sucedida de aplicações web: o servidor web (`w3wp.exe` no IIS, `www-data` ou `nginx` no Linux) passa a criar processos como `cmd.exe`, `sh` ou `whoami`.

## Encontrar vulnerabilidades antes dos atacantes

- **Inventário:** não dá para proteger o que não se sabe que existe. Uma lista atualizada de sistemas, versões e responsáveis é a base de tudo.
- **Varredores de vulnerabilidades** (Nessus, OpenVAS/Greenbone, Qualys, entre outros) comparam as versões encontradas com bases de CVEs. A varredura **autenticada**, com uma conta que permite ver os programas instalados, encontra muito mais que a não autenticada.
- **Gestão da superfície de ataque externa:** olhar a empresa como um atacante vê da internet, inclusive com serviços como Shodan e Censys ([Segurança de rede](/redes/seguranca-de-rede/)).
- **Testes de invasão** e programas de recompensa por falhas (_bug bounty_) acham o que os varredores não acham, como falhas de lógica e de controle de acesso.

## Acompanhando vulnerabilidades emergentes

Fontes: NVD, catálogo KEV da CISA (há feed JSON/CSV), boletins dos fornecedores (Patch Tuesday da Microsoft, avisos da Cisco, Fortinet, Ivanti, Citrix etc.), Zero Day Initiative, Exploit-DB e CERT.br.

Dispositivos de borda (VPNs, firewalls, gateways de e-mail e de acesso remoto) concentram boa parte das explorações em massa dos últimos anos e merecem prioridade de monitoramento.

## Exercícios

1. Qual a diferença entre vulnerabilidade, exploit e dia zero?
2. Qual a diferença entre CVE e CWE? Dê um exemplo.
3. Uma falha tem CVSS 9.8, EPSS 0,01, não está no KEV e afeta um produto que a empresa usa só num laboratório isolado. Outra tem CVSS 7.2, EPSS 0,87, está no KEV e afeta o firewall de borda. Qual corrigir primeiro? Por quê?
4. No log do `WEB01`, por que a linha com status `200` é mais preocupante que as com `400` e `404`? Que evidência confirmaria a exploração?
5. Um pedido HTTP traz `?id=10453` e devolve a fatura de outra cliente. Qual classe de falha é essa? Por que um WAF dificilmente a bloquearia?
6. Por que a maioria das invasões por vulnerabilidade usa falhas conhecidas, e não dias zero?

<details>
<summary>Respostas comentadas</summary>

1. A vulnerabilidade é a fraqueza; o exploit é o código ou a técnica que a aproveita; o dia zero é uma vulnerabilidade explorada antes de haver correção (ou antes de o fabricante saber dela).
2. CVE identifica uma **falha específica** num produto (por exemplo, CVE-2021-44228, no Log4j). CWE identifica a **classe** de fraqueza (CWE-502, desserialização insegura, ou CWE-917, injeção de expressão). Muitas CVEs diferentes pertencem à mesma CWE.
3. A do **firewall de borda**. Ela está sendo explorada (KEV), tem alta probabilidade de exploração (EPSS) e está num equipamento exposto, que é porta de entrada. A outra é grave em teoria, mas, num laboratório isolado, o risco real é baixo. CVSS mede severidade, não risco.
4. Porque `400` e `404` mostram que o servidor recusou ou não encontrou o que foi pedido, enquanto `200` com 734 bytes indica que ele **entregou** um conteúdo compatível com o arquivo pedido. A confirmação viria de verificar se o arquivo existe e foi lido (logs da aplicação, reproduzir o pedido num ambiente controlado) e se as credenciais do arquivo foram usadas depois.
5. **Controle de acesso quebrado**, no caso um IDOR ou BOLA. Um WAF procura padrões de ataque no pedido, mas `?id=10453` é um pedido perfeitamente normal: o problema é que a aplicação não verifica se aquela fatura pertence a quem pediu. Só a aplicação sabe isso.
6. Porque dias zero são caros e raros, e muitos sistemas continuam sem a correção de falhas conhecidas por meses ou anos. Para a maioria dos atacantes, explorar uma falha pública num sistema desatualizado é mais barato e funciona.

</details>

## Fontes

- CVE Program. [About the CVE Program](https://www.cve.org/About/Overview) e [CNAs](https://www.cve.org/ProgramOrganization/CNAs); NIST. [National Vulnerability Database](https://nvd.nist.gov/).
- FIRST. [CVSS v4.0 Specification](https://www.first.org/cvss/v4-0/specification-document) e [EPSS](https://www.first.org/epss/).
- CISA. [Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog), [BOD 22-01](https://www.cisa.gov/news-events/directives/bod-22-01-reducing-significant-risk-known-exploited-vulnerabilities) e [Stakeholder-Specific Vulnerability Categorization (SSVC)](https://www.cisa.gov/ssvc).
- MITRE. [CWE](https://cwe.mitre.org/), [CWE Top 25](https://cwe.mitre.org/top25/) e [CAPEC](https://capec.mitre.org/).
- OWASP. [Top 10](https://owasp.org/Top10/), [API Security Top 10](https://owasp.org/API-Security/) e [SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).
- ISO/IEC 29147:2018, _Vulnerability disclosure_.
- MITRE ATT&CK. [T1190 Exploit Public-Facing Application](https://attack.mitre.org/techniques/T1190/) e [T1505.003 Web Shell](https://attack.mitre.org/techniques/T1505/003/).
