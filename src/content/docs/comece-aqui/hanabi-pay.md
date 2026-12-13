---
title: "Hanabi Pay, o ambiente do livro"
description: "Conheça a empresa fictícia onde acontecem os exemplos do grimório: as pessoas, os computadores, a rede, as ferramentas de segurança e os três casos que vamos investigar ao longo do livro."
nivel: fundamental
prerequisitos:
  - comece-aqui/como-usar
sidebar:
  order: 3
---

**Em poucas palavras:** a **Hanabi Pay** é uma empresa inventada para este livro. Quase todos os exemplos do grimório acontecem dentro dela: o computador que aparece no capítulo de redes é o mesmo que gera os registros do capítulo de logs e que é investigado no capítulo de resposta a incidentes. Este capítulo apresenta o ambiente. Volte a ele sempre que um exemplo citar um nome, um computador ou um endereço que você não reconhecer.

:::note[Tudo aqui é fictício]
A empresa, as pessoas, os nomes de computador, os endereços e os registros são inventados. Os endereços de rede e os domínios foram escolhidos entre os que as normas da internet **reservam para documentação e exemplos** (veja [Por que esses endereços](#por-que-esses-endereços)), justamente para que nenhum exemplo aponte para um sistema real.
:::

## Por que um ambiente único

Imagine aprender a dirigir trocando de carro, de cidade e de idioma a cada aula. Cada exemplo isolado até faz sentido, mas você nunca chega a **conhecer** o lugar. Na segurança acontece o mesmo: investigar bem exige saber o que é normal num ambiente, quem costuma fazer o quê e quais máquinas conversam entre si.

Por isso o grimório usa sempre a mesma empresa. Com o tempo, você vai saber de cabeça que `DC01` é o servidor que autentica os usuários, que a Marina trabalha no financeiro e não costuma abrir o PowerShell, e que o servidor de arquivos não deveria iniciar conexões para a internet. É esse tipo de conhecimento de contexto que separa "um evento estranho" de "um evento estranho **aqui**".

## A empresa

A Hanabi Pay é uma fintech de pagamentos com sede em São Paulo e cerca de 400 pessoas. Ela processa pagamentos de lojas on-line, então lida com dinheiro e com dados pessoais de clientes: um alvo atraente para fraudadores e para grupos de ransomware, e uma empresa sujeita à LGPD e às regras do Banco Central.

| Item | Valor |
|---|---|
| Site público | `www.hanabipay.example` |
| API de pagamentos | `api.hanabipay.example` |
| Domínio interno (Active Directory) | `corp.hanabipay.example`, nome curto `HANABI` |
| E-mail e identidade na nuvem | Microsoft 365 e Microsoft Entra ID |
| Aplicação de pagamentos | AWS (Amazon Web Services) |

Não se preocupe se termos como "domínio", "Active Directory" ou "API" ainda não fizerem sentido. Cada um é explicado no capítulo próprio; aqui eles servem só como placa de identificação.

## As pessoas

| Pessoa | Função | Contas | O que é normal para ela |
|---|---|---|---|
| **Marina Costa** | Analista financeira | `marina.costa` | Excel, navegador, sistema de pagamentos, e-mail. Trabalha das 9h às 18h no computador `HNB-WS-042`. |
| **Rafael Lima** | Administrador de sistemas | `rafael.lima` (dia a dia) e `adm.rafael` (administrativa) | PowerShell, acesso remoto a servidores, criação de contas. Usa o computador `HNB-IT-07`. |
| **Júlia Andrade** | Analista de SOC, nível 1 | `julia.andrade` | Primeira análise dos alertas no SIEM. |
| **Bruno Tanaka** | Analista de SOC, nível 2 | `bruno.tanaka` | Investigações mais profundas, criação de detecções. |
| **Carla Mendes** | CISO (diretora de segurança) | `carla.mendes` | Decide sobre contenção e comunicação de incidentes. |

Há também **contas de serviço**, que não pertencem a pessoas, e sim a programas que precisam se autenticar sozinhos:

| Conta | Para que serve |
|---|---|
| `svc_backup` | Usada pelo software de backup para ler os servidores de madrugada |
| `svc_sql` | Usada pelo banco de dados no servidor `SQL01` |

Repare na separação entre `rafael.lima` e `adm.rafael`. É uma boa prática que você vai reencontrar em vários capítulos: a conta com poderes de administrador só é usada para tarefas administrativas, nunca para ler e-mail ou navegar.

## A rede

A rede da Hanabi Pay é dividida em **segmentos**, como os andares de um prédio com portas controladas entre eles. Cada segmento agrupa computadores com a mesma função, e o **firewall** decide o que pode passar de um para outro.

```text
                               Internet
                                   │
                    ┌──────────────┴──────────────┐
                    │   FW01  (firewall)           │  IP público de saída: 198.51.100.10
                    └──┬──────────┬────────────┬──┘
                       │          │            │
            DMZ 172.16.50.0/24    │      Wi-Fi visitantes 10.20.99.0/24 (isolada)
            WEB01 .20 (site)      │
                                  │  rede interna 10.20.0.0/16
         ┌────────────────────────┼─────────────────────────────┐
         │                        │                             │
  Estações (VLAN 10)       Servidores (VLAN 20)          TI e segurança (VLAN 30)
  10.20.10.0/24            10.20.20.0/24                 10.20.30.0/24
  HNB-WS-042 .42 (Marina)  PROXY01 .5    DC01 .10        HNB-IT-07 .7 (Rafael)
  ...                      DC02 .11      FS01 .30        SIEM01 .50
                           SQL01 .40     SRV-API01 .60
```

*(Diagrama fictício. Os números depois do ponto, como `.42`, são a parte final do endereço: `HNB-WS-042` é `10.20.10.42`.)*

| Computador | Endereço | Sistema | Função |
|---|---|---|---|
| `HNB-WS-042` | `10.20.10.42` | Windows 11 | Estação de trabalho da Marina |
| `HNB-IT-07` | `10.20.30.7` | Windows 11 | Estação do Rafael (TI) |
| `DC01`, `DC02` | `10.20.20.10`, `.11` | Windows Server 2022 | Controladores de domínio: autenticam usuários e também respondem às consultas de nomes (DNS) da rede interna |
| `FS01` | `10.20.20.30` | Windows Server 2022 | Servidor de arquivos (pastas compartilhadas dos departamentos) |
| `SQL01` | `10.20.20.40` | Windows Server 2022 | Banco de dados interno |
| `SRV-API01` | `10.20.20.60` | Ubuntu Server 24.04 | Serviço interno da API de pagamentos |
| `PROXY01` | `10.20.20.5` | Linux | Proxy web: toda navegação das estações passa por ele |
| `SIEM01` | `10.20.30.50` | Linux | Elastic Security, o SIEM que reúne os logs |
| `WEB01` | `172.16.50.20` | Linux | Site público, na DMZ |
| `FW01` | `10.20.10.1`, `10.20.20.1`, `10.20.30.1` (um endereço em cada segmento interno) e `198.51.100.10` (externo) | Firewall | Controla o tráfego entre os segmentos e a internet; é o "portão de saída" (gateway) de cada segmento |

Algumas regras do ambiente, que vão importar nas investigações:

- **Estações não falam direto com a internet.** A navegação passa pelo `PROXY01`, e as consultas de nomes passam pelos controladores de domínio. Uma estação abrindo conexão direta para fora é, por si só, algo a observar.
- **A Wi-Fi de visitantes não alcança a rede interna.**
- **O site público fica na DMZ** (zona desmilitarizada), um segmento separado: se ele for invadido, o atacante ainda não está dentro da rede interna.
- **Endereços externos nos exemplos** vêm de `203.0.113.0/24` e `192.0.2.0/24`. Quando aparecerem, pense neles como "algum servidor na internet".

## As ferramentas de segurança

| Ferramenta | O que faz na Hanabi Pay | Capítulo |
|---|---|---|
| **Elastic Security** em `SIEM01` | Reúne e consulta os logs de todos os sistemas; gera alertas | [Panorama de ferramentas](/deteccao/panorama/) |
| **Microsoft Defender for Endpoint** | EDR instalado nas estações e servidores Windows: registra processos, arquivos e conexões e pode isolar uma máquina | [Panorama de ferramentas](/deteccao/panorama/) |
| **Sysmon** | Registro detalhado de atividade nos computadores Windows | [Windows](/fundamentos/windows/) |
| **Zeek** | Sensor que observa o tráfego na saída para a internet e gera registros de cada conexão | [Pacotes e análise de tráfego](/redes/pacotes-e-trafego/) |
| **`FW01`** e **`PROXY01`** | Registram o que foi permitido ou bloqueado e quais sites foram acessados | [Logs, eventos e telemetria](/logs/logs-e-telemetria/) |
| **Logs do Entra ID, do Microsoft 365 e do AWS CloudTrail** | Registram logons e ações administrativas na nuvem | [Nuvem](/nuvem-automacao/nuvem/) |

## Os casos

Ao longo do livro, três incidentes servem de fio condutor. Cada capítulo mostra uma parte deles: o de redes explica a conexão, o de logs mostra os registros, o de investigação reconstrói a história.

| Caso | Resumo | Onde aparece |
|---|---|---|
| **HP-01: Fatura urgente** | A Marina recebe um e-mail de "fatura vencida" com link para uma página falsa de login da Microsoft. Duas horas depois, surge na caixa de correio dela uma regra que encaminha para fora os e-mails com a palavra "pagamento". | Identidade, logs, nuvem, investigação |
| **HP-02: Serviço barulhento** | A conta `svc_backup` faz logon em 12 servidores numa madrugada, pouco depois de uma estação pedir dezenas de "tickets" de serviço com criptografia antiga. | Active Directory, detecção, investigação |
| **HP-03: Bucket esquecido** | Um repositório de arquivos na AWS com relatórios de transações é tornado público e, em seguida, recebe downloads vindos de um servidor alugado. | Nuvem, vulnerabilidades, relatórios |

Os [laboratórios](/carreira/laboratorios/) trazem os três casos completos para você investigar por conta própria.

## Por que esses endereços

Exemplos de segurança precisam de endereços e nomes, e usar endereços reais seria um problema: um leitor poderia testar um comando contra o computador de alguém. As normas da internet resolvem isso reservando faixas e nomes para uso específico:

| Faixa ou nome | O que é | Norma |
|---|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | Endereços **privados**, usados dentro de redes internas. Não são alcançáveis pela internet. | [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918) |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Endereços **reservados para documentação**. Nunca são atribuídos a ninguém. | [RFC 5737](https://www.rfc-editor.org/rfc/rfc5737) |
| `.example` | Domínio de topo **reservado para exemplos**. | [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) |

Uma RFC (_Request for Comments_, "pedido de comentários") é um documento técnico publicado pela IETF, a organização que padroniza os protocolos da internet. Você vai encontrar muitas RFCs citadas como fonte no grimório.

## Exercícios

1. A Marina normalmente usa Excel e navegador. Num dia, o computador dela executa o PowerShell às 3h da manhã. Por que conhecer o ambiente torna esse fato mais interessante do que seria num computador qualquer?
2. Por que o Rafael tem duas contas?
3. Um registro mostra o computador `10.20.10.42` conectando diretamente a `203.0.113.80`, sem passar pelo proxy. Usando as regras do ambiente, o que chama a atenção?

<details>
<summary>Respostas comentadas</summary>

1. Porque sabemos o que é **normal** para ela: horário comercial e programas de escritório. Um comportamento fora desse padrão não prova ataque (pode ser uma atualização automática, por exemplo), mas merece uma pergunta. Sem conhecer o ambiente, não daria para dizer se isso é raro ou rotineiro.
2. Para que a conta com poderes de administrador (`adm.rafael`) só seja usada em tarefas administrativas. Se a conta do dia a dia for roubada, por exemplo por um e-mail malicioso, o atacante não ganha automaticamente poderes de administrador.
3. `10.20.10.42` é a estação da Marina, e as estações deveriam sair para a internet só pelo proxy. Uma conexão direta indica que algum programa ignorou a configuração normal, ou que o firewall tem uma regra mais aberta do que deveria. Isso não é prova de ataque, mas é uma pergunta a responder.

</details>
