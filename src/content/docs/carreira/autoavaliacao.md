---
title: Autoavaliação de prontidão
description: "Um teste para medir o que você já sabe: dê uma nota de 0 a 5 para cada competência e responda perguntas práticas, com respostas comentadas, para descobrir onde focar o estudo."
nivel: basico
prerequisitos:
  - carreira/n1-vs-n2
sidebar:
  order: 3
---

**Em poucas palavras:** estudar sem medir é andar sem mapa. Esta autoavaliação tem duas partes: uma **escala de 0 a 5** para dar nota a cada competência da [matriz N1 vs N2](/carreira/n1-vs-n2/), e **perguntas de verificação** com respostas comentadas, em dois blocos: um para quem está terminando a base deste livro e outro para quem já trabalha num SOC. Cada resposta indica o capítulo para revisar. Faça agora, guarde as notas e repita ao fim de cada fase do [roadmap](/carreira/roadmap/).

## Escala

| Nota | Significado | Exemplo (CVSS/EPSS) |
|---|---|---|
| 0 | Nunca vi | "Não sei o que é CVSS." |
| 1 | Conheço o termo | "Sei que CVSS é uma nota de severidade." |
| 2 | Entendo o conceito | "Sei ler o vetor CVSS de uma CVE." |
| 3 | Aplico com apoio | "Priorizo vulnerabilidades com CVSS e consulto o KEV." |
| 4 | Aplico com autonomia | "Priorizo combinando KEV, EPSS, CVSS e contexto do ativo." |
| 5 | Ensino e melhoro o processo | "Defini o critério de priorização que o time usa." |

Dê uma nota de 0 a 5 a cada linha da [matriz de competências](/carreira/n1-vs-n2/). Notas até 2 viram prioridade; a meta de um N2 é 3 ou mais em todas e 4 ou mais nas competências centrais do seu SOC.

## Perguntas de verificação: base

Para quem está terminando as Partes II a V. Responda mentalmente (ou por escrito) antes de abrir a resposta.

<details>
<summary>A. O que este registro prova, e o que não prova? `Dec 13 10:32:45 FW01 action=deny src=10.20.10.42 dst=203.0.113.10 sport=52143 dport=443 proto=TCP`</summary>

Prova que o firewall `FW01` bloqueou uma tentativa de conexão TCP de saída, do IP interno `10.20.10.42` para o IP externo `203.0.113.10`, na porta 443, às 10h32min45s no fuso do equipamento. Não prova intrusão, infecção, que o destino é malicioso, qual pessoa ou programa fez a tentativa, nem que não houve outro caminho permitido. Revise: [Logs, eventos e telemetria](/logs/logs-e-telemetria/#desmontando-um-log-de-firewall).
</details>

<details>
<summary>B. Qual a diferença entre TCP e UDP, e por que o DNS usa principalmente UDP?</summary>

O TCP estabelece uma conexão (handshake), garante a entrega e a ordem e retransmite o que se perde; o UDP envia datagramas sem conexão e sem garantia. O DNS usa UDP porque as consultas são pequenas e rápidas: abrir uma conexão para cada pergunta custaria mais do que repetir a pergunta se a resposta não chegar. Respostas grandes e transferências de zona usam TCP. Revise: [Modelos de camadas e protocolos](/redes/modelos-e-protocolos/).
</details>

<details>
<summary>C. Base64 é criptografia?</summary>

Não. É uma **codificação**: transforma bytes em texto usando 64 caracteres, e qualquer pessoa decodifica sem chave. Atacantes a usam para esconder comandos de olhares rápidos e de filtros simples, não para protegê-los. Revise: [Dados, codificação e hashes](/computacao/dados-e-codificacao/).
</details>

<details>
<summary>D. O que significa um evento 4624 com LogonType 10?</summary>

Um login bem-sucedido por Área de Trabalho Remota (RDP). O tipo 3 seria um login de rede (acesso a uma pasta compartilhada, por exemplo), e o tipo 2, um login interativo no teclado da máquina. Revise: [Windows](/fundamentos/windows/).
</details>

<details>
<summary>E. Um alerta é o mesmo que um incidente?</summary>

Não. Um alerta é uma notificação gerada por uma regra; a maioria, depois de analisada, revela atividade legítima ou erro da regra. Um incidente é uma ocorrência que de fato compromete, ou ameaça de forma iminente, a confidencialidade, a integridade ou a disponibilidade. Revise: [Logs, eventos e telemetria](/logs/logs-e-telemetria/#evento-alerta-e-incidente).
</details>

<details>
<summary>F. Por que, antes de montar uma linha do tempo com várias fontes, é preciso converter todos os horários para UTC?</summary>

Porque cada fonte pode registrar num fuso diferente, e a mesma hora escrita em fusos diferentes representa instantes diferentes. Sem conversão, eventos aparecem fora de ordem, às vezes com a consequência antes da causa. Revise: [Do log ao alerta](/logs/do-log-ao-alerta/#montar-uma-linha-do-tempo).
</details>

## Perguntas de verificação: SOC

Para quem já terminou as Partes VI a IX ou trabalha como N1.

<details>
<summary>1. O que é um Golden Ticket e por que redefinir a senha da krbtgt uma vez não basta?</summary>

É um TGT forjado com o hash da conta `krbtgt`, que permite se passar por qualquer usuário do domínio. O AD guarda a senha atual e a anterior da `krbtgt` para validar tickets, então é preciso redefinir **duas vezes**, respeitando o intervalo de replicação e o tempo de vida dos tickets entre as redefinições, para invalidar o hash comprometido.
</details>

<details>
<summary>2. Você vê muitos eventos 4769 com TicketEncryptionType 0x17 vindos de uma única conta, para SPNs diferentes. O que suspeita e o que verifica?</summary>

Kerberoasting (T1558.003). Verifique: a conta e o host de origem são esperados? Há uma ferramenta conhecida (Rubeus, Impacket) em execução nesse host? Quais contas de serviço tiveram tickets pedidos (algumas são privilegiadas)? Houve logon dessas contas depois, a partir de origens incomuns? Mitigações: senhas longas (ou gMSA) nas contas de serviço e remoção do RC4.
</details>

<details>
<summary>3. Por que uma CVE com CVSS 9.8 pode ser menos urgente que uma com CVSS 7.5?</summary>

Porque CVSS mede severidade técnica, não risco. A de 7.5 pode estar no catálogo KEV (exploração ativa), ter EPSS alto e afetar um ativo exposto à internet, enquanto a de 9.8 pode afetar um componente que não existe no ambiente, ou só é alcançável por rede interna segmentada.
</details>

<details>
<summary>4. Um alerta mostra `${jndi:ldap://...}` no log de acesso de um servidor web. O servidor foi comprometido?</summary>

Não necessariamente: isso prova uma tentativa de Log4Shell. Para afirmar comprometimento, procure consequências: o servidor usa Log4j vulnerável? Houve conexão de saída (LDAP/RMI/DNS) para o destino do payload? O processo Java gerou processos filhos inesperados? Surgiram arquivos ou contas novas?
</details>

<details>
<summary>5. Qual a diferença entre a KQL do Microsoft Sentinel e a KQL do Kibana?</summary>

São linguagens diferentes com a mesma sigla. Kusto Query Language (Microsoft) é uma linguagem completa de pipes, com filtros, agregações e joins. Kibana Query Language (Elastic) é apenas uma sintaxe de filtro. No Elastic, agregações são feitas com ES|QL, e sequências com EQL.
</details>

<details>
<summary>6. Em que ordem você coleta evidências de um servidor Windows comprometido que ainda está ligado?</summary>

Pela ordem de volatilidade (RFC 3227): memória RAM e estado de rede (conexões, processos) primeiro; depois artefatos de disco (ou imagem completa); por fim, logs que já estão centralizados e backups. Calcule o hash de cada evidência e registre a cadeia de custódia. Evite desligar o host antes de coletar a memória.
</details>

<details>
<summary>7. O que é DCSync e qual evento ajuda a detectá-lo?</summary>

Uma conta com direitos de replicação do domínio usa o protocolo DRSUAPI, como se fosse um controlador de domínio, para obter hashes de senha (inclusive da `krbtgt`). Detecção: evento 4662 com os GUIDs de replicação (`1131f6aa-...` e `1131f6ad-...`) vindo de uma conta que não é DC, ou tráfego DRSUAPI saindo de um host que não é DC.
</details>

<details>
<summary>8. Uma regra de "PowerShell codificado" dispara 300 vezes por dia, quase tudo do agente de gerenciamento. Como você ajusta?</summary>

Crie uma exceção específica: processo pai = binário do agente, caminho e assinatura esperados, conta de serviço do agente e, se possível, o padrão do comando. Não exclua `powershell.exe` de forma genérica. Documente a exceção (quem, por quê, revisão em X meses) e compare o volume de alertas antes e depois.
</details>

<details>
<summary>9. "Não encontramos evidência de exfiltração." Quando essa frase é honesta e quando é enganosa?</summary>

É honesta quando havia telemetria capaz de mostrar a exfiltração (proxy, firewall com volume, logs de nuvem) e ela foi analisada. É enganosa quando essa telemetria não existia: nesse caso, o correto é dizer que não é possível determinar se houve exfiltração por falta de logs.
</details>

<details>
<summary>10. O que você procura nos logs de auditoria para identificar um BEC (comprometimento de e-mail corporativo) no Microsoft 365?</summary>

Logon suspeito (país/ASN incomum, viagem impossível, sucesso após falhas), novo método de MFA, criação de regras de caixa de correio (`New-InboxRule`/`Set-InboxRule`) que encaminham, movem ou apagam mensagens, consentimento a aplicativos OAuth e `MailItemsAccessed` para dimensionar o que foi lido.
</details>

Revise conforme a pergunta: 1, 2 e 7 em [Active Directory](/fundamentos/active-directory/); 3 em [Vulnerabilidades](/ameacas/vulnerabilidades/); 4 em [Casos reais](/ameacas/casos-reais/); 5 em [Linguagens de consulta](/deteccao/linguagens-de-consulta/); 6 em [Metodologia de investigação](/investigacao/metodologia/); 8 em [Engenharia de detecção](/deteccao/engenharia-de-deteccao/); 9 em [Raciocínio analítico e vieses](/investigacao/raciocinio-e-vieses/); 10 em [Segurança em nuvem](/nuvem-automacao/nuvem/).

## Exercício prático

Pegue um alerta real já encerrado no seu SOC (ou um caso do [The DFIR Report](https://thedfirreport.com/)) e escreva, em uma página: hipóteses consideradas, evidências usadas, conclusão com nível de confiança e uma melhoria proposta (regra, tuning ou log que faltou). Peça para um analista sênior avaliar com esta rubrica:

| Critério | 0 | 1 | 2 |
|---|---|---|---|
| Hipóteses | Uma só | Duas, sem diferenciação | Concorrentes, com evidências que as diferenciam |
| Evidências | Afirmações sem fonte | Fontes citadas | Fontes citadas, com limitações reconhecidas |
| Conclusão | Vaga | Clara | Clara e com nível de confiança |
| Melhoria | Nenhuma | Genérica | Acionável e específica |

## Fontes

- NIST. [NICE Framework (SP 800-181 Rev. 1)](https://csrc.nist.gov/pubs/sp/800/181/r1/final), 2020.
- As fontes de cada resposta estão nos capítulos indicados.
