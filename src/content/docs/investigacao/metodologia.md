---
title: Metodologia de investigação de incidentes
description: "O passo a passo para investigar um incidente de segurança, com base no guia oficial do NIST (SP 800-61r3): da triagem do alerta às hipóteses, ao tamanho do estrago, à coleta de evidências e à causa raiz."
nivel: intermediario
prerequisitos:
  - comece-aqui/pensar-como-investigador
  - logs/do-log-ao-alerta
sidebar:
  order: 1
---

## O que é um incidente

O NIST define incidente como uma ocorrência que **coloca em risco, de fato ou de forma iminente**, a confidencialidade, a integridade ou a disponibilidade de informações ou sistemas, ou que viola (ou ameaça violar) leis e políticas de segurança. Nem todo **evento** é incidente, e nem todo **alerta** é evento malicioso.

## O ciclo de resposta

O modelo clássico do NIST SP 800-61 Rev. 2 tem quatro fases:

1. **Preparação:** pessoas, playbooks, ferramentas, logging, contatos e exercícios.
2. **Detecção e análise.**
3. **Contenção, erradicação e recuperação.**
4. **Atividade pós-incidente** (lições aprendidas).

O SANS usa a sigla PICERL (Preparation, Identification, Containment, Eradication, Recovery, Lessons learned).

A **Rev. 3 (abril de 2025)** reorganizou a orientação em torno das seis funções do NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover). A mensagem central é que a resposta a incidentes faz parte da gestão de risco contínua da organização, não é uma atividade isolada.

:::tip
A fase mais negligenciada é a **preparação**. Descobrir no meio do incidente que o log de que você precisa não existe, ou que ninguém sabe quem pode autorizar o isolamento de um servidor, é falha de preparação.
:::

## Triagem de um alerta

1. **O que exatamente disparou?** Leia a lógica da regra, não só o título.
2. **Contexto da entidade:** que host é esse (servidor crítico? estação de TI?), que usuário (administrador? conta de serviço?).
3. **Histórico:** isso já aconteceu antes? Existe ticket de mudança?
4. **Linha do tempo curta:** o que aconteceu no host e com o usuário 30 minutos antes e depois?
5. **Decisão:** falso positivo (documente o motivo e proponha tuning), benigno verdadeiro (atividade real, mas autorizada) ou suspeito (escale ou investigue).

## Hipóteses e escopo

Formule **hipóteses concorrentes** e procure evidências que diferenciem umas das outras. Exemplo, para "PowerShell codificado no servidor de arquivos":

| Hipótese | Evidência que a sustentaria | Evidência que a enfraqueceria |
|---|---|---|
| Script legítimo de gerenciamento | Processo pai é o agente do SCCM; mesmo comando em dezenas de hosts; horário de janela de mudança | Comando único, conta de usuário comum |
| Atacante com acesso interativo | Logon RDP pouco antes; comandos de reconhecimento em seguida | Nenhum logon interativo no período |
| Malware automatizado | Persistência criada; conexões de saída periódicas | Nenhum artefato de persistência |

**Escopo:** quais hosts, contas e dados estão envolvidos? Pivote pelos indicadores encontrados (hash, domínio, conta, técnica) em todo o ambiente antes de conter. Conter cedo demais um único host pode alertar o adversário enquanto outros continuam comprometidos; conter tarde demais aumenta o dano. Essa é uma decisão de risco, tomada com a liderança.

## Coleta e preservação de evidências

- **Ordem de volatilidade** (RFC 3227): memória e conexões de rede antes de disco; disco antes de logs remotos e backups.
- **Preserve antes de remediar:** reimaginar uma máquina destrói evidências.
- **Integridade:** calcule o hash (SHA-256) de cada evidência coletada.
- **Cadeia de custódia:** registre quem coletou, quando, como, onde a evidência ficou guardada e quem teve acesso a ela.

## Análise e linha do tempo

Junte tudo numa **linha do tempo única**, em UTC: logs do SIEM, telemetria do EDR, artefatos forenses e tráfego de rede (Zeek). Ela revela o que veio primeiro, o que foi consequência e onde há lacunas.

## Causa raiz

Pergunte "por quê?" até chegar a algo que possa ser corrigido. Exemplo:

> Ransomware criptografou o servidor → porque o atacante tinha credencial de domain admin → porque a capturou da memória de um servidor onde um admin havia feito logon → porque admins usam a mesma conta em estações e servidores → **causa raiz: ausência de modelo de contas em camadas (tiering)**.

## Encerramento

O relatório final traz linha do tempo, escopo, impacto, indicadores, ações tomadas e recomendações. Veja [Comunicação e relatórios](/investigacao/relatorios/).
