---
title: Segurança em nuvem e ambientes modernos
description: "Na nuvem, quase tudo é feito por API e fica registrado em logs de auditoria. Veja onde ficam esses registros na AWS, no Azure, no Google Cloud, no Microsoft 365 e no Kubernetes, e quais ataques são mais comuns em cada ambiente, incluindo pipelines de CI/CD e aplicações SaaS."
nivel: avancado
prerequisitos:
  - fundamentos/identidade-e-autenticacao
  - logs/logs-e-telemetria
sidebar:
  order: 3
---

Na nuvem, **identidade é o novo perímetro**: a maioria dos incidentes começa com credencial ou token roubado e com permissões excessivas, não com exploração de servidor.

## Os três grandes provedores

| | AWS | Azure | GCP |
|---|---|---|---|
| Log de auditoria do plano de controle | CloudTrail | Activity Log | Cloud Audit Logs (Admin Activity sempre ativo; Data Access precisa ser habilitado) |
| Detecção nativa | GuardDuty | Microsoft Defender for Cloud | Security Command Center |
| Postura e agregação | Security Hub, Config | Defender for Cloud (CSPM), Azure Policy | Security Command Center |
| Identidade | IAM, IAM Identity Center | Microsoft Entra ID | Cloud IAM |
| Logs de rede | VPC Flow Logs | NSG/VNet Flow Logs | VPC Flow Logs |

### Eventos para vigiar

- **AWS:** uso da conta root; `ConsoleLogin` sem MFA; `CreateAccessKey` e `CreateUser` inesperados; `StopLogging`/`DeleteTrail` (desligar a auditoria); `PutBucketPolicy`/`PutBucketAcl` tornando buckets públicos; `AttachUserPolicy` com `AdministratorAccess`; picos de `GetSecretValue`.
- **Azure / Entra ID:** atribuição de funções privilegiadas; consentimento a aplicações OAuth; credenciais adicionadas a service principals; novo método de MFA; alteração de acesso condicional; domínio federado novo.
- **GCP:** `SetIamPolicy`; criação de chave de service account; desativação de logs.

## Microsoft 365

- **Purview Audit** (Unified Audit Log) e, no Sentinel, as tabelas `OfficeActivity` e `CloudAppEvents`.
- Cenário clássico de **comprometimento de e-mail corporativo (BEC)**: logon suspeito → `New-InboxRule` encaminhando ou apagando e-mails → fraude de pagamento.
- `MailItemsAccessed` (disponível conforme o licenciamento) mostra quais mensagens foram lidas: essencial para dimensionar vazamentos.

## Kubernetes e containers

- **Audit logs do kube-apiserver** são a fonte principal. Nos serviços gerenciados (EKS, AKS, GKE), ative-os explicitamente.
- Vigie: `exec` em pods (`pods/exec`), pods privilegiados ou com `hostPath`, novos `ClusterRoleBinding` para `cluster-admin`, leitura de `secrets` por contas inesperadas e acesso anônimo à API.
- **Prevenção:** RBAC mínimo, NetworkPolicies, Pod Security Admission, imagens assinadas e escaneadas (Trivy, Grype).
- **Detecção em runtime:** Falco, Defender for Containers, GuardDuty (EKS Protection e Runtime Monitoring), Tetragon.

## CI/CD e cadeia de suprimentos

- Pipelines têm acesso a segredos e à produção: são alvos valiosos.
- Monitore os logs de auditoria da plataforma (GitHub, GitLab, Jenkins), segredos expostos em logs de build e mudanças nos workflows.
- **Boas práticas:** fixar actions de terceiros pelo hash do commit, credenciais de curta duração (OIDC) no lugar de chaves estáticas, cuidado com `pull_request_target` no GitHub Actions, SCA (Dependabot, Snyk, Trivy) e escaneamento de segredos.
- **Caso real:** em março de 2025, a action `tj-actions/changed-files` foi comprometida (CVE-2025-30066) e passou a imprimir segredos nos logs de build de milhares de repositórios. Quem fixava a action pelo hash do commit não foi afetado.

## SaaS

| Serviço | Fonte de log |
|---|---|
| Google Workspace | Admin console / Reports API |
| Salesforce | Setup Audit Trail, Event Monitoring |
| Slack | Audit Logs API (planos Enterprise) |
| Okta | System Log API |
| GitHub | Audit log da organização/enterprise |

Integre essas fontes ao SIEM, exija SSO com MFA e revise periodicamente as integrações OAuth e os escopos concedidos a aplicativos de terceiros.
