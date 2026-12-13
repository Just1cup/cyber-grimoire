---
title: Segurança em nuvem e ambientes modernos
description: "O que muda quando os servidores são de outra empresa: modelos de serviço, responsabilidade compartilhada, plano de controle e de dados, identidades e políticas. Onde ficam os registros na AWS, no Azure, no Google Cloud, no Microsoft 365 e no Kubernetes, um evento do CloudTrail desmontado campo a campo, o caso HP-03 investigado do alerta à contenção, e os ataques mais comuns a containers, pipelines de CI/CD e SaaS."
nivel: avancado
prerequisitos:
  - fundamentos/identidade-e-autenticacao
  - logs/logs-e-telemetria
  - nuvem-automacao/automacao
sidebar:
  order: 3
---

**Em poucas palavras:** "nuvem" é usar computadores, armazenamento e serviços de outra empresa (Amazon, Microsoft, Google), pagando pelo uso, e controlar tudo por uma **API**. Isso muda a segurança de três jeitos. Primeiro, parte da proteção passa a ser do provedor, e parte continua sua, e a fronteira entre as duas precisa estar clara. Segundo, quase toda ação vira um pedido de API **registrado**, o que é ótimo para a investigação, se os registros estiverem ligados. Terceiro, quem tem a credencial certa controla tudo, de qualquer lugar do mundo: na nuvem, identidade é o perímetro. Este capítulo explica esses conceitos, mostra onde ficam os registros em cada provedor e investiga o caso HP-03 da Hanabi Pay.

Na nuvem, **identidade é o novo perímetro**: a maioria dos incidentes começa com credencial ou token roubado e com permissões excessivas, não com exploração de servidor.

## Os conceitos

### Modelos de serviço

| Modelo | O que o provedor entrega | O que fica com o cliente | Exemplo na Hanabi Pay |
|---|---|---|---|
| **IaaS** (_Infrastructure as a Service_) | Máquinas virtuais, rede, discos | Sistema operacional, correções, aplicações, dados, acessos | Servidores de teste em máquinas EC2 |
| **PaaS** (_Platform as a Service_) | Plataforma pronta: banco de dados gerenciado, funções, armazenamento | Configuração, aplicações, dados, acessos | O bucket S3 `hanabi-relatorios-prod` |
| **SaaS** (_Software as a Service_) | O software pronto, acessado pelo navegador | Configuração, usuários, dados | Microsoft 365 |

### Responsabilidade compartilhada

O provedor protege a **nuvem** (os data centers, o hardware, a rede física, o software de virtualização); o cliente protege o que coloca **na nuvem** (dados, contas, configurações). Quanto mais "pronto" o serviço, mais responsabilidades ficam com o provedor, mas **dados, identidades e configuração são sempre do cliente**.

Quase todos os incidentes em nuvem caem do lado do cliente: credenciais vazadas, permissões amplas demais, armazenamento aberto, registros desligados. A Amazon não deixou o bucket da Hanabi Pay público; alguém com uma credencial da Hanabi Pay deixou.

### Plano de controle e plano de dados

- **Plano de controle** (_control plane_): as ações de **administração**: criar uma máquina, mudar uma permissão, apagar um bucket, desligar um log. Todas passam pela API do provedor e são registradas nos logs de auditoria, em geral **por padrão**.
- **Plano de dados** (_data plane_): o **uso** dos recursos: ler um arquivo do bucket, consultar o banco de dados. Muitas vezes **não** é registrado por padrão, porque o volume é enorme e o registro é cobrado à parte.

Essa diferença é uma das maiores armadilhas na investigação em nuvem: é comum descobrir **que** um bucket ficou público (plano de controle) e não conseguir saber **quais arquivos** foram baixados (plano de dados), porque o registro de dados não estava ligado.

### Identidades e políticas

Na AWS, quem faz pedidos à API são **usuários IAM** (com senha e chaves de acesso de longa duração), **papéis** (_roles_, assumidos temporariamente por pessoas, serviços ou máquinas, com credenciais que expiram) e a conta **root** (dona da conta, com poder total). O que cada um pode fazer é definido por **políticas** em JSON:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject"],
    "Resource": "arn:aws:s3:::hanabi-relatorios-prod/*"
  }]
}
```

| Campo | Significado |
|---|---|
| `Version` | A versão da linguagem de políticas (essa data é fixa, não é a data da política) |
| `Effect` | `Allow` (permitir) ou `Deny` (negar). Um `Deny` explícito vence qualquer `Allow` |
| `Action` | As operações da API: aqui, só gravar objetos no S3 |
| `Resource` | Sobre o quê: os objetos do bucket. **ARN** (_Amazon Resource Name_) é o identificador único de um recurso na AWS |

Essa política, de **menor privilégio**, permite ao processo de geração de relatórios só **gravar** arquivos no bucket. Se a conta `deploy-relatorios` da Hanabi Pay tivesse só essa permissão, o caso HP-03 não teria acontecido. Ela tinha `s3:*` (todas as ações do S3), herdada de um teste antigo.

Credenciais **temporárias** (papéis, federação com o Entra ID, OIDC em pipelines) são muito mais seguras que chaves de acesso de longa duração: uma chave vazada de um papel expira em horas; uma chave de usuário IAM vale até alguém revogá-la.

## Os três grandes provedores

| | AWS | Azure | GCP |
|---|---|---|---|
| Log de auditoria do plano de controle | CloudTrail | Activity Log | Cloud Audit Logs (Admin Activity sempre ativo; Data Access precisa ser habilitado) |
| Detecção nativa | GuardDuty | Microsoft Defender for Cloud | Security Command Center |
| Postura e agregação | Security Hub, Config | Defender for Cloud (CSPM), Azure Policy | Security Command Center |
| Identidade | IAM, IAM Identity Center | Microsoft Entra ID | Cloud IAM |
| Logs de rede | VPC Flow Logs | NSG/VNet Flow Logs | VPC Flow Logs |

**CSPM** (_Cloud Security Posture Management_) são ferramentas que verificam continuamente as configurações da nuvem contra boas práticas (buckets públicos, contas sem MFA, logs desligados). **CNAPP** (_Cloud-Native Application Protection Platform_) junta CSPM, proteção de cargas de trabalho e de identidades numa plataforma só.

### Eventos para vigiar

- **AWS:** uso da conta root; `ConsoleLogin` sem MFA; `CreateAccessKey` e `CreateUser` inesperados; `StopLogging`/`DeleteTrail` (desligar a auditoria); `PutBucketPolicy`/`PutBucketAcl` tornando buckets públicos; `AttachUserPolicy` com `AdministratorAccess`; picos de `GetSecretValue`.
- **Azure / Entra ID:** atribuição de funções privilegiadas; consentimento a aplicações OAuth; credenciais adicionadas a service principals; novo método de MFA; alteração de acesso condicional; domínio federado novo.
- **GCP:** `SetIamPolicy`; criação de chave de service account; desativação de logs.

## Um evento do CloudTrail, campo a campo

O **CloudTrail** registra os pedidos à API da AWS em JSON. Este é o evento central do caso HP-03 *(fictício e simplificado; `111122223333` é o número de conta usado nos exemplos da documentação da AWS)*:

```json
{
  "eventTime": "2026-12-10T18:22:41Z",
  "eventSource": "s3.amazonaws.com",
  "eventName": "PutBucketPolicy",
  "awsRegion": "sa-east-1",
  "sourceIPAddress": "203.0.113.90",
  "userAgent": "aws-cli/2.17.0 Python/3.11.6 Linux/6.1.0",
  "userIdentity": {
    "type": "IAMUser",
    "arn": "arn:aws:iam::111122223333:user/deploy-relatorios",
    "accountId": "111122223333",
    "userName": "deploy-relatorios"
  },
  "requestParameters": {
    "bucketName": "hanabi-relatorios-prod",
    "bucketPolicy": {
      "Statement": [{ "Effect": "Allow", "Principal": "*",
                      "Action": "s3:GetObject",
                      "Resource": "arn:aws:s3:::hanabi-relatorios-prod/*" }]
    }
  },
  "errorCode": null
}
```

| Campo | Valor | O que diz |
|---|---|---|
| `eventTime` | `2026-12-10T18:22:41Z` | Quando, em UTC |
| `eventSource` e `eventName` | `s3.amazonaws.com`, `PutBucketPolicy` | O serviço e a ação: definir a política de acesso de um bucket |
| `awsRegion` | `sa-east-1` | A região: São Paulo |
| `sourceIPAddress` | `203.0.113.90` | De onde veio o pedido. A Hanabi Pay sai para a internet por `198.51.100.10`, e o processo legítimo roda numa máquina da AWS: este IP não é nenhum dos dois |
| `userAgent` | `aws-cli/2.17.0 ... Linux` | A ferramenta usada: a linha de comando da AWS. O processo legítimo usa a biblioteca do Python, com outro User-Agent |
| `userIdentity` | Usuário IAM `deploy-relatorios` | **Qual credencial** fez o pedido, e não necessariamente qual pessoa |
| `requestParameters.bucketPolicy` | `"Principal": "*"` com `s3:GetObject` | A nova política permite a **qualquer pessoa** (`*`) ler qualquer objeto do bucket |
| `errorCode` | `null` | O pedido **deu certo**. Um pedido negado traria `AccessDenied` |

**Reconstrução em palavras:** em 10/12/2026 às 18h22 UTC, alguém usando a credencial do usuário IAM `deploy-relatorios`, a partir do IP `203.0.113.90` e com a linha de comando da AWS, alterou a política do bucket `hanabi-relatorios-prod` para permitir leitura pública de todos os objetos, com sucesso.

**O que não se pode concluir só com este evento:** que alguém baixou os arquivos (isso é plano de dados), nem quem é a pessoa por trás da credencial.

## O caso HP-03, do alerta à contenção

*(Cenário fictício.)*

**O alerta.** Às 18h23 UTC de 10/12, o GuardDuty gera dois achados para o bucket `hanabi-relatorios-prod`: `Policy:S3/BucketBlockPublicAccessDisabled` (o bloqueio de acesso público foi desligado) e `Policy:S3/BucketAnonymousAccessGranted` (o bucket passou a permitir acesso anônimo). Os achados chegam ao SIEM, e Júlia Andrade (N1) faz a triagem.

**Verificar o estado atual** (com uma conta de leitura da equipe de segurança):

```bash
aws s3api get-bucket-policy-status --bucket hanabi-relatorios-prod
```

```json
{ "PolicyStatus": { "IsPublic": true } }
```

`aws` é a linha de comando da AWS; `s3api` é o grupo de comandos de baixo nível do S3; `get-bucket-policy-status` pergunta se a política atual torna o bucket público. Resposta: sim, **agora**.

**Reconstruir a sequência** no plano de controle:

```bash
aws cloudtrail lookup-events --region sa-east-1 \
  --lookup-attributes AttributeKey=Username,AttributeValue=deploy-relatorios \
  --start-time 2026-12-10T00:00:00Z --end-time 2026-12-11T00:00:00Z
```

| Parte | Significado |
|---|---|
| `cloudtrail lookup-events` | Busca eventos de gerenciamento (plano de controle) dos últimos 90 dias |
| `--region sa-east-1` | Na região de São Paulo. Eventos de cada região são consultados separadamente |
| `--lookup-attributes AttributeKey=Username,AttributeValue=deploy-relatorios` | Só os pedidos feitos por esse usuário. A busca aceita um atributo por vez |
| `--start-time` e `--end-time` | O período |
| `\` no fim da linha | Continua o comando na linha seguinte, só para facilitar a leitura |

A resposta, resumida numa linha do tempo:

| UTC (10/12/2026) | Evento | Origem | Interpretação |
|---|---|---|---|
| 18:19:05 | `ListBuckets` | `203.0.113.90`, aws-cli | Alguém lista os buckets da conta: reconhecimento |
| 18:20:30 | `GetBucketPolicy` em `hanabi-relatorios-prod` | `203.0.113.90` | Olha a política atual |
| 18:21:12 | `DeletePublicAccessBlock` | `203.0.113.90` | Desliga a proteção que impedia tornar o bucket público |
| 18:22:41 | `PutBucketPolicy` com `Principal: "*"` | `203.0.113.90` | Torna o bucket público |
| 18:23 | Achados do GuardDuty | — | Alerta |

**O plano de dados.** A Hanabi Pay tinha ligado os **eventos de dados** do CloudTrail para esse bucket, por guardar dados financeiros. A busca por `GetObject` no SIEM mostra **312 downloads** entre 18h26 e 18h41, feitos **sem credencial** (acesso anônimo, permitido pela nova política), a partir de `192.0.2.150`, um IP de um provedor de servidores alugados. Sem esses eventos de dados, a investigação saberia que o bucket ficou público por um tempo, mas não se alguém de fato baixou algo, nem o quê.

**Contenção, às 18h44:**

```bash
aws s3api put-public-access-block --bucket hanabi-relatorios-prod \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws iam update-access-key --user-name deploy-relatorios --access-key-id <ID-da-chave> --status Inactive
```

O primeiro comando religa as quatro proteções contra acesso público do bucket, o que bloqueia o acesso anônimo imediatamente, mesmo antes de corrigir a política. O segundo **desativa** (sem apagar, para preservar a evidência) a chave de acesso usada pelo atacante. Depois, a equipe restaura a política anterior e verifica tudo o que a mesma chave fez em **todas** as regiões nos últimos 90 dias.

**De onde veio a chave?** A investigação encontra a chave de acesso de `deploy-relatorios` num script publicado, três dias antes, no repositório **público** de um fornecedor que mantinha a geração dos relatórios. Robôs varrem repositórios públicos atrás de chaves da AWS o tempo todo; há registros de chaves exploradas minutos depois da publicação.

**Impacto e comunicação.** Os 312 arquivos eram relatórios de transações com dados pessoais de clientes. Com a lista exata dos objetos baixados (graças aos eventos de dados), a Hanabi Pay consegue dimensionar quem foi afetado e cumprir a comunicação à ANPD no prazo ([Metodologia de investigação](/investigacao/metodologia/#obrigações-de-comunicação-no-brasil)).

**Causa raiz e recomendações.** Causa imediata: chave de acesso de longa duração publicada num repositório público. Contribuintes: permissão `s3:*` muito acima do necessário; a conta não exigia que pedidos viessem das máquinas da Hanabi Pay; o bloqueio de acesso público estava configurado no bucket, mas não na conta inteira. Sistêmica: fornecedores recebiam chaves de usuário IAM em vez de acesso temporário e auditado. Recomendações: substituir a chave por um **papel** assumido pela máquina que gera os relatórios; política de menor privilégio; bloqueio de acesso público no nível da **conta**; varredura de segredos nos repositórios de fornecedores.

## Microsoft 365

- **Purview Audit** (Unified Audit Log) e, no Sentinel, as tabelas `OfficeActivity` e `CloudAppEvents`.
- Cenário clássico de **comprometimento de e-mail corporativo (BEC)**: logon suspeito → `New-InboxRule` encaminhando ou apagando e-mails → fraude de pagamento. É o caso **HP-01**, cuja linha do tempo está em [Do log ao alerta](/logs/do-log-ao-alerta/).
- `MailItemsAccessed` (disponível conforme o licenciamento) mostra quais mensagens foram lidas: essencial para dimensionar vazamentos.

## Kubernetes e containers

Um **container** é um pacote com uma aplicação e tudo de que ela precisa para rodar, isolado das outras aplicações, mas compartilhando o núcleo do sistema operacional. O **Kubernetes** é o sistema que gerencia centenas ou milhares de containers em vários servidores, decidindo onde cada um roda. Um **pod** é a menor unidade do Kubernetes: um ou mais containers que rodam juntos.

- **Audit logs do kube-apiserver** são a fonte principal. Nos serviços gerenciados (EKS, AKS, GKE), ative-os explicitamente.
- Vigie: `exec` em pods (`pods/exec`), pods privilegiados ou com `hostPath`, novos `ClusterRoleBinding` para `cluster-admin`, leitura de `secrets` por contas inesperadas e acesso anônimo à API.
- **Prevenção:** RBAC mínimo, NetworkPolicies, Pod Security Admission, imagens assinadas e escaneadas (Trivy, Grype).
- **Detecção em runtime:** Falco, Defender for Containers, GuardDuty (EKS Protection e Runtime Monitoring), Tetragon.

Por que esses eventos importam: um `exec` num pod é alguém abrindo um shell dentro de um container em produção (o equivalente a um login interativo num servidor); um pod **privilegiado** ou com `hostPath` (acesso a pastas do servidor) permite escapar do isolamento e controlar o servidor inteiro; um `ClusterRoleBinding` para `cluster-admin` dá poder total sobre o cluster.

## CI/CD e cadeia de suprimentos

**CI/CD** (_Continuous Integration / Continuous Delivery_, "integração e entrega contínuas") são os sistemas que, a cada mudança no código, compilam, testam e publicam o software automaticamente. Para fazer isso, eles têm credenciais de produção.

- Pipelines têm acesso a segredos e à produção: são alvos valiosos.
- Monitore os logs de auditoria da plataforma (GitHub, GitLab, Jenkins), segredos expostos em logs de build e mudanças nos workflows.
- **Boas práticas:** fixar actions de terceiros pelo hash do commit, credenciais de curta duração (OIDC) no lugar de chaves estáticas, cuidado com `pull_request_target` no GitHub Actions, SCA (Dependabot, Snyk, Trivy) e escaneamento de segredos.
- **Caso real:** em março de 2025, a action `tj-actions/changed-files` foi comprometida (CVE-2025-30066) e passou a imprimir segredos nos logs de build de milhares de repositórios. Quem fixava a action pelo hash do commit não foi afetado.

**SCA** (_Software Composition Analysis_) é a verificação das bibliotecas de terceiros usadas por um projeto em busca de versões com vulnerabilidades conhecidas: a lição do Log4Shell em [Casos reais](/ameacas/casos-reais/). Fixar uma dependência **pelo hash** do commit, e não por uma etiqueta como `v4`, garante que o código executado é exatamente o que foi revisado, porque etiquetas podem ser movidas para outro commit por quem controla o repositório.

## SaaS

| Serviço | Fonte de log |
|---|---|
| Google Workspace | Admin console / Reports API |
| Salesforce | Setup Audit Trail, Event Monitoring |
| Slack | Audit Logs API (planos Enterprise) |
| Okta | System Log API |
| GitHub | Audit log da organização/enterprise |

Integre essas fontes ao SIEM, exija SSO com MFA e revise periodicamente as integrações OAuth e os escopos concedidos a aplicativos de terceiros.

## Exercícios

1. No modelo de responsabilidade compartilhada, de quem era a responsabilidade pelo bucket público do caso HP-03? Por quê?
2. Qual a diferença entre plano de controle e plano de dados? Por que ela foi decisiva no HP-03?
3. No evento do CloudTrail, quais campos mostram que o pedido provavelmente não veio do processo legítimo?
4. Por que a equipe **desativou** a chave em vez de apagá-la?
5. Reescreva a política do usuário `deploy-relatorios` com menor privilégio, sabendo que o processo só precisa gravar relatórios novos no bucket.
6. Um alerta mostra `StopLogging` no CloudTrail às 2h, feito por um papel administrativo. Por que isso deve ser tratado como alta prioridade?

<details>
<summary>Respostas comentadas</summary>

1. Da **Hanabi Pay**. Configuração de acesso, credenciais e dados são sempre responsabilidade do cliente. A AWS forneceu as proteções (o bloqueio de acesso público, o GuardDuty, o CloudTrail); quem tinha a credencial da Hanabi Pay as desligou.
2. O plano de controle são as ações de administração (mudar a política do bucket), registradas por padrão; o plano de dados é o uso (baixar os arquivos), muitas vezes não registrado por padrão. No HP-03, os eventos de dados estavam ligados, e por isso foi possível saber que 312 arquivos foram baixados e quais. Sem eles, só se saberia que o bucket ficou público.
3. `sourceIPAddress` (`203.0.113.90`, que não é da Hanabi Pay nem da AWS) e `userAgent` (a linha de comando da AWS num Linux, diferente da biblioteca usada pelo processo legítimo). Também o próprio `eventName`: o processo de relatórios nunca altera políticas.
4. Para **preservar a evidência**: a chave desativada continua existindo, com o seu identificador, o que permite correlacionar todos os eventos feitos com ela e demonstrar a sequência. Desativar já impede o uso. Depois da investigação, ela pode ser apagada.
5. `{"Version": "2012-10-17", "Statement": [{"Effect": "Allow", "Action": ["s3:PutObject"], "Resource": "arn:aws:s3:::hanabi-relatorios-prod/*"}]}`, idealmente atrelada a um **papel** da máquina que gera os relatórios, e não a um usuário IAM com chave de longa duração. Uma condição `aws:SourceVpc` ou `aws:SourceIp` restringiria ainda mais a origem dos pedidos.
6. Porque desligar a auditoria é uma técnica clássica de evasão (T1562.008): o atacante quer agir sem deixar registro. Mesmo que seja uma mudança legítima, às 2h e sem registro de mudança, é preciso confirmar imediatamente quem fez, religar o registro e verificar o que aconteceu depois.

</details>

## Fontes

- NIST. [SP 800-145: The NIST Definition of Cloud Computing](https://csrc.nist.gov/pubs/sp/800/145/final), 2011.
- AWS. [Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/), [CloudTrail record contents](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html), [Logging data events](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html), [Blocking public access to your Amazon S3 storage](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html), [GuardDuty S3 finding types](https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-s3.html), [IAM JSON policy reference](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies.html) e [AWS CLI: lookup-events](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/lookup-events.html).
- Microsoft Learn. [Azure Activity Log](https://learn.microsoft.com/azure/azure-monitor/platform/activity-log) e [Microsoft Purview Audit](https://learn.microsoft.com/purview/audit-solutions-overview).
- Google Cloud. [Cloud Audit Logs overview](https://cloud.google.com/logging/docs/audit).
- Kubernetes. [Auditing](https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/) e [Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/).
- CISA. [Supply Chain Compromise of Third-Party tj-actions/changed-files (CVE-2025-30066)](https://www.cisa.gov/news-events/alerts/2025/03/18/supply-chain-compromise-third-party-tj-actionschanged-files-cve-2025-30066-and-reviewdogaction).
- GitHub Docs. [Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions).
- MITRE ATT&CK. [Cloud Matrix](https://attack.mitre.org/matrices/enterprise/cloud/) e [T1562.008 Disable or Modify Cloud Logs](https://attack.mitre.org/techniques/T1562/008/).
