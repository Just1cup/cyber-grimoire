---
title: Roadmap de desenvolvimento
description: "Um plano de estudo em etapas (30, 60, 90, 180 e 365 dias) para crescer de analista N1, que faz a primeira triagem dos alertas, para N2, que aprofunda as investigações, com o que priorizar em cada fase."
nivel: basico
prerequisitos:
  - comece-aqui/trilha
sidebar:
  order: 1
---

## Prioridades

| Prioridade | Foco | Por quê |
|---|---|---|
| **P0** | Triagem de alertas e resposta a incidentes no seu ambiente | É o que o seu trabalho exige hoje |
| **P1** | Detecção e tuning no SIEM/EDR que você usa | É o que separa o N2 do N1 |
| **P2** | Hunting, threat intel, DFIR e nuvem | Amplia o alcance da investigação |
| **P3** | Pesquisa e temas emergentes | Diferencial de longo prazo |

Ajuste a ordem conforme o risco e as ferramentas da sua organização. Revise o plano a cada marco.

## Plano

### Dias 1 a 30: fundação

- Revisar [redes](/fundamentos/redes-e-protocolos/), [Windows](/fundamentos/windows/) e [Linux](/fundamentos/linux/) pela ótica dos logs.
- Dominar o SIEM e o EDR que você já usa: fontes disponíveis, campos, consultas salvas.
- Ler as técnicas do ATT&CK mais relevantes para o seu ambiente e as regras que já as cobrem.
- **Entrega:** fazer a [autoavaliação](/carreira/autoavaliacao/) e montar o seu plano P0–P3.

### Dias 31 a 60: prática guiada

- Montar um [laboratório](/carreira/laboratorios/) e simular técnicas (Atomic Red Team) para ver a telemetria gerada.
- Escrever 1 ou 2 detecções novas, documentadas e testadas.
- Estudar [Active Directory](/fundamentos/active-directory/) e Kerberos até conseguir explicar Kerberoasting e DCSync olhando os eventos.
- **Entrega:** primeiras regras revisadas por um analista sênior.

### Dias 61 a 90: autonomia

- Automatizar uma tarefa repetitiva (por exemplo, enriquecimento de IOC) — veja [Automação](/nuvem-automacao/automacao/).
- Fazer tuning de alertas ruidosos com base em dados reais.
- Participar de um exercício tabletop de resposta a incidente.
- **Entrega:** uma regra ruidosa ajustada, com métrica de antes e depois.

### Dias 91 a 180: amplitude

- Laboratório de nuvem: CloudTrail, Entra ID e audit logs de Kubernetes.
- Primeiras hunts baseadas em hipótese, documentadas.
- Certificação de entrada ou intermediária (ex.: CompTIA CySA+, BTL1 ou Microsoft SC-200).
- Propor melhorias em playbooks.
- **Entrega:** relatório de uma hunt e um playbook revisado.

### Dias 181 a 365: N2

- Conduzir a investigação de incidentes de baixa e média severidade de ponta a ponta.
- Ser mentor de analistas N1.
- Propor melhorias de processo (automação no SOAR, novas fontes de log).
- Certificação avançada, se fizer sentido (GIAC GCIH, GCIA ou GCFA; certificações de nuvem AWS/Azure).
- **Entrega:** relatório de incidente completo e um conjunto de detecções sob sua responsabilidade.

## Marcos trimestrais

| Trimestre | Treinamento | Prática | Resultado visível |
|---|---|---|---|
| T1 | Fundamentos + SIEM/EDR atual | Laboratório + primeiras regras | Autoavaliação refeita com evolução |
| T2 | AD, nuvem, CTI | Hunts e tuning | Certificação ou curso concluído |
| T3 | DFIR e malware | Investigações completas | Incidentes conduzidos |
| T4 | Liderança técnica | Mentoria e melhorias | Pronto para a posição de N2 |
