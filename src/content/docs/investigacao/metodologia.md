---
title: Metodologia de investigação de incidentes
description: "O passo a passo para investigar e responder a um incidente de segurança, com base no guia oficial do NIST (SP 800-61r3): o ciclo de resposta, a triagem de um alerta, a priorização, as hipóteses, o escopo, as decisões de contenção, a coleta de evidências, a linha do tempo, a causa raiz e as obrigações de comunicação no Brasil. Com o caso HP-02 da Hanabi Pay investigado do primeiro alerta ao encerramento."
nivel: intermediario
prerequisitos:
  - comece-aqui/pensar-como-investigador
  - logs/do-log-ao-alerta
sidebar:
  order: 1
---

**Em poucas palavras:** investigar um incidente é responder, com evidências e sob pressão de tempo, a cinco perguntas: **o que aconteceu, como, até onde foi, ainda está acontecendo e o que fazer agora?** Sem método, a investigação vira uma sequência de buscas aleatórias e decisões precipitadas: isolar a máquina errada, apagar a evidência de que se precisava, avisar o atacante. Este capítulo apresenta o método usado por equipes de resposta no mundo todo, baseado no guia do NIST, e o aplica ao caso **HP-02** da Hanabi Pay, do alerta ao encerramento.

## O que é um incidente

O NIST define incidente como uma ocorrência que **coloca em risco, de fato ou de forma iminente**, a confidencialidade, a integridade ou a disponibilidade de informações ou sistemas, ou que viola (ou ameaça violar) leis e políticas de segurança. Nem todo **evento** é incidente, e nem todo **alerta** é evento malicioso. A diferença entre os três está em [Logs, eventos e telemetria](/logs/logs-e-telemetria/).

## O ciclo de resposta

Em 2004, o NIST publicou o primeiro guia de tratamento de incidentes, o SP 800-61, que se tornou a referência mais usada no mundo. O modelo clássico do NIST SP 800-61 Rev. 2 tem quatro fases:

1. **Preparação:** pessoas, playbooks, ferramentas, logging, contatos e exercícios.
2. **Detecção e análise.**
3. **Contenção, erradicação e recuperação.**
4. **Atividade pós-incidente** (lições aprendidas).

O SANS usa a sigla PICERL (Preparation, Identification, Containment, Eradication, Recovery, Lessons learned).

O ciclo **não é uma linha reta**: durante a contenção, aparecem novos indicadores que levam de volta à análise; a recuperação pode revelar outra máquina comprometida. Pense nele como um laço que se repete até não restar nada.

| Fase | Pergunta central | Exemplo na Hanabi Pay |
|---|---|---|
| Preparação | Estamos prontos para quando acontecer? | Playbooks escritos, logs no SIEM, contatos da diretoria e do jurídico atualizados, exercícios simulados |
| Detecção e análise | O que está acontecendo, e quão grave é? | Triagem do alerta, investigação, escopo |
| Contenção | Como impedir que piore? | Desativar uma conta, isolar uma máquina, bloquear um domínio |
| Erradicação | Como remover o atacante por completo? | Remover persistência, trocar credenciais, corrigir a falha |
| Recuperação | Como voltar ao normal com segurança? | Restaurar serviços, monitorar de perto |
| Pós-incidente | O que aprendemos, e o que muda? | Relatório, causa raiz, novas detecções e controles |

A **Rev. 3 (abril de 2025)** reorganizou a orientação em torno das seis funções do NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover). A mensagem central é que a resposta a incidentes faz parte da gestão de risco contínua da organização, não é uma atividade isolada.

:::tip
A fase mais negligenciada é a **preparação**. Descobrir no meio do incidente que o log de que você precisa não existe, ou que ninguém sabe quem pode autorizar o isolamento de um servidor, é falha de preparação.
:::

### Playbooks

Um **playbook** (ou _runbook_) é o roteiro escrito para um tipo de incidente: phishing, ransomware, conta comprometida, vazamento de dados. Ele diz quais dados olhar, quais perguntas responder, quem acionar e que ações de contenção são permitidas sem pedir autorização. Playbooks não substituem o raciocínio, mas evitam que, às 3h da manhã, alguém esqueça um passo essencial. Bons pontos de partida são os playbooks públicos da CISA e da Microsoft, listados nas fontes.

## Triagem de um alerta

A triagem decide, rapidamente, **se um alerta merece investigação** e com que prioridade. É o trabalho principal do N1.

1. **O que exatamente disparou?** Leia a lógica da regra, não só o título.
2. **Contexto da entidade:** que host é esse (servidor crítico? estação de TI?), que usuário (administrador? conta de serviço?).
3. **Histórico:** isso já aconteceu antes? Existe ticket de mudança?
4. **Linha do tempo curta:** o que aconteceu no host e com o usuário 30 minutos antes e depois?
5. **Decisão:** falso positivo (documente o motivo e proponha tuning), benigno verdadeiro (atividade real, mas autorizada) ou suspeito (escale ou investigue).

### Priorizar

Nem todo incidente é igualmente urgente. Uma forma simples de priorizar combina o **impacto** (o que está em jogo) com a **urgência** (quão rápido pode piorar):

| | Urgência baixa (contido, sem atividade) | Urgência média (atividade recente) | Urgência alta (em andamento, se espalhando) |
|---|---|---|---|
| **Impacto alto** (servidores críticos, dados de clientes, contas privilegiadas) | P2 | P1 | **P1** |
| **Impacto médio** (servidores comuns, contas de usuário) | P3 | P2 | P1 |
| **Impacto baixo** (uma estação, sem dados sensíveis) | P4 | P3 | P2 |

O NIST sugere considerar o impacto funcional (o que deixou de funcionar), o impacto na informação (o que foi exposto ou alterado) e a **recuperabilidade** (quanto esforço para voltar ao normal).

## Hipóteses e escopo

Formule **hipóteses concorrentes** e procure evidências que diferenciem umas das outras ([Raciocínio analítico e vieses](/investigacao/raciocinio-e-vieses/)). Exemplo, para "PowerShell codificado no servidor de arquivos":

| Hipótese | Evidência que a sustentaria | Evidência que a enfraqueceria |
|---|---|---|
| Script legítimo de gerenciamento | Processo pai é o agente do SCCM; mesmo comando em dezenas de hosts; horário de janela de mudança | Comando único, conta de usuário comum |
| Atacante com acesso interativo | Logon RDP pouco antes; comandos de reconhecimento em seguida | Nenhum logon interativo no período |
| Malware automatizado | Persistência criada; conexões de saída periódicas | Nenhum artefato de persistência |

**Escopo:** quais hosts, contas e dados estão envolvidos? Pivote pelos indicadores encontrados (hash, domínio, conta, técnica) em todo o ambiente antes de conter. Conter cedo demais um único host pode alertar o adversário enquanto outros continuam comprometidos; conter tarde demais aumenta o dano. Essa é uma decisão de risco, tomada com a liderança.

## Contenção, erradicação e recuperação

### As opções de contenção

| Ação | O que faz | Custo ou risco |
|---|---|---|
| **Isolar a máquina** pelo EDR | Corta toda a rede, exceto a comunicação com o EDR, que continua permitindo investigar | O usuário ou o serviço para de funcionar |
| **Desativar a conta** | Impede novos logins | Sessões e tokens já emitidos podem continuar válidos até expirar |
| **Revogar sessões** e tokens | Derruba quem já está logado (no Entra ID, revogar as sessões do usuário) | O usuário legítimo precisa entrar de novo |
| **Trocar a senha** | Invalida a senha roubada | Não derruba tickets Kerberos já emitidos, que valem até expirar (em geral 10 horas) |
| **Bloquear** IP, domínio ou hash | Corta a comunicação com a infraestrutura do atacante | O atacante troca de infraestrutura; bloqueio errado derruba serviços legítimos |
| **Desligar** a máquina | Para tudo | **Destrói a memória**, onde pode estar a evidência mais importante. Em geral, isole em vez de desligar |

### Erradicar sem deixar portas

Erradicar é remover **tudo** o que o atacante deixou: contas criadas, persistência, ferramentas, credenciais roubadas, a vulnerabilidade usada para entrar. O erro clássico é limpar a máquina onde o alerta apareceu e esquecer as outras três que o atacante também tocou, ou trocar uma senha e esquecer as demais que ele roubou. Por isso o escopo vem antes da erradicação.

### Recuperar com monitoramento

Recuperar é voltar a operar, de preferência a partir de fontes confiáveis (reinstalação, backups verificados), e **monitorar de perto** por um período, porque atacantes expulsos costumam tentar voltar.

## Coleta e preservação de evidências

- **Ordem de volatilidade** (RFC 3227): memória e conexões de rede antes de disco; disco antes de logs remotos e backups.
- **Preserve antes de remediar:** reimaginar uma máquina destrói evidências.
- **Integridade:** calcule o hash (SHA-256) de cada evidência coletada ([Dados, codificação e hashes](/computacao/dados-e-codificacao/)).
- **Cadeia de custódia:** registre quem coletou, quando, como, onde a evidência ficou guardada e quem teve acesso a ela.

A coleta em si (memória, disco, artefatos) está em [Malware e DFIR](/investigacao/malware-e-dfir/).

## Análise e linha do tempo

Junte tudo numa **linha do tempo única**, em UTC: logs do SIEM, telemetria do EDR, artefatos forenses e tráfego de rede (Zeek). Ela revela o que veio primeiro, o que foi consequência e onde há lacunas. A técnica está em [Do log ao alerta](/logs/do-log-ao-alerta/).

## Causa raiz

Pergunte "por quê?" até chegar a algo que possa ser corrigido. Exemplo:

> Ransomware criptografou o servidor → porque o atacante tinha credencial de domain admin → porque a capturou da memória de um servidor onde um admin havia feito logon → porque admins usam a mesma conta em estações e servidores → **causa raiz: ausência de modelo de contas em camadas (tiering)**.

Incidentes raramente têm uma causa só. Separe a **causa imediata** (a senha fraca da conta de serviço), as **causas contribuintes** (RC4 ainda habilitado, conta com privilégios demais) e a **causa sistêmica** (não havia processo para revisar contas de serviço). As recomendações mais valiosas atacam as duas últimas.

## O caso HP-02, do alerta ao encerramento

*(Cenário fictício.)*

**08/12/2026, 09h10 (horário de Brasília).** A caçada de Bruno Tanaka ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)) encontra 37 pedidos de ticket RC4 feitos pela conta `rafael.lima`, a partir da `HNB-IT-07`, às 23h58 UTC do dia 7.

**Triagem (10 minutos).**

1. O que disparou: 37 SPNs distintos em 2 minutos, com RC4. A conta nunca tinha feito isso.
2. Contexto: `rafael.lima` é a conta comum de um analista de TI; a `HNB-IT-07` é a estação dele. Ele tem também uma conta administrativa, `adm.rafael`.
3. Histórico: nenhum teste de invasão agendado, nenhuma mudança registrada.
4. Linha do tempo curta: no EDR, o processo que fez os pedidos foi um `powershell.exe` iniciado às 23h57 por um processo `RuntimeBroker.exe` em `C:\Users\rafael.lima\AppData\Local\Temp\`, um local onde esse executável do Windows nunca fica (o verdadeiro mora em `C:\Windows\System32`).
5. Decisão: **suspeito, alta prioridade**. Escala para o N2 e notifica a CISO.

**Hipóteses.**

| Hipótese | A favor | Contra |
|---|---|---|
| O Rafael testou uma ferramenta por conta própria | Ele é da TI | 23h57, falsificação de nome de processo do sistema, nenhum registro de teste |
| Atacante com controle da estação do Rafael | Executável falso em `Temp`, horário noturno, técnica clássica de ataque | (nenhuma evidência contrária até aqui) |

Uma pergunta resolve rápido: o Rafael estava usando o computador às 23h57? Ele responde que não: a máquina ficou ligada no escritório, com a sessão bloqueada.

**Escopo.** Bruno pergunta: "se o atacante quebrou alguma das senhas, onde ela foi usada?". A busca por logons das 37 contas de serviço depois das 23h58 mostra a `svc_backup` fazendo **logon tipo 3 em 12 servidores, entre 03h10 e 03h40 UTC**, sempre a partir de `10.20.30.7`. A conta de backup só deveria se autenticar a partir do servidor de backup. Outras buscas: o hash do falso `RuntimeBroker.exe` não aparece em nenhuma outra máquina; o EDR mostra conexões periódicas dele para `192.0.2.200` desde 03/12; o proxy mostra que, em 03/12, o Rafael baixou um arquivo `.zip` de um link recebido por e-mail.

**Contenção (decisão com a CISO, às 10h05).**

- Isolar a `HNB-IT-07` pelo EDR, **sem desligar**, para preservar a memória.
- Desativar a `svc_backup` e trocar a senha; a equipe de infraestrutura aceita a interrupção dos backups por algumas horas.
- Bloquear `192.0.2.200` no `FW01` e no proxy.
- Trocar a senha de `rafael.lima` e de `adm.rafael` e revogar as sessões dele no Entra ID, já que a máquina comprometida era a dele.

**Evidências.** Captura de memória e imagem de disco da `HNB-IT-07`, com hash SHA-256 e registro de custódia; exportação dos eventos relevantes do SIEM; cópia do e-mail original.

**Erradicação e recuperação.** Nos 12 servidores, a equipe procura persistência criada entre 03h10 e 03h40 e encontra um serviço novo em dois deles, que é removido. A `HNB-IT-07` é reinstalada. A `svc_backup` volta como **gMSA**, com senha longa e trocada automaticamente. O RC4 é desabilitado para as contas de serviço que não precisam dele.

**Causa raiz.** Causa imediata: um e-mail de phishing com um atalho malicioso executado pelo Rafael. Causas contribuintes: senha fraca na `svc_backup`, RC4 habilitado, conta de serviço com permissão de logon em todos os servidores. Causa sistêmica: nenhuma revisão periódica das contas de serviço, e nenhuma regra de detecção para Kerberoasting antes da caçada.

**Encerramento.** O relatório final, com linha do tempo, escopo, impacto, indicadores e recomendações, está em [Comunicação e relatórios](/investigacao/relatorios/).

## Obrigações de comunicação no Brasil

Parte da resposta é **avisar quem precisa ser avisado**, no prazo. Essa decisão é da liderança, com o jurídico, mas o analista precisa saber que ela existe, porque as perguntas dela ("houve dados pessoais envolvidos? de quantas pessoas?") dependem da investigação.

- **LGPD e ANPD:** incidentes que envolvam dados pessoais e possam causar **risco ou dano relevante** aos titulares devem ser comunicados à Autoridade Nacional de Proteção de Dados (ANPD) e aos titulares. O Regulamento de Comunicação de Incidente de Segurança (Resolução CD/ANPD nº 15/2024) fixa o prazo de **3 dias úteis** a partir do conhecimento do incidente.
- **Banco Central:** instituições financeiras (Resolução CMN nº 4.893/2021) e instituições de pagamento (Resolução BCB nº 85/2021), como a Hanabi Pay, devem manter política de segurança cibernética e plano de resposta a incidentes, e comunicar ao Banco Central os incidentes relevantes.
- **Contratos:** clientes e parceiros podem ter cláusulas de aviso com prazos próprios.

No caso HP-02, a investigação não encontrou acesso a dados de clientes, o que precisa ser **demonstrado** (por exemplo, com os logs de acesso aos servidores e bancos de dados envolvidos), e não apenas suposto.

## Exercícios

1. Qual a diferença entre conter e erradicar? Dê um exemplo de cada no caso HP-02.
2. Por que a equipe isolou a `HNB-IT-07` em vez de desligá-la?
3. Trocar a senha da `svc_backup` impede imediatamente que o atacante use a conta? Por quê?
4. Na triagem, qual foi a evidência que mais pesou para classificar o alerta como suspeito?
5. Um alerta de "login de país incomum" numa estação de um estagiário e um alerta de "PowerShell codificado no controlador de domínio" chegam ao mesmo tempo. Qual você prioriza? Use a matriz de impacto e urgência.
6. Separe causa imediata, contribuinte e sistêmica: "o atacante entrou pela VPN com a senha de um ex-funcionário cuja conta não foi desativada, porque o RH não avisa a TI sobre desligamentos".

<details>
<summary>Respostas comentadas</summary>

1. Conter é impedir que piore (isolar a `HNB-IT-07`, desativar a `svc_backup`, bloquear `192.0.2.200`). Erradicar é remover o atacante por completo (remover os serviços criados nos dois servidores, reinstalar a estação, trocar todas as credenciais expostas, desabilitar RC4).
2. Para preservar a **memória**, onde podem estar o malware em execução, conexões, chaves e comandos do atacante. Desligar destruiria essa evidência. O isolamento pelo EDR corta o atacante e mantém a possibilidade de coletar.
3. Não necessariamente. Tickets Kerberos já emitidos continuam válidos até expirar, normalmente em até 10 horas, e sessões já abertas podem continuar. Por isso, a conta também foi **desativada**, e o ideal é verificar as sessões ativas nos servidores.
4. O executável com nome de processo do sistema (`RuntimeBroker.exe`) rodando de uma pasta temporária, às 23h57, iniciando o PowerShell que fez os pedidos. Junto com a confirmação de que o Rafael não estava usando a máquina, a hipótese de teste legítimo ficou muito fraca.
5. O do **controlador de domínio**: impacto alto (o DC controla todas as contas da empresa) e, se for ataque, urgência alta (P1). O da estação do estagiário tem impacto baixo ou médio e deve ser atendido em seguida, mas não antes.
6. Imediata: login na VPN com a senha do ex-funcionário. Contribuintes: conta ativa depois do desligamento e, provavelmente, VPN sem MFA. Sistêmica: não existe processo integrado entre RH e TI para desligamentos (a mesma porta de entrada do caso Colonial Pipeline, em [Casos reais](/ameacas/casos-reais/)).

</details>

## Fontes

- NIST. [SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management](https://csrc.nist.gov/pubs/sp/800/61/r3/final), 2025, e [SP 800-61 Rev. 2](https://csrc.nist.gov/pubs/sp/800/61/r2/final), 2012.
- NIST. [Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework), 2024.
- IETF. [RFC 3227: Guidelines for Evidence Collection and Archiving](https://www.rfc-editor.org/rfc/rfc3227).
- CISA. [Federal Government Cybersecurity Incident and Vulnerability Response Playbooks](https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks), 2021.
- Microsoft Learn. [Incident response playbooks](https://learn.microsoft.com/security/operations/incident-response-playbooks).
- ANPD. [ANPD aprova o Regulamento de Comunicação de Incidente de Segurança](https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-aprova-o-regulamento-de-comunicacao-de-incidente-de-seguranca), 2024, e [Comunicado de incidente de segurança (CIS)](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis).
- Banco Central do Brasil. [Resolução CMN nº 4.893/2021](https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20CMN&numero=4893) e [Resolução BCB nº 85/2021](https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=85).
