---
title: Windows para defensores
description: "Como o Windows funciona por dentro, quais eventos de segurança ele registra e quais importam numa investigação, como o Sysmon amplia essa visão, quais proteções já vêm no sistema e como atacantes abusam de recursos legítimos."
nivel: intermediario
prerequisitos:
  - computacao/sistemas-operacionais
  - fundamentos/identidade-e-autenticacao
sidebar:
  order: 3
---

## Arquitetura essencial

- **Boot:** UEFI (ou BIOS legado) → Windows Boot Manager → `winload.efi` → kernel. Secure Boot e Measured Boot protegem essa cadeia.
- **Sistema de arquivos:** NTFS, com Alternate Data Streams (ADS) que podem esconder conteúdo, a Master File Table (`$MFT`) e o USN Journal (`$UsnJrnl`), úteis em forense.
- **Registro:** hives `HKLM\SYSTEM`, `SOFTWARE`, `SAM`, `SECURITY` e o `NTUSER.DAT` de cada usuário. Chaves de execução automática (`Run`, `RunOnce`, serviços) são lugares clássicos de persistência.
- **Mecanismos de segurança:** UAC, ASLR, DEP, Credential Guard (isola segredos do LSASS com virtualização), LSA Protection (RunAsPPL), Windows Defender Application Control e AppLocker.

## Eventos de segurança que todo analista precisa reconhecer

Canal **Security**, salvo indicação:

| ID | Significado | Observação |
|---|---|---|
| 4624 / 4625 | Logon bem-sucedido / falho | O campo **LogonType** é essencial (tabela abaixo) |
| 4634 / 4647 | Logoff | Calcula a duração de sessões |
| 4648 | Logon com credenciais explícitas | `runas`, movimentação lateral |
| 4672 | Privilégios especiais atribuídos ao logon | Logon de conta administrativa |
| 4688 | Criação de processo | Ative a auditoria da linha de comando |
| 4697 / 7045 (System) | Serviço instalado | PsExec e muitos malwares criam serviços |
| 4698 | Tarefa agendada criada | Persistência |
| 4720 / 4722 | Conta criada / habilitada | |
| 4728 / 4732 / 4756 | Membro adicionado a grupo global / local / universal | Escalada para grupos privilegiados |
| 4740 | Conta bloqueada | Força bruta ou senha antiga em cache |
| 4768 / 4769 / 4771 | TGT pedido / ticket de serviço pedido / pré-autenticação falhou | Base para detectar abusos de Kerberos |
| 4776 | Validação de credencial NTLM | |
| 4662 | Operação em objeto do AD | Usado para detectar DCSync |
| 5140 / 5145 | Acesso a compartilhamento de rede / verificação detalhada | |
| 1102 | Log de segurança apagado | Quase sempre merece investigação |
| 4104 (PowerShell/Operational) | Script Block Logging | Mostra o script já decodificado |

**LogonType:** 2 interativo, 3 rede, 4 batch, 5 serviço, 7 desbloqueio, 8 rede em texto claro, 9 novas credenciais (`runas /netonly`, comum em Pass-the-Hash), 10 RemoteInteractive (RDP), 11 interativo com credencial em cache.

## Sysmon

O Sysmon (Sysinternals) gera telemetria detalhada no canal `Microsoft-Windows-Sysmon/Operational`. Use uma configuração mantida pela comunidade (por exemplo, a de SwiftOnSecurity ou a sysmon-modular) como ponto de partida.

| ID | Evento |
|---|---|
| 1 | Criação de processo (com hash e linha de comando) |
| 3 | Conexão de rede |
| 7 | Imagem (DLL) carregada |
| 8 | CreateRemoteThread (injeção) |
| 10 | Acesso a processo (ex.: leitura da memória do `lsass.exe`) |
| 11 | Arquivo criado |
| 12 / 13 / 14 | Registro: criação/exclusão, alteração de valor, renomeação |
| 15 | Alternate Data Stream criado |
| 17 / 18 | Named pipe criado / conectado |
| 19 / 20 / 21 | Persistência via WMI (filter, consumer, binding) |
| 22 | Consulta DNS |
| 23 / 26 | Arquivo excluído (arquivado / apenas detectado) |
| 25 | Adulteração de processo (process hollowing/herpaderping) |

:::note
O Sysmon não registra logons. Logons vêm do canal Security (4624/4625).
:::

## Proteções nativas

- **Microsoft Defender Antivirus** e **Defender for Endpoint** (EDR, antigo "ATP").
- **Attack Surface Reduction (ASR):** regras como bloquear processos filhos do Office e roubo de credenciais do LSASS.
- **Controlled Folder Access:** proteção contra ransomware em pastas protegidas.
- **BitLocker** (criptografia de disco) e o firewall nativo.

## Abusos comuns (visão defensiva)

| Técnica | O que é | Sinais |
|---|---|---|
| Pass-the-Hash (T1550.002) | Autenticar com o hash NTLM, sem a senha | 4624 tipo 9 com `seclogo`, ou tipo 3 NTLM de origem incomum |
| Pass-the-Ticket (T1550.003) | Reutilizar ticket Kerberos roubado | Ticket usado em host diferente de onde foi emitido |
| Overpass-the-Hash | Usar o hash para pedir um TGT | 4768 com cifra RC4 numa conta que normalmente usa AES |
| Despejo de credenciais (T1003.001) | Ler a memória do LSASS (Mimikatz, procdump) | Sysmon 10 com `TargetImage` = `lsass.exe` e acesso incomum |
| Kerberoasting, DCSync, Golden Ticket | Abusos de identidade | Veja [Active Directory](/fundamentos/active-directory/) |
