---
title: Engenharia de detecção e tuning
description: "Uma detecção é a regra que faz o SIEM ou o EDR gerar um alerta quando algo suspeito acontece. Aqui você vê o ciclo completo: ter a ideia, escrever, testar, reduzir alarmes falsos, medir a qualidade e versionar as regras como código."
nivel: avancado
prerequisitos:
  - deteccao/linguagens-de-consulta
  - ameacas/threat-intel-e-hunting
sidebar:
  order: 4
---

**Em poucas palavras:** uma **detecção** é uma regra que faz o SIEM ou o EDR gerar um alerta quando algo suspeito acontece. Escrever uma consulta que encontra um ataque é a parte fácil. O difícil é fazer uma regra que **dispare quando deve**, **fique quieta quando não deve**, seja **entendida** por quem recebe o alerta às 3h da manhã e **continue funcionando** quando o ambiente mudar. A engenharia de detecção trata regras como produtos: com requisitos, testes, documentação, métricas e manutenção. Este capítulo percorre esse ciclo com uma regra real da Hanabi Pay.

## De assinaturas a comportamentos

As primeiras detecções eram **assinaturas**: o antivírus procurava sequências de bytes de malwares conhecidos; o IDS procurava padrões de pacotes de ataques conhecidos. Funcionam bem para o que já se conhece e falham com qualquer variação. Com a Pirâmide da Dor ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)) e o ATT&CK, a disciplina passou a priorizar **comportamentos**: em vez de "este hash é malicioso", "o Word não deveria criar PowerShell". O termo "engenharia de detecção" se popularizou por volta de 2018, junto com a ideia de tratar regras como código.

## Os dois erros possíveis

Toda regra pode errar de dois jeitos, como você viu em [Do log ao alerta](/logs/do-log-ao-alerta/): disparar sem motivo (**falso positivo**) ou não disparar quando deveria (**falso negativo**). Duas medidas resumem isso:

- **Precisão:** dos alertas que a regra gerou, quantos eram verdadeiros? Uma regra que gerou 50 alertas, dos quais 5 eram ataques, tem precisão de 10%.
- **Sensibilidade** (ou revocação, _recall_): dos ataques que aconteceram, quantos a regra pegou? Se houve 6 ataques e ela pegou 5, a sensibilidade é de 83%.

As duas puxam em direções opostas. Baixar o limite de uma regra de força bruta de 20 para 5 falhas aumenta a sensibilidade (pega ataques mais lentos) e derruba a precisão (pega quem errou a senha três vezes antes do café). Não existe regra perfeita: existe a regra **adequada ao risco e à capacidade da equipe**. Uma regra para "administrador do domínio criado" pode gerar alertas a cada mudança legítima, porque o risco justifica olhar todas; uma regra para "PowerShell executado" geraria milhares de alertas inúteis.

## Ciclo de vida de uma detecção

1. **Requisito:** qual comportamento você quer pegar? Parta de uma técnica do ATT&CK, de um incidente real, de um relatório de CTI ou de uma lacuna encontrada em hunting.
2. **Pesquisa:** como a técnica aparece nos logs que você **tem**? Gere a telemetria num laboratório (Atomic Red Team ajuda) em vez de supor.
3. **Escrita:** prefira comportamento a indicador. Documente lógica, técnica, fontes, falsos positivos conhecidos e o passo a passo de triagem.
4. **Teste:** rode contra dados históricos (quanto ruído gera?) e contra a simulação (dispara quando deve?).
5. **Implantação:** comece com severidade baixa ou em modo silencioso, observe por alguns dias e então promova.
6. **Manutenção:** revise periodicamente; o ambiente muda e regras quebram em silêncio.

## Uma regra do começo ao fim, na Hanabi Pay

Depois do caso **HP-01**, a CISO Carla Mendes pede: "quero saber na hora se alguém criar uma regra que encaminha e-mails para fora". Bruno Tanaka segue o ciclo.

**1. Requisito.** Comportamento: criação ou alteração de regra de caixa de correio que encaminha ou redireciona mensagens para endereços externos. Técnica: T1114.003 (_Email Forwarding Rule_). Motivo: incidente real, e um passo comum em fraudes de pagamento (BEC).

**2. Pesquisa.** Num laboratório com uma conta de teste, ele cria regras de encaminhamento pelo Outlook na web e pelo PowerShell (`New-InboxRule`) e observa o que chega ao SIEM: eventos da auditoria do Microsoft 365, com `event.action` igual a `New-InboxRule` ou `Set-InboxRule` e os parâmetros da regra, como `ForwardTo` e `RedirectTo`. Descobre também que o encaminhamento pode ser configurado de outro jeito, na caixa inteira (`Set-Mailbox` com `ForwardingSmtpAddress`), que a primeira versão da regra não pegaria.

**3. Escrita** (KQL do Kibana, nos campos da integração do Microsoft 365 no Elastic):

```text
event.dataset : "o365.audit" and event.provider : "Exchange" and event.outcome : "success"
  and event.action : ("New-InboxRule" or "Set-InboxRule")
  and (o365.audit.Parameters.ForwardTo : * or o365.audit.Parameters.ForwardAsAttachmentTo : *
       or o365.audit.Parameters.RedirectTo : *)
```

| Trecho | O que faz |
|---|---|
| `event.dataset : "o365.audit" and event.provider : "Exchange"` | Só eventos de auditoria do Exchange Online |
| `event.outcome : "success"` | Só operações que deram certo |
| `event.action : ("New-InboxRule" or "Set-InboxRule")` | Criação ou alteração de regra de caixa de correio |
| `o365.audit.Parameters.ForwardTo : * or ...` | A regra tem algum destino de encaminhamento ou redirecionamento preenchido (`*` = qualquer valor) |

Uma segunda regra cobre o `Set-Mailbox` com encaminhamento, a lacuna descoberta na pesquisa.

**4. Teste.** Contra os últimos 90 dias de dados: 14 resultados. Doze são regras legítimas, das quais 10 encaminham para endereços **internos** (secretárias que recebem cópia dos e-mails da diretoria) e 2 para o sistema de chamados terceirizado. Um é o próprio teste do laboratório. Um é o caso HP-01. Contra a simulação, a regra dispara nas duas formas de criação.

**5. Ajuste.** Os encaminhamentos internos não interessam ao requisito: a regra passa a exigir que o destino **não** termine em `@hanabipay.example`. O sistema de chamados vira uma **exceção específica**: conta `financeiro.chamados` + destino exato `suporte@chamados-terceirizado.example`, com dono e data de revisão. Resultado esperado: perto de zero alertas por mês, todos relevantes.

**6. Implantação e manutenção.** A regra entra com severidade alta, ligada a um playbook de triagem, e é testada a cada trimestre com a conta de laboratório.

## Exemplo de documentação de regra

| Campo | Conteúdo |
|---|---|
| Nome | Movimentação lateral via WMI |
| Técnica | T1047 (Windows Management Instrumentation) |
| Lógica | `wmiprvse.exe` gerando `cmd.exe`/`powershell.exe` num host, com logon de rede (4624 tipo 3) a partir de outra máquina pouco antes |
| Fontes | Sysmon 1 ou evento 4688 com linha de comando; evento 4624 |
| Falsos positivos | Ferramentas de inventário e gerenciamento (SCCM), scripts de administração |
| Triagem | Quem iniciou? A conta é administrativa e esperada nesse host? Que comando foi executado? |

A regra do encaminhamento, documentada no mesmo formato:

| Campo | Conteúdo |
|---|---|
| Nome | Regra de caixa de correio com encaminhamento externo |
| Técnica | T1114.003 (Email Forwarding Rule) |
| Lógica | `New-InboxRule` ou `Set-InboxRule` bem-sucedido com `ForwardTo`, `ForwardAsAttachmentTo` ou `RedirectTo` para domínio externo |
| Fontes | Auditoria do Microsoft 365 (Exchange), integração `o365` do Elastic |
| Falsos positivos | Encaminhamento autorizado para sistemas de terceiros (exceções documentadas); usuários que encaminham para o e-mail pessoal, o que viola a política e merece contato mesmo assim |
| Triagem | O login que criou a regra veio de um IP, país ou dispositivo habitual do usuário? Há logins arriscados na conta nas horas anteriores? Que palavras a regra filtra ("pagamento", "fatura", "boleto")? O usuário confirma que criou? |

Um modelo mais completo de documentação é o **ADS** (_Alerting and Detection Strategy_), publicado pela equipe de resposta a incidentes da Palantir, com seções para objetivo, categorização no ATT&CK, estratégia, pontos cegos e premissas, falsos positivos, validação, prioridade e resposta. A seção de **pontos cegos** é a mais negligenciada e uma das mais úteis: ela diz o que a regra **não** pega.

## Tuning

- Ajuste com **exceções específicas** (conta + host + processo + linha de comando), nunca com exclusões amplas como "ignorar o processo X em todo lugar". Atacantes adoram se esconder atrás de exclusões genéricas.
- Registre **quem** criou cada exceção, **por quê** e **até quando** ela vale.
- Um alerta que ninguém investiga é pior do que nenhum: gera fadiga e dá falsa sensação de cobertura.

**Exemplo de exceção ruim e boa**, para uma regra que alerta sobre `psexec` na Hanabi Pay:

| Exceção | Problema |
|---|---|
| Ignorar `psexec.exe` em todos os hosts | Qualquer atacante que use PsExec passa despercebido |
| Ignorar qualquer coisa da conta `adm.rafael` | Se a conta do Rafael for roubada (ela é privilegiada, e é exatamente o alvo), o atacante fica invisível |
| **Ignorar `psexec.exe` executado por `adm.rafael`, a partir da `HNB-IT-07`, contra servidores da VLAN 20, durante janelas de mudança aprovadas, até 30/06/2027** | Específica, com dono, prazo e contexto. Ainda tem risco (a conta e a máquina podem ser comprometidas), mas o risco é conhecido e documentado |

## Métricas de qualidade

| Métrica | Pergunta que responde |
|---|---|
| Taxa de verdadeiros positivos por regra | Essa regra vale o tempo do analista? |
| Volume de alertas por regra/dia | Quais regras geram mais ruído? |
| Cobertura ATT&CK (validada por teste, não só declarada) | Que técnicas relevantes conseguimos detectar de fato? |
| MTTD / MTTR | Quanto tempo levamos para detectar e para responder? (_Mean Time To Detect_ e _Mean Time To Respond_, tempo médio para detectar e para responder) |
| Saúde das fontes | Alguma fonte parou de enviar logs? |

## Detection-as-Code

Trate regras como software:

- **Versionamento:** regras em Git, uma por arquivo (Sigma ou o formato nativo do SIEM).
- **Revisão:** toda mudança passa por pull request revisado por outra pessoa.
- **CI:** validação de sintaxe, testes com eventos de exemplo (positivos e negativos) e conversão automática para o SIEM.
- **Deploy:** publicação via API do SIEM, sem edição manual no console.
- **Validação contínua:** simulações periódicas (Atomic Red Team, exercícios de purple team) confirmam que as regras continuam disparando.

Uma organização possível do repositório:

<figure class="figura">
<a href="/figuras/repositorio-deteccoes.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/repositorio-deteccoes-vertical.svg">
<img src="/figuras/repositorio-deteccoes.svg" width="1010" height="690" loading="lazy" alt="Figura 1, um repositório de detecções em árvore de pastas. Na raiz, deteccoes/, com três itens. A pasta regras/m365/ contém encaminhamento-externo.yml, a regra (Sigma ou formato nativo). A pasta testes/m365/ contém encaminhamento-externo.positivo.json, o evento que deve disparar, e encaminhamento-externo.negativo.json, um encaminhamento interno que não deve disparar. Por fim, .github/workflows/validar.yml roda os testes a cada mudança.">
</picture>
</a>
</figure>

O teste negativo é tão importante quanto o positivo: ele impede que alguém "conserte" a regra de um jeito que a faça disparar para tudo. Ferramentas como a CLI do repositório `detection-rules` da Elastic e o `sigma-cli` permitem validar e converter regras no pipeline.

**Purple team** é o exercício em que o time que simula ataques (vermelho) e o time de defesa (azul) trabalham **juntos**: o vermelho executa uma técnica, o azul verifica se viu, e os dois ajustam até a detecção funcionar. É a forma mais direta de transformar "temos uma regra para T1558.003" em "detectamos T1558.003, testado em 13/12/2026".

## Exercícios

1. Uma regra gerou 200 alertas no mês, dos quais 4 eram ataques reais. No mesmo mês, houve 5 ataques daquele tipo. Calcule a precisão e a sensibilidade. A regra é boa?
2. Por que testar a regra contra dados históricos **antes** de ativá-la?
3. Na regra de encaminhamento, que ponto cego você documentaria além do `Set-Mailbox`?
4. Um colega propõe resolver os falsos positivos de uma regra de PowerShell codificado excluindo o processo pai `ccmexec.exe` (o agente do SCCM) em todo o ambiente. Que risco você aponta, e como melhoraria a exceção?
5. O que um teste negativo protege num pipeline de detection-as-code?

<details>
<summary>Respostas comentadas</summary>

1. Precisão = 4/200 = 2%. Sensibilidade = 4/5 = 80%. A regra pega quase todos os ataques, mas 98% dos alertas são ruído: a equipe vai acabar ignorando-a. Precisa de ajuste (contexto, exceções específicas, combinação com outro sinal) ou deve virar uma consulta de caça, e não um alerta.
2. Para saber quanto ruído ela vai gerar no ambiente real e se ela teria pego incidentes passados. Ativar sem testar costuma inundar a fila no primeiro dia, ou revelar só depois que a regra nunca dispara porque um nome de campo estava errado.
3. Exemplos: regras de **fluxo de e-mail** (transport rules) criadas por administradores, que encaminham mensagens no nível do servidor; encaminhamento configurado em outro serviço (sincronização por aplicativo OAuth com permissão de leitura de e-mail); atraso na chegada dos logs de auditoria do Microsoft 365, que pode ser de minutos a horas; e a dependência da licença e da configuração da auditoria.
4. Um atacante que comprometa o servidor do SCCM, ou que consiga fazer o agente executar comandos, fica invisível em todas as máquinas, e o SCCM é um alvo valioso justamente por isso. Melhor: exceção pela combinação de pai `ccmexec.exe` + caminho e hash do script esperado ou trecho fixo da linha de comando + conta de serviço do SCCM, com dono e prazo de revisão.
5. Protege contra mudanças que ampliem demais a regra. Se alguém alterar a lógica e a regra passar a disparar para o evento que **não** deveria pegar (um encaminhamento interno, por exemplo), o teste falha e a mudança é barrada antes de chegar à produção.

</details>

## Fontes

- MITRE ATT&CK. [T1114.003 Email Forwarding Rule](https://attack.mitre.org/techniques/T1114/003/) e [T1047 Windows Management Instrumentation](https://attack.mitre.org/techniques/T1047/).
- Palantir. [Alerting and Detection Strategy Framework](https://github.com/palantir/alerting-detection-strategy-framework).
- Elastic. [detection-rules](https://github.com/elastic/detection-rules) e [Microsoft 365 integration](https://www.elastic.co/docs/reference/integrations/o365).
- Microsoft Learn. [Detect and remediate Outlook rules and custom forms injections attacks](https://learn.microsoft.com/defender-office-365/detect-and-remediate-outlook-rules-forms-attack) e [Responding to a compromised email account](https://learn.microsoft.com/defender-office-365/responding-to-a-compromised-email-account).
- Red Canary. [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team).
- SigmaHQ. [Sigma](https://github.com/SigmaHQ/sigma).
