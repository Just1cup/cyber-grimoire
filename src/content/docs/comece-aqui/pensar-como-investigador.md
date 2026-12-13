---
title: Pensar como investigador
description: "Antes de qualquer ferramenta, um jeito de pensar: separar fato de hipótese, saber o que uma evidência prova e o que não prova, fazer as perguntas certas e dizer com honestidade quanta certeza você tem."
nivel: fundamental
prerequisitos:
  - comece-aqui/hanabi-pay
sidebar:
  order: 4
---

**Em poucas palavras:** quem trabalha com defesa passa o dia olhando registros e decidindo o que eles significam. A ferramenta mostra **o que foi registrado**. Quem decide **o que aconteceu** é você. Este capítulo ensina o raciocínio que vai acompanhar todo o livro: separar o que você **observou** do que você **supõe**, procurar explicações alternativas, saber o que está faltando e dizer quanta certeza você tem. Não exige nenhum conhecimento técnico.

## O problema: dados não falam sozinhos

Um alarme de carro dispara na rua. O que aconteceu?

Pode ser um ladrão. Pode ser um gato que pulou no capô. Pode ser um caminhão que passou e fez o carro tremer. Pode ser o próprio dono, que apertou o botão errado da chave. O **fato** é um só: o alarme disparou. As **explicações** são várias, e escolher uma sem olhar mais nada é chutar.

Na segurança é igual. Um alerta dizendo "possível ataque de força bruta" é um alarme de carro: avisa que algo **parecido** com um ataque aconteceu. Ele não diz se foi um ataque, um usuário que esqueceu a senha ou um sistema configurado com a senha antiga. O trabalho do analista começa exatamente onde o alerta termina.

Esse jeito de pensar existe muito antes da computação. Médicos chamam de diagnóstico diferencial, ou seja, listar as doenças que explicam os sintomas e fazer exames que separem uma da outra. Detetives, cientistas e analistas de inteligência fazem o mesmo. O grimório aplica esse método aos registros dos computadores.

## As peças do raciocínio

Seis palavras parecem sinônimas, mas não são. Usá-las com cuidado é metade do trabalho.

| Termo | O que é | Exemplo no carro | Exemplo na Hanabi Pay |
|---|---|---|---|
| **Observação** (ou fato observado) | Algo que está registrado e que você pode mostrar para outra pessoa | "O alarme tocou às 2h14." | "O registro mostra 40 tentativas de login falhas na conta `marina.costa` entre 2h10 e 2h12." |
| **Indicador** | Uma observação que **costuma** estar associada a uma atividade, maliciosa ou não | "Vidro quebrado costuma indicar arrombamento." | "Muitas falhas de login seguidas costumam indicar adivinhação de senha." |
| **Hipótese** | Uma explicação possível, ainda não comprovada, que pode ser testada | "Alguém tentou arrombar o carro." | "Alguém de fora está tentando adivinhar a senha da Marina." |
| **Evidência** | Uma observação usada para **apoiar ou enfraquecer** uma hipótese | "A câmera da rua mostra uma pessoa mexendo na porta." | "As tentativas vieram de um endereço da internet, e não do computador da Marina." |
| **Conclusão** | A hipótese que sobreviveu aos testes, com o nível de confiança declarado | "Houve tentativa de arrombamento (alta confiança)." | "Houve tentativa externa de adivinhar a senha, sem sucesso (alta confiança)." |
| **Confiança** | Quanto as evidências sustentam a conclusão | Câmera = alta; só o alarme = baixa | Ver [Dizer quanta certeza você tem](#dizer-quanta-certeza-você-tem) |

Dois cuidados:

- **Indicador não é prova.** Vidro quebrado também acontece quando uma pedra voa de um cortador de grama. Um indicador aponta onde olhar, não o que concluir.
- **A mesma observação pode ser evidência a favor e contra hipóteses diferentes.** "As tentativas vieram do computador da Marina" enfraquece a hipótese de ataque externo e fortalece outras: ela esqueceu a senha, ou um programa no computador dela está com a senha antiga salva, ou o computador dela foi invadido.

## As perguntas do investigador

Diante de qualquer registro, alerta ou situação, percorra estas perguntas. Você vai vê-las aplicadas em todos os capítulos.

1. **O que aconteceu, exatamente?** Descreva só o que está registrado, sem interpretar. "Às 2h14, o computador X conectou ao endereço Y na porta Z." Não "o computador X foi invadido".
2. **Como aconteceu?** Que programa, que conta, que caminho técnico tornou aquilo possível?
3. **Por que poderia ter acontecido?** Liste **todas** as explicações plausíveis, inclusive as entediantes.
4. **Isso é esperado neste ambiente?** É normal para essa pessoa, esse computador, esse horário? (Aqui entra conhecer a [Hanabi Pay](/comece-aqui/hanabi-pay/).)
5. **Que evidência sustenta cada explicação?** E que evidência a derrubaria?
6. **O que está faltando?** Que informação você ainda não tem e que mudaria a conclusão?
7. **Onde encontrar mais informação?** Que outro registro, outra máquina ou outra pessoa pode responder à pergunta anterior?
8. **Existe relação de causa?** Um evento causou o outro ou só aconteceram perto no tempo?
9. **Quanta certeza eu tenho?** E o que faria essa certeza mudar?

:::tip[A pergunta mais útil]
"**Se isso não fosse um ataque, o que eu esperaria ver? E se fosse?**" Quando as duas respostas são iguais, a observação não ajuda a decidir, e você precisa de outra.
:::

## Um exemplo do começo ao fim

Vamos aplicar o método a uma situação sem nenhum termo técnico.

**A situação:** na segunda de manhã, a porta da sala do financeiro da Hanabi Pay está destrancada. Ela deveria ter sido trancada na sexta à noite.

**1. O que aconteceu, exatamente?** A porta estava destrancada às 8h de segunda. Só isso. Ainda não sabemos quando foi destrancada, nem por quem.

**2 e 3. Explicações possíveis:**

| Hipótese | O que esperaríamos ver se fosse verdade | O que a derrubaria |
|---|---|---|
| A. Ninguém trancou na sexta | O registro do crachá mostra a última saída na sexta sem uso da chave; nada fora do lugar | A porta ter sido trancada e reaberta depois |
| B. Alguém da equipe veio no fim de semana | Entrada de um crachá da equipe no sábado ou domingo | Nenhum crachá registrado no fim de semana |
| C. Alguém não autorizado entrou | Fechadura danificada, objetos mexidos, entrada sem crachá ou crachá de outro setor | Tudo intacto e um crachá legítimo explicando a entrada |

**4. É esperado?** Já aconteceu de esquecerem a porta? Alguém costuma vir aos sábados no fechamento do mês?

**5 a 7. Evidências e lacunas:** o sistema de crachás mostra que a Marina entrou no sábado às 10h e saiu às 13h. A fechadura está intacta e nada sumiu. Falta saber se a Marina se lembra de ter deixado a porta aberta. Fonte: perguntar a ela.

**8. Causa:** a entrada da Marina explica a porta aberta **se** ela não trancou ao sair. Estar no prédio no sábado não prova que foi ela quem deixou a porta aberta.

**9. Conclusão e confiança:** "Provavelmente a porta ficou destrancada depois da visita da Marina no sábado (hipótese B). Não há sinal de entrada não autorizada. Confiança **moderada**: falta confirmar com ela."

Percebeu que a conclusão diz **o que sabemos, o que supomos e o que falta**? É esse formato que vamos usar com logs, pacotes e alertas.

## O que um registro prova e o que não prova

Os computadores registram eventos com precisão de milissegundos, e isso dá uma falsa sensação de certeza. Todo registro tem limites:

- **Ele mostra o que o sistema viu, não o que a pessoa quis fazer.** Um registro de "login bem-sucedido da Marina" prova que alguém usou a senha da Marina, não que foi a Marina.
- **Ausência de registro não é ausência de fato.** "Não encontramos sinal de roubo de dados" é muito diferente de "não houve roubo de dados", principalmente se ninguém registrava o tráfego de saída. A ausência só significa algo **se o registro existiria caso o fato tivesse acontecido**.
- **Registros podem estar errados ou incompletos.** O relógio do computador pode estar atrasado. O sistema pode ter parado de gravar. O programa que organiza os campos pode ter lido o campo errado.
- **Perto no tempo não é causa.** Dois eventos no mesmo minuto podem não ter nada a ver um com o outro.
- **Um bloqueio não é uma invasão, e uma permissão não é um ataque bem-sucedido.** Um firewall que bloqueou uma conexão mostra que alguém **tentou**, não que alguém entrou. Um firewall que permitiu uma conexão mostra que ela aconteceu, não o que foi feito dentro dela. O capítulo [Logs, eventos e telemetria](/logs/logs-e-telemetria/) desmonta um exemplo assim campo por campo.

## Dizer quanta certeza você tem

Toda conclusão vem acompanhada do nível de confiança. Isso protege quem decide, que vai agir com base no que você escreveu, e protege você, porque deixa claro o que ainda era incerto.

| Expressão | Quando usar |
|---|---|
| **Confirmado** | Há evidência direta e verificada, de mais de uma fonte quando possível. |
| **Provável** | As evidências apontam numa direção e nenhuma importante aponta contra, mas falta confirmação direta. |
| **Possível** | A explicação é compatível com as evidências, mas outras também são. |
| **Improvável** | Há evidência contrária relevante. |
| **Descartado** | Há evidência que torna a explicação incompatível com os fatos. |

Escreva também **o que mudaria a sua avaliação**: "Se os registros de saída do proxy mostrarem envio de arquivos grandes para esse endereço, a hipótese de vazamento passa de possível para provável."

## Armadilhas do raciocínio

O cérebro humano pega atalhos, e alguns deles atrapalham investigações. Os principais, que o capítulo [Raciocínio e vieses](/investigacao/raciocinio-e-vieses/) aprofunda com técnicas formais:

- **Confirmação:** depois de formar uma ideia, procurar só o que a confirma. Antídoto: procurar ativamente o que a derrubaria.
- **Ancoragem:** deixar que a primeira informação (o título do alerta, a opinião de alguém) defina toda a investigação. Antídoto: voltar aos dados brutos.
- **"Sempre é falso positivo":** depois de cem alertas iguais e inofensivos, fechar o centésimo primeiro sem olhar. Antídoto: olhar a evidência de cada caso e corrigir a regra que gera tanto ruído.

## Para quem já tem experiência

As perguntas deste capítulo são uma versão simplificada de métodos formais usados em análise de inteligência e resposta a incidentes:

- **Análise de Hipóteses Concorrentes** (ACH), de Richards Heuer, transforma o quadro de hipóteses do exemplo numa matriz que dá peso às evidências **contrárias**.
- **Linguagem de probabilidade estimativa:** a comunidade de inteligência dos EUA padroniza termos como "provável" e "quase certo", com faixas de probabilidade, na diretiva ICD 203 do ODNI.
- O **NIST SP 800-61** trata a análise como uma fase do ciclo de resposta a incidentes, e não como um passo isolado.

Os três aparecem em [Metodologia de investigação](/investigacao/metodologia/) e [Raciocínio e vieses](/investigacao/raciocinio-e-vieses/).

## Exercícios

1. Classifique cada frase como observação, hipótese ou conclusão:
   a) "A conta `svc_backup` fez logon em 12 servidores às 3h."
   b) "Um atacante roubou a senha da `svc_backup`."
   c) "O backup da madrugada usou a conta `svc_backup`, como faz toda noite (confirmado com a equipe de infraestrutura)."
2. Um colega escreve: "Não há evidência de que o atacante acessou o servidor de arquivos, então ele não acessou." O que você perguntaria antes de aceitar essa frase?
3. Para a observação "a estação da Marina conectou a um endereço da internet às 2h14", liste três hipóteses e, para cada uma, uma evidência que a enfraqueceria.

<details>
<summary>Respostas comentadas</summary>

1. a) **Observação:** está registrada e não interpreta nada. b) **Hipótese:** é uma explicação possível para (a), que precisa ser testada. c) **Conclusão:** uma explicação confirmada por uma fonte independente. Se essa equipe disser que o backup roda às 3h em 12 servidores, a observação (a) deixa de ser suspeita.
2. "Esse servidor registra acessos? Esses registros chegam ao SIEM? Eles cobrem o período do incidente?" Se o servidor não registrava acessos, a ausência de evidência não diz nada.
3. Exemplos: **atualização automática de um programa** (enfraquecida se o endereço não pertencer a nenhum fornecedor de software conhecido); **a Marina trabalhando de madrugada** (enfraquecida se não houver nenhum login dela nesse horário); **um programa malicioso se comunicando com o atacante** (enfraquecida se a conexão foi única, nunca se repetiu, e o programa que a abriu é legítimo e assinado).

</details>

## Fontes

- NIST. [SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management](https://csrc.nist.gov/pubs/sp/800/61/r3/final), 2025.
- Heuer, Richards J. [Psychology of Intelligence Analysis](https://www.cia.gov/resources/csi/books-monographs/psychology-of-intelligence-analysis-2/). CIA Center for the Study of Intelligence, 1999.
- ODNI. [Intelligence Community Directive 203: Analytic Standards](https://www.dni.gov/files/documents/ICD/ICD-203.pdf), 2015.
