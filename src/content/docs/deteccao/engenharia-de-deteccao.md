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

## Ciclo de vida de uma detecção

1. **Requisito:** qual comportamento você quer pegar? Parta de uma técnica do ATT&CK, de um incidente real, de um relatório de CTI ou de uma lacuna encontrada em hunting.
2. **Pesquisa:** como a técnica aparece nos logs que você **tem**? Gere a telemetria num laboratório (Atomic Red Team ajuda) em vez de supor.
3. **Escrita:** prefira comportamento a indicador. Documente lógica, técnica, fontes, falsos positivos conhecidos e o passo a passo de triagem.
4. **Teste:** rode contra dados históricos (quanto ruído gera?) e contra a simulação (dispara quando deve?).
5. **Implantação:** comece com severidade baixa ou em modo silencioso, observe por alguns dias e então promova.
6. **Manutenção:** revise periodicamente; o ambiente muda e regras quebram em silêncio.

## Exemplo de documentação de regra

| Campo | Conteúdo |
|---|---|
| Nome | Movimentação lateral via WMI |
| Técnica | T1047 (Windows Management Instrumentation) |
| Lógica | `wmiprvse.exe` gerando `cmd.exe`/`powershell.exe` num host, com logon de rede (4624 tipo 3) a partir de outra máquina pouco antes |
| Fontes | Sysmon 1 ou evento 4688 com linha de comando; evento 4624 |
| Falsos positivos | Ferramentas de inventário e gerenciamento (SCCM), scripts de administração |
| Triagem | Quem iniciou? A conta é administrativa e esperada nesse host? Que comando foi executado? |

## Tuning

- Ajuste com **exceções específicas** (conta + host + processo + linha de comando), nunca com exclusões amplas como "ignorar o processo X em todo lugar". Atacantes adoram se esconder atrás de exclusões genéricas.
- Registre **quem** criou cada exceção, **por quê** e **até quando** ela vale.
- Um alerta que ninguém investiga é pior do que nenhum: gera fadiga e dá falsa sensação de cobertura.

## Métricas de qualidade

| Métrica | Pergunta que responde |
|---|---|
| Taxa de verdadeiros positivos por regra | Essa regra vale o tempo do analista? |
| Volume de alertas por regra/dia | Quais regras geram mais ruído? |
| Cobertura ATT&CK (validada por teste, não só declarada) | Que técnicas relevantes conseguimos detectar de fato? |
| MTTD / MTTR | Quanto tempo levamos para detectar e para responder? |
| Saúde das fontes | Alguma fonte parou de enviar logs? |

## Detection-as-Code

Trate regras como software:

- **Versionamento:** regras em Git, uma por arquivo (Sigma ou o formato nativo do SIEM).
- **Revisão:** toda mudança passa por pull request revisado por outra pessoa.
- **CI:** validação de sintaxe, testes com eventos de exemplo (positivos e negativos) e conversão automática para o SIEM.
- **Deploy:** publicação via API do SIEM, sem edição manual no console.
- **Validação contínua:** simulações periódicas (Atomic Red Team, exercícios de purple team) confirmam que as regras continuam disparando.
