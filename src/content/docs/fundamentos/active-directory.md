---
title: Active Directory e identidade
description: "O Active Directory controla usuários, senhas e permissões na maioria das empresas que usam Windows, por isso é o alvo preferido dos atacantes. Veja como ele funciona (com Kerberos, NTLM, certificados e a versão em nuvem, o Entra ID), os abusos mais comuns e como detectá-los."
nivel: avancado
prerequisitos:
  - fundamentos/windows
  - fundamentos/criptografia
sidebar:
  order: 5
---

## Active Directory

O Active Directory Domain Services (AD DS) é o serviço de diretório da Microsoft para identidade corporativa: usuários, grupos, computadores, GPOs e relações de confiança. O **AD CS** (Active Directory Certificate Services) é a PKI interna. Na nuvem, o **Microsoft Entra ID** (antigo Azure AD) cuida de SSO, MFA e acesso condicional, e costuma ser sincronizado com o AD local.

Comprometer o AD é, na prática, comprometer a organização. Por isso identidade é a área em que o N2 mais precisa de profundidade.

## Kerberos

O KDC roda em cada controlador de domínio (DC) e usa a base do AD DS.

1. **AS-REQ / AS-REP:** o usuário se autentica e recebe um **TGT** (Ticket-Granting Ticket), cifrado com a chave da conta `krbtgt`. Evento **4768** no DC.
2. **TGS-REQ / TGS-REP:** com o TGT, o cliente pede um **ticket de serviço** para um SPN. O ticket é cifrado com a chave da conta do serviço. Evento **4769**.
3. **AP-REQ:** o cliente apresenta o ticket ao serviço, que o valida sem consultar o DC.

Kerberos oferece SSO e autenticação mútua. As fraquezas aparecem quando chaves de contas podem ser quebradas ou forjadas.

## NTLM

Protocolo legado de desafio e resposta. Em contas de domínio, o servidor repassa a validação ao DC (evento **4776**). Não oferece autenticação mútua e é vulnerável a **NTLM Relay** e **Pass-the-Hash**. Audite o uso de NTLM antes de restringi-lo via GPO, para não quebrar aplicações legadas.

## Abusos comuns e como detectá-los

| Técnica | ATT&CK | O que acontece | Como detectar |
|---|---|---|---|
| **Kerberoasting** | T1558.003 | Pedido de tickets de serviço para contas com SPN e quebra offline da senha | 4769 com `TicketEncryptionType` = `0x17` (RC4), serviço que não termina em `$`, muitos SPNs distintos pedidos pela mesma conta |
| **AS-REP Roasting** | T1558.004 | Contas sem pré-autenticação Kerberos devolvem material quebrável | 4768 com `PreAuthType` = 0; audite contas com "não exigir pré-autenticação" |
| **Golden Ticket** | T1558.001 | TGT forjado com o hash da `krbtgt` | Uso de TGS sem 4768 correspondente, tempo de vida fora da política, campos inconsistentes. Resposta: redefinir a senha da `krbtgt` **duas vezes** |
| **Silver Ticket** | T1558.002 | Ticket de serviço forjado com o hash da conta do serviço; nunca passa pelo DC | Difícil no DC; detecte no host do serviço (logons sem 4769 correspondente) |
| **Pass-the-Ticket** | T1550.003 | Reuso de ticket roubado | Ticket usado a partir de host diferente do emissor |
| **DCSync** | T1003.006 | Conta não-DC usa o protocolo de replicação do AD DS (DRSUAPI) para extrair hashes | 4662 com os GUIDs de replicação `1131f6aa-9c07-11d1-f79f-00c04fc2dcd2` e `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`, vindo de conta que não é DC |
| **DCShadow** | T1207 | Registra um DC falso para injetar alterações por replicação | Criação de objeto `nTDSDSA` (5137) e SPNs de DC em computador que não é DC |
| **Abuso de AD CS** | T1649 | Modelos de certificado mal configurados (ESC1 a ESC8 e outros) permitem emitir certificado em nome de outro usuário, até de um Domain Admin | 4886/4887 na CA com SAN diferente do solicitante; audite os modelos com Certify ou Locksmith |

:::note
DCSync e DCShadow abusam da **replicação do AD DS**, não do AD CS. O AD CS é a PKI e tem a sua própria família de abusos (pesquisa "Certified Pre-Owned", SpecterOps, 2021).
:::

Monitore também: alterações em grupos privilegiados (Domain Admins, Enterprise Admins, Administrators), mudanças em GPOs, alteração do atributo `AdminSDHolder` e delegações (unconstrained, constrained, RBCD).

## Entra ID

Fontes de log principais (nomes de tabela do Microsoft Sentinel):

- `SigninLogs` e `AADNonInteractiveUserSignInLogs`: logons interativos e não interativos.
- `AuditLogs`: alterações de diretório (usuários, grupos, aplicações, métodos de MFA).
- `AADServicePrincipalSignInLogs`: logons de aplicações.

Cenários a monitorar: logon de país ou ASN incomum, viagem impossível, sucesso após muitas falhas (password spraying), novo método de MFA cadastrado logo após um logon suspeito, consentimento a aplicação OAuth com permissões amplas e alterações em políticas de acesso condicional ou em domínios federados. O Microsoft Graph API permite automatizar consultas e respostas.
