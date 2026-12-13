---
title: Roadmap de desenvolvimento
description: "Um plano de estudo em fases: do zero ao primeiro emprego num SOC, seguindo as partes deste livro, e depois de analista N1, que faz a primeira triagem dos alertas, a N2, que aprofunda as investigações, em etapas de 30, 60, 90, 180 e 365 dias, com o que priorizar e o que entregar em cada uma."
nivel: basico
prerequisitos:
  - comece-aqui/trilha
sidebar:
  order: 1
---

**Em poucas palavras:** ninguém aprende cibersegurança lendo tudo ao mesmo tempo. Este roteiro divide o caminho em fases, cada uma com um foco e uma **entrega** concreta, algo que você consegue mostrar. A Fase 0 é para quem ainda não trabalha na área e acompanha a ordem deste livro; as fases seguintes são para quem já entrou num SOC como N1 e quer chegar a N2. Os níveis de profundidade (Fundamental, Básico, Intermediário, Avançado, Especializado) estão explicados na [Trilha de estudo](/comece-aqui/trilha/#niveis).

## Fase 0: do zero ao primeiro emprego

Não existe prazo certo: depende do tempo disponível e de quanto você já sabe de computação. Para quem estuda algumas horas por semana, de 6 a 12 meses é uma estimativa razoável. O que importa é seguir a ordem, praticar cada parte e acumular provas do que aprendeu.

| Etapa | O que estudar neste livro | Pratique | Entrega |
|---|---|---|---|
| **0.1 Computação** | [Parte II](/computacao/): computador, sistemas operacionais, dados e codificação, programação | Usar a linha de comando do Linux e o PowerShell todos os dias; decodificar Base64; escrever um script pequeno | Um script que lê um arquivo de log e conta algo |
| **0.2 Redes** | [Parte III](/redes/) | Capturar o próprio tráfego com o Wireshark e identificar DNS, o handshake TCP e o TLS | Explicar por escrito, passo a passo, o que acontece quando você abre um site |
| **0.3 Sistemas e identidade** | [Parte IV](/fundamentos/) | Uma VM Windows com Sysmon e uma VM Linux; ler os próprios eventos de login | Uma tabela dos eventos de login que você gerou, com o significado de cada campo |
| **0.4 Logs** | [Parte V](/logs/) | Subir um SIEM gratuito ([Laboratórios](/carreira/laboratorios/)) e enviar os logs das VMs | Uma linha do tempo de algo que você fez nas VMs, montada só a partir dos logs |
| **0.5 Ameaças e detecção** | [Partes VI e VII](/ameacas/) | Simular técnicas com o Atomic Red Team e encontrá-las no SIEM | Três detecções escritas, testadas e documentadas |
| **0.6 Investigação** | [Parte VIII](/investigacao/) | Resolver casos de plataformas de treino e os casos da Hanabi Pay | Um relatório de incidente de uma página |

### O portfólio

Para o primeiro emprego, mostrar vale mais que dizer. Um portfólio simples, num repositório público ou num blog, com:

- as entregas da tabela acima, escritas com as suas palavras;
- relatórios de casos resolvidos em plataformas de treino (respeitando as regras de cada plataforma sobre publicar respostas);
- detecções que você escreveu, com o teste e a explicação;
- um laboratório documentado: o que você montou, o que deu errado e como resolveu.

Nunca publique dados reais de empresas, nem de onde você trabalha ou estagia, mesmo "anonimizados" à mão.

### Inglês

A maior parte da documentação, dos relatórios e das ferramentas está em inglês. Ler inglês técnico com fluência é, na prática, um requisito do trabalho. Uma forma de treinar sem parar de estudar segurança: ler as fontes citadas no fim de cada capítulo deste livro.

## Prioridades depois de entrar no SOC

| Prioridade | Foco | Por quê |
|---|---|---|
| **P0** | Triagem de alertas e resposta a incidentes no seu ambiente | É o que o seu trabalho exige hoje |
| **P1** | Detecção e tuning no SIEM/EDR que você usa | É o que separa o N2 do N1 |
| **P2** | Hunting, threat intel, DFIR e nuvem | Amplia o alcance da investigação |
| **P3** | Pesquisa e temas emergentes | Diferencial de longo prazo |

Ajuste a ordem conforme o risco e as ferramentas da sua organização. Revise o plano a cada marco.

## Plano para quem já é N1

### Dias 1 a 30: fundação

- Revisar [redes](/redes/), [Windows](/fundamentos/windows/) e [Linux](/fundamentos/linux/) pela ótica dos logs.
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

## Para fazer

1. Escolha a fase em que você está e escreva, em uma frase, a entrega que vai produzir no próximo mês.
2. Faça a [autoavaliação](/carreira/autoavaliacao/) agora e repita no fim de cada fase. O histórico fica salvo no seu navegador, para você ver a evolução.
3. Se você está na Fase 0, monte hoje uma pasta (ou repositório) para o portfólio e coloque nela a primeira entrega, mesmo pequena.

## Fontes

- NIST. [SP 800-181 Rev. 1: Workforce Framework for Cybersecurity (NICE Framework)](https://csrc.nist.gov/pubs/sp/800/181/r1/final), 2020, e [NICE Framework Resource Center](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center).
- MITRE. [11 Strategies of a World-Class Cybersecurity Operations Center](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center), 2022.
- Red Canary. [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team).
