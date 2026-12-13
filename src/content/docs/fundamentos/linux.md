---
title: Linux para defensores
description: "Como um servidor Linux funciona por dentro, onde ficam os registros do que acontece nele (logs e auditd), quais proteções ele oferece e como atacantes tentam continuar escondidos depois de entrar."
nivel: intermediario
prerequisitos:
  - computacao/sistemas-operacionais
  - fundamentos/identidade-e-autenticacao
sidebar:
  order: 4
---

## Arquitetura essencial

- **Boot:** firmware → GRUB → kernel → `systemd` (PID 1).
- **Hierarquia:** `/etc` (configuração), `/var/log` (logs), `/proc` (estado dos processos em tempo real), `/tmp` e `/dev/shm` (graváveis por todos e, por isso, preferidos por malware).
- **Permissões:** `rwx` para dono, grupo e outros, mais os bits especiais **SUID**, **SGID** e **sticky**. Binários SUID inesperados são um caminho clássico de escalada de privilégio.

```bash
find / -perm -4000 -type f 2>/dev/null     # lista binários SUID
```

## Logs

| Fonte | Conteúdo |
|---|---|
| `/var/log/auth.log` (Debian/Ubuntu) ou `/var/log/secure` (RHEL) | SSH, `sudo`, PAM |
| `/var/log/syslog` ou `/var/log/messages` | Mensagens gerais |
| `journalctl` | Journal do systemd (em muitas distribuições, a fonte principal) |
| `wtmp` / `btmp` / `lastlog` | Logins bem-sucedidos (`last`), falhos (`lastb`) e último login por usuário |
| `/var/log/audit/audit.log` | Eventos do auditd |

```bash
journalctl -u ssh --since "1 hour ago"     # serviço "ssh" no Debian; "sshd" no RHEL
last -a | head                             # últimos logins com origem
```

## auditd

O auditd registra chamadas de sistema e acesso a arquivos sensíveis. Exemplos de regras:

```bash
-w /etc/passwd -p wa -k identidade                 # escrita/alteração de atributos
-w /etc/sudoers -p wa -k identidade
-a always,exit -F arch=b64 -S execve -k execucao   # toda execução de programa (gera volume alto)
```

Consulta: `ausearch -k identidade -i`. Agentes como o Elastic Agent (integração Auditd Manager) e o osquery coletam esses eventos para o SIEM.

## Proteções

- **SELinux / AppArmor:** controle de acesso mandatório (MAC) via Linux Security Modules. Desativar um deles é um sinal de alerta.
- **Firewall:** `nftables` (sucessor do `iptables`).
- **Containers:** namespaces, cgroups, seccomp e capabilities. Containers privilegiados anulam boa parte do isolamento.

## Persistência e ataques comuns

| Técnica | Onde olhar |
|---|---|
| Força bruta SSH | `auth.log`/journal: muitas falhas da mesma origem, seguidas de sucesso |
| Chaves SSH plantadas | `~/.ssh/authorized_keys` de todos os usuários, inclusive root |
| Cron | `/etc/crontab`, `/etc/cron.*`, `/var/spool/cron` |
| Serviços e timers systemd | `/etc/systemd/system`, `~/.config/systemd/user` |
| Hijack de bibliotecas | `/etc/ld.so.preload`, variável `LD_PRELOAD` |
| Shell de usuário | `.bashrc`, `.profile`, `/etc/profile.d` |
| Rootkits | módulos de kernel (`lsmod`), divergência entre `ps` e `/proc`; `rkhunter` e `chkrootkit` ajudam, mas não são definitivos |
| Adulteração de logs | lacunas no tempo, `wtmp` truncado, journal rotacionado fora do padrão |

## Ferramentas de análise rápida

```bash
ss -tulpn                       # portas abertas e processos donos
ps -eo pid,ppid,user,lstart,cmd --forest
ls -l /proc/<PID>/exe           # binário real de um processo (mostra "(deleted)" se foi apagado do disco)
sha256sum arquivo               # hash para consulta em threat intel
strings -n 8 arquivo | less     # texto legível em binários
ldd binario                     # bibliotecas dinâmicas (só em binário confiável: ldd pode executar código)
```

:::caution
Num host comprometido, as ferramentas do próprio sistema podem ter sido substituídas. Em incidentes reais, prefira binários confiáveis trazidos de fora ou coleta com agente forense.
:::
