---
title: Raciocínio analítico e vieses
description: "Investigar é pensar bem. Técnicas estruturadas para testar várias explicações ao mesmo tempo (a análise de hipóteses concorrentes, com uma matriz completa), modelos que descrevem uma intrusão (Diamond Model, Kill Chain e Unified Kill Chain), os vieses que fazem bons analistas chegarem a conclusões erradas e como expressar quanta certeza você tem."
nivel: intermediario
prerequisitos:
  - investigacao/metodologia
sidebar:
  order: 2
---

**Em poucas palavras:** a mente humana é ótima para achar padrões, e por isso mesmo acha padrões que não existem. Num SOC, isso aparece como o analista que decide nos primeiros dois minutos que "é falso positivo, como sempre" ou que "é aquele ransomware da semana passada", e depois só enxerga o que confirma a primeira impressão. Este capítulo aprofunda o que você viu em [Pensar como investigador](/comece-aqui/pensar-como-investigador/): técnicas estruturadas para testar explicações, modelos para organizar o que se sabe sobre uma intrusão e os vieses mais comuns, com os seus antídotos.

Ferramenta boa não compensa raciocínio ruim. A maior parte dos erros em investigação vem de conclusões precipitadas, não de falta de dados.

## Por que técnicas estruturadas

A comunidade de inteligência americana estudou durante décadas por que analistas experientes erravam. O trabalho mais conhecido é o livro _Psychology of Intelligence Analysis_, de Richards Heuer, publicado pela CIA em 1999. A conclusão central: **os erros não vêm de falta de inteligência ou de informação, mas de atalhos mentais** que todos usam sem perceber. A solução proposta não é "pensar mais", e sim usar **técnicas estruturadas** que forçam o raciocínio para fora da trilha automática: escrever as hipóteses, listar as premissas, procurar o que refuta, e não o que confirma.

## Métodos estruturados

- **Análise de Hipóteses Concorrentes (ACH):** técnica de Richards Heuer (CIA). Liste todas as hipóteses plausíveis e todas as evidências numa matriz e procure as evidências que **refutam** cada hipótese, não as que a confirmam. A hipótese com menos evidência contrária vence, provisoriamente.
- **Checagem de premissas-chave:** liste o que você está assumindo sem verificar ("esse log está completo", "esse host não tem acesso à internet", "o horário está em UTC") e verifique cada item.
- **Linha do tempo:** ordenar os fatos expõe causalidade impossível e lacunas.
- **Modelos de intrusão:** Cyber Kill Chain (Lockheed Martin), **Diamond Model** (adversário, infraestrutura, capacidade e vítima) e ATT&CK ajudam a perceber o que está faltando.
- **Pre-mortem:** antes de fechar o caso, pergunte: "se daqui a um mês descobrirmos que estávamos errados, qual teria sido o motivo?"
- **Advogado do diabo:** alguém da equipe recebe a tarefa de defender a hipótese contrária à conclusão, com seriedade. Funciona melhor quando o papel é atribuído, e não espontâneo, porque tira o peso social de discordar.

## Uma matriz ACH completa

**O alerta** *(fictício)*: em 13/12/2026 às 02:14 UTC, o Entra ID registra um login bem-sucedido da conta `carla.mendes` (a CISO) a partir de Lisboa, Portugal, com MFA cumprido por notificação no aplicativo. O último login dela foi às 21h de 12/12, em São Paulo.

**Passo 1: as hipóteses.** Pelo menos três:

- **H1:** a Carla está em Lisboa (viagem).
- **H2:** um atacante obteve a senha e conseguiu a aprovação do MFA (fadiga de MFA ou engenharia social).
- **H3:** um atacante roubou a **sessão** da Carla (phishing com proxy reverso, como no caso HP-01).

**Passo 2: as evidências, e como cada uma se relaciona com cada hipótese.** C = consistente, I = inconsistente, N = neutra (não ajuda a diferenciar).

| Evidência | H1 viagem | H2 senha + MFA | H3 sessão roubada |
|---|---|---|---|
| E1. Login a partir de Lisboa | C | C | C |
| E2. MFA cumprido | C | C | C |
| E3. Calendário corporativo: "Conferência em Lisboa, 13 a 15/12" | C | N | N |
| E4. Voo São Paulo–Lisboa leva cerca de 10 horas; último login no Brasil às 21h | C | N | N |
| E5. Dispositivo do login: o notebook corporativo da Carla, gerenciado e em conformidade | C | **I** | **I** |
| E6. IP de origem: rede de um hotel de Lisboa (ASN de provedor local) | C | N | N |
| E7. Nenhuma notificação de MFA rejeitada antes do login | C | **I** | N |

**Passo 3: ler a matriz pelas colunas, contando os "I".** O ponto central da ACH é este: muitas evidências são consistentes com **todas** as hipóteses (E1 e E2) e, portanto, não ajudam em nada. O título do alerta ("login de país incomum com MFA") não diferencia nada. O que diferencia são as evidências **inconsistentes**: H2 tem duas, H3 tem uma, H1 tem zero.

**Passo 4: conclusão provisória e o que mudaria a conclusão.** "É **muito provável** que o login seja da própria Carla em viagem (H1). Ela não foi confirmada diretamente." O que mudaria a conclusão: se a Carla disser que não está em Lisboa, ou se aparecer, nas próximas horas, atividade incomum na conta (regras de e-mail, novo método de MFA, downloads em massa). Próximo passo: confirmar com ela por um canal diferente do e-mail, como o telefone.

**Por que não confirmar com ela logo de cara e pular a matriz?** Às vezes é o certo. Mas confirmar por e-mail uma conta possivelmente comprometida é perguntar ao atacante; e quem está viajando nem sempre responde rápido. A matriz organiza o que se pode concluir **enquanto** a confirmação não chega, e evita que a resposta "sim, sou eu" encerre uma investigação em que outra evidência contradiz a resposta.

## Modelos de intrusão

Modelos são **mapas**: não dizem o que aconteceu, mas mostram onde procurar e o que está faltando.

### Diamond Model

Proposto em 2013 por Caltagirone, Pendergast e Betz, o **Diamond Model** descreve cada evento de intrusão por quatro vértices ligados entre si:

<figure class="figura">
<a href="/figuras/diamond-model.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/diamond-model-vertical.svg">
<img src="/figuras/diamond-model.svg" width="1010" height="730" loading="lazy" alt="Figura 1, o Diamond Model, um losango com quatro vértices. No alto, o Adversário (quem ataca); à esquerda, a Infraestrutura (domínios, IPs, servidores); à direita, a Capacidade (malware, kits, técnicas); embaixo, a Vítima (pessoa, conta, empresa). Setas de duas pontas ligam o Adversário à Infraestrutura e à Capacidade, a Infraestrutura à Capacidade, e as duas à Vítima. Nota: cada ligação é um caminho de investigação; de um vértice conhecido, procure os vizinhos.">
</picture>
</a>
</figure>

O caso **HP-01** no diamante:

| Vértice | O que se sabe | Confiança |
|---|---|---|
| **Adversário** | Desconhecido; possivelmente um grupo de fraude BEC | Baixa |
| **Infraestrutura** | Domínio `login-microsoftonline.example`, IP `192.0.2.80` (página falsa), IP `203.0.113.45` (login com o cookie), mais 6 domínios na mesma infraestrutura | Alta |
| **Capacidade** | Kit de phishing com proxy reverso (AitM), criação de regra de caixa de correio | Alta |
| **Vítima** | Marina Costa, financeiro da Hanabi Pay; outras duas pessoas do financeiro acessaram um domínio irmão | Alta |

A força do modelo é o **pivô**: partindo de um vértice conhecido, ele sugere os outros. A infraestrutura levou a outras vítimas, como você viu no exemplo de pivotagem de [Threat intel e hunting](/ameacas/threat-intel-e-hunting/). E o vértice mais fraco (adversário) mostra onde está a maior lacuna.

### Cyber Kill Chain e Unified Kill Chain

A **Cyber Kill Chain** e as táticas do **ATT&CK** estão em [Como ataques acontecem](/ameacas/como-ataques-acontecem/). A **Unified Kill Chain**, proposta por Paul Pols em 2017, combina as duas num ciclo de 18 fases agrupadas em três momentos: **entrar** (_in_: chegar ao primeiro ponto de apoio), **atravessar** (_through_: mover-se pela rede até o alvo) e **sair** (_out_: atingir o objetivo). Para a investigação, o uso prático de qualquer um desses modelos é o mesmo: marcar as etapas **observadas**, as **inferidas** e as **lacunas**, como no diagrama de [Casos reais](/ameacas/casos-reais/).

## Vieses cognitivos mais perigosos no SOC

Um **viés cognitivo** é um desvio sistemático de raciocínio: um atalho mental que funciona bem no dia a dia e falha em situações específicas. Ninguém está imune, e saber que eles existem ajuda pouco sozinho. O que funciona são os antídotos práticos.

| Viés | Como aparece | Antídoto |
|---|---|---|
| **Confirmação** | Procurar só o que confirma a primeira hipótese | ACH; buscar ativamente evidência contrária |
| **Ancoragem** | O título do alerta ou a primeira informação define a investigação inteira | Reler os dados brutos; formular hipóteses alternativas antes de concluir |
| **Disponibilidade** | "Parece aquele ransomware da semana passada" | Comparar com os dados, não com a memória |
| **Retrospectiva** | Depois do incidente, tudo parece óbvio | Avaliar decisões com a informação disponível na hora |
| **Fadiga de alertas** | Fechar como falso positivo porque "sempre é" | Rodízio de filas; tuning das regras ruidosas |
| **Autoridade** | Aceitar a conclusão de alguém sênior sem checar | Toda conclusão precisa apontar para evidência |
| **Custo afundado** | Insistir numa linha de investigação porque já se gastou muito tempo nela | Revisões de caso com prazo; perguntar "se eu começasse agora, seguiria por aqui?" |
| **Espelhamento** | Supor que o atacante pensa como você ("ninguém faria isso às 3h, seria óbvio demais") | Basear-se em relatórios de comportamento real de atacantes, não na própria intuição |
| **Excesso de confiança** | Declarar "confirmado" o que é "provável" | Escala de confiança explícita (abaixo) |

### Três histórias de SOC

- **Ancoragem:** um alerta chega como "Possível minerador de criptomoeda". A analista procura uso de CPU, encontra um processo consumindo 90% e fecha como "minerador removido". Não percebe que o mesmo processo também fazia conexões para um servidor de C2: o minerador era só uma das funções de um RAT. O título do alerta definiu o que ela procurou.
- **Disponibilidade:** na semana seguinte a um incidente de ransomware, todo alerta de PowerShell parece o começo de outro ransomware. A equipe isola três servidores sem necessidade, e o CFO pede explicações.
- **Fadiga:** uma regra de "login de país incomum" gera 40 alertas por dia, quase todos de funcionários em viagem ou usando VPN pessoal. O analista passa a fechá-los em lote. O 41º era real.

## Dizer quanta certeza você tem

Toda conclusão de investigação deve vir com um **nível de confiança**, numa linguagem que todos entendam do mesmo jeito. A diretiva ICD 203, da comunidade de inteligência americana, propõe uma escala de probabilidade em palavras, que serve bem a relatórios de incidente:

| Expressão | Probabilidade aproximada |
|---|---|
| Quase impossível | 1% a 5% |
| Muito improvável | 5% a 20% |
| Improvável | 20% a 45% |
| Tão provável quanto improvável | 45% a 55% |
| Provável | 55% a 80% |
| Muito provável | 80% a 95% |
| Quase certo | 95% a 99% |

E reserve **"confirmado"** para o que foi observado diretamente nos dados. A diferença entre "o atacante **acessou** a pasta Financeiro" (há log de acesso aos arquivos) e "o atacante **provavelmente acessou** a pasta Financeiro" (ele tinha permissão, estava no servidor, mas não há auditoria de arquivos) é enorme para quem decide se precisa comunicar a ANPD.

## Pensamento crítico na prática

- **Questione a fonte:** o log está completo? O relógio está sincronizado? O parser extraiu o campo certo?
- **Pense no contrafactual:** "se isso não fosse um ataque, o que eu esperaria ver? E se fosse?"
- **Calibre a confiança:** use linguagem que diga quanto você tem certeza ("confirmado", "provável", "possível"). "Não encontramos evidência de exfiltração" é diferente de "não houve exfiltração", principalmente se não havia log de rede.
- **Ausência de evidência:** só significa algo se a evidência existiria caso o fato tivesse acontecido.

## Exercícios

1. Na matriz ACH do login de Lisboa, por que as evidências E1 e E2 não ajudam a decidir entre as hipóteses?
2. Acrescente à matriz a evidência "E8: duas horas depois do login, a conta criou uma regra que move para a lixeira e-mails com a palavra 'segurança'". Como ela afeta cada hipótese?
3. No Diamond Model do HP-01, qual vértice tem menor confiança? Por que isso importa menos para a defesa imediata do que parece?
4. Identifique o viés: "O N3 disse que é falso positivo, então fechei."
5. Reescreva com o nível de confiança adequado: "O atacante roubou os dados dos clientes." (Contexto: ele teve acesso ao servidor do banco de dados por 40 minutos; não há auditoria de consultas; o firewall mostra 2 GB enviados do servidor para um IP externo nesse período.)

<details>
<summary>Respostas comentadas</summary>

1. Porque são **consistentes com todas** as hipóteses: tanto a Carla em viagem quanto um atacante com a senha ou com a sessão dela produziriam um login de Lisboa com MFA cumprido. Evidência que não diferencia as hipóteses não ajuda a escolher entre elas, por mais chamativa que seja.
2. E8 é **inconsistente** com H1 (uma CISO em viagem não esconderia e-mails sobre segurança) e **consistente** com H2 e H3: esconder alertas de segurança da vítima é um comportamento típico de atacantes. Com ela, H1 passa a ter uma evidência contrária forte e a conclusão muda: a conta deve ser tratada como **comprometida**, mesmo que a Carla esteja de fato em Lisboa. As duas coisas podem ser verdadeiras ao mesmo tempo.
3. O **adversário**. Importa menos porque a defesa imediata (bloquear a infraestrutura, revogar sessões, remover a regra de e-mail, achar outras vítimas) depende da infraestrutura, da capacidade e da vítima, que têm confiança alta. Saber **quem** é o atacante ajuda a prever os próximos passos, mas não é necessário para conter o incidente.
4. **Viés de autoridade**. A conclusão deveria apontar para evidência, independentemente de quem a deu. Perguntar "com base em quê?" não é desrespeito: é método.
5. Exemplo: "É **provável** que o atacante tenha extraído dados do banco de dados de clientes. Ele teve acesso ao servidor por 40 minutos e, nesse período, o servidor enviou 2 GB a um endereço externo, volume compatível com uma cópia da base. **Não é possível confirmar** quais dados foram copiados, porque não havia auditoria de consultas ao banco." A diferença entre "provável" e "confirmado" está escrita, e a lacuna também.

</details>

## Fontes

- Heuer, R. J. [Psychology of Intelligence Analysis](https://www.cia.gov/resources/csi/books-monographs/psychology-of-intelligence-analysis-2/). CIA Center for the Study of Intelligence, 1999.
- U.S. Government. [A Tradecraft Primer: Structured Analytic Techniques for Improving Intelligence Analysis](https://www.cia.gov/resources/csi/static/Tradecraft-Primer-apr09.pdf), 2009.
- Office of the Director of National Intelligence. [Intelligence Community Directive 203: Analytic Standards](https://www.dni.gov/files/documents/ICD/ICD-203.pdf), 2015.
- Caltagirone, S.; Pendergast, A.; Betz, C. [The Diamond Model of Intrusion Analysis](https://www.activeresponse.org/wp-content/uploads/2013/07/diamond.pdf), 2013.
- Pols, P. [The Unified Kill Chain](https://www.unifiedkillchain.com/), 2017.
- Kahneman, D. _Rápido e devagar: duas formas de pensar_. Objetiva, 2012.
- Microsoft Learn. [What are risk detections? (Microsoft Entra ID Protection)](https://learn.microsoft.com/entra/id-protection/concept-identity-protection-risks).
