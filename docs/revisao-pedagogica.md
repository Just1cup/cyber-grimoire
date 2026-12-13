# Revisão pedagógica do Cyber Grimoire

Documento de trabalho da revisão pedagógica, estrutural e técnica (dezembro de 2026). Registra a auditoria, o mapa de dependências, a nova estrutura, o padrão de capítulo, o ambiente fictício e o andamento.

**Diretriz central:** não ensinar o leitor como se ele já fosse um profissional de cibersegurança, e sim construir o conhecimento necessário para que ele se torne um.

---

## 1. Auditoria do conteúdo anterior

Público assumido: quem está começando, sem base em redes, sistemas operacionais, programação ou segurança.

### Problemas transversais

| Problema | Onde aparece | Efeito no leitor iniciante |
|---|---|---|
| **Falta a base de computação** | Nenhum capítulo explica bit, byte, processo, memória, arquivo, sistema operacional, usuário ou permissão | Windows e Linux começam em cadeia de boot, registro e SUID sem que o leitor saiba o que é um processo |
| **Falta um capítulo de logs e telemetria** | Logs aparecem pela primeira vez como tabelas de Event IDs (Windows) e caminhos de arquivo (Linux) | SIEM, consultas e detecção pressupõem que o leitor sabe o que é campo, parsing, normalização e correlação |
| **Redes começam pelo fim** | O capítulo abre com tabela de portas e "o que observar" de ataque, depois filtros de Wireshark, TLS e BGP | Nunca se explica o que é rede, endereço, porta, protocolo, pacote ou camada |
| **Identidade e criptografia sem fundação** | Viram tópicos dentro de Redes (TLS, PKI, MFA, downgrade) e são exigidas em AD | Kerberos, hashes, tickets e certificados aparecem sem que o leitor saiba o que é autenticação, hash ou chave |
| **Programação pressuposta** | Automação abre com Python com type hints, `requests` e `pandas` | Quem nunca programou não entende variável, função, laço, pipe ou código de saída |
| **Comandos sem explicação** | `find -perm -4000`, `journalctl`, `last`, `ss -tulpn`, `ps --forest`, `tshark -T fields`, regras auditd, pipeline `grep/awk/sort/uniq`, `Get-WinEvent` com XML | O leitor copia e cola sem conseguir adaptar nem interpretar a saída |
| **Raciocínio investigativo chega tarde** | Fato x hipótese x conclusão só aparece na Parte V (Investigação) | Os capítulos anteriores ensinam a reconhecer, não a investigar |
| **Siglas sem contexto** | SMB, UDP, BPF, SNI, JA3/JA4, UEFI, NTFS, ADS, MFT, UAC, ASLR, DEP, PE, ELF, KDC, GPO, RCE, SSRF, PoC, WAF, IDS/IPS, entre outras | O glossário cobria parte; faltava a explicação do conceito por trás da sigla |
| **Enquadramento profissional cedo demais** | A matriz N1 x N2 era o capítulo 2 do livro | Assume que o leitor já trabalha num SOC |
| **Ambiente fictício isolado** | A Hanabi Pay só existia nos laboratórios | Cada exemplo usava um cenário diferente; o leitor não acumulava familiaridade |
| **Poucos exercícios** | Só a autoavaliação tinha perguntas | Nenhum capítulo permitia verificar a compreensão |

### Problemas por capítulo (versão anterior)

| Capítulo | Conceitos usados antes de explicados | Saltos e lacunas |
|---|---|---|
| Redes e protocolos | camada, encapsulamento, porta, UDP/TCP, BPF, SNI, handshake, CBC, BGP | Sem modelo mental de comunicação; sem explicação de pacote, PCAP, cabeçalho e payload; filtros antes da ferramenta |
| Windows | processo, serviço, kernel, boot, sistema de arquivos, hive, LSASS, logon | Tabela de 16 Event IDs sem explicar o que é um evento ou um canal de log |
| Linux | shell, caminho, permissão, PID, syscall, journal, systemd | Comandos sem explicação de argumentos e saída |
| Active Directory | domínio, diretório, controlador de domínio, autenticação, ticket, hash, GPO | Kerberos explicado por mensagens (AS-REQ...) sem a ideia de ticket |
| Vulnerabilidades | bug, exploit, RCE, SSRF, XSS, injeção, PoC, WAF | Começa no ecossistema de siglas, sem explicar o que é uma vulnerabilidade |
| Threat intel e hunting | (já reescrito como modelo) | Depende de logs, consultas e ATT&CK |
| Casos reais | cadeia de suprimentos, webshell, C2, SAML, token | Bom material; precisa de contexto e ligação com os capítulos de base |
| Panorama de ferramentas | detecção, assinatura, comportamento, falso positivo, normalização | Tabela de categorias sem explicar o que é detectar |
| Linguagens de consulta | campo, índice, agregação, pipe | Consultas sem anatomia (filtrar → agrupar → contar → ordenar) |
| Engenharia de detecção | falso positivo, tuning, cobertura, CI | Pressupõe as linguagens |
| Metodologia | evento x alerta x incidente (explicado só aqui) | Deveria vir depois de logs e antes de DFIR |
| Malware e DFIR | PE/ELF, seção, import, entropia, memória, imagem forense | Lista de ferramentas sem explicar o que cada artefato representa |
| Automação | variável, função, API, JSON, pipe, regex | Pressupõe programação |
| Nuvem | IaaS/PaaS/SaaS, plano de controle, responsabilidade compartilhada, IAM | Pressupõe o que é nuvem |

### Afirmações conferidas

As afirmações técnicas existentes foram revisadas contra fontes primárias. Nenhuma incorreta foi encontrada nesta passada; as ressalvas de versão (OWASP Top 10 2021 x 2025, NIST SP 800-61 Rev. 2 x Rev. 3, os dois "KQL") foram mantidas.

---

## 2. Mapa de dependências conceituais

```text
Computação (bits, processos, memória, arquivos)
   └─► Sistema operacional (kernel, usuários, permissões, serviços)
         ├─► Dados e codificação (texto, hex, Base64, hash)
         │      └─► Criptografia (hash, chaves, certificados, TLS)
         └─► Redes do zero (endereço, porta, protocolo, camada)
                └─► Modelos e protocolos (TCP, UDP, DNS, HTTP, SMB...)
                       ├─► Jornada de uma requisição
                       │      └─► Pacotes e análise de tráfego
                       └─► Segurança de rede (firewall, proxy, IDS, NDR)
Sistema operacional + Redes
   ├─► Windows ──┐
   ├─► Linux ────┤
   └─► Identidade e autenticação ──► Active Directory
                 │
                 └─► Logs, eventos e telemetria ──► Do log ao alerta
                                                       ├─► Como ataques acontecem ──► Vulnerabilidades
                                                       │        └─► Threat intel e hunting ──► Casos reais
                                                       ├─► Ferramentas (SIEM/EDR/XDR/NDR) ──► Linguagens de consulta ──► Engenharia de detecção
                                                       └─► Metodologia de investigação ──► Raciocínio ──► DFIR ──► Relatórios
Programação para analistas ──► Automação
Nuvem (depende de identidade, logs e redes)
```

O mapa vira dado: cada capítulo declara `nivel` e `prerequisitos` no frontmatter. A página **Trilha de estudo** é gerada a partir disso, e o script `scripts/validar-conteudo.mjs` reprova um capítulo cujo pré-requisito venha depois dele na ordem do livro.

---

## 3. Nova estrutura do livro

| Parte | Diretório | Capítulos |
|---|---|---|
| I. Comece aqui | `comece-aqui` | Como usar · Trilha de estudo · Hanabi Pay, o ambiente do livro · Pensar como investigador |
| II. Computação | `computacao` | Como um computador funciona · Sistemas operacionais · Dados, codificação e hashes · Programação para analistas |
| III. Redes | `redes` | Redes do zero · Modelos de camadas e protocolos · A jornada de uma requisição · Pacotes e análise de tráfego · Segurança de rede e infraestrutura da internet |
| IV. Sistemas e identidade | `fundamentos` | Identidade e autenticação · Criptografia aplicada · Windows · Linux · Active Directory |
| V. Logs e telemetria | `logs` | Logs, eventos e telemetria · Do log ao alerta |
| VI. Ameaças e vulnerabilidades | `ameacas` | Como ataques acontecem · Vulnerabilidades · Threat intel e hunting · Casos reais |
| VII. Ferramentas e detecção | `deteccao` | Panorama · Plataformas · Linguagens de consulta · Engenharia de detecção |
| VIII. Investigação e resposta | `investigacao` | Metodologia · Raciocínio e vieses · Malware e DFIR · Relatórios |
| IX. Nuvem e automação | `nuvem-automacao` | Automação · Nuvem (Programação para analistas foi para a Parte II, como `computacao/programacao`, porque consultas e regex dependem dela) |
| X. Carreira e prática | `carreira` | Roadmap · N1 x N2 · Autoavaliação · Laboratórios · Estudo contínuo |
| XI. Referência | `referencia` | Glossário · Referências · Atualização contínua · Notas de revisão |

Páginas que mudaram de endereço ganham redirecionamento em `astro.config.mjs`.

---

## 4. Padrão de capítulo

Cada capítulo segue, sem transformar em subtítulos fixos:

1. conceito fundamental → 2. problema que resolve → 3. contexto histórico/tecnológico → 4. funcionamento → 5. analogia → 6. exemplo simples → 7. exemplos técnicos progressivos → 8. relação com a segurança → 9. aplicação prática → 10. aprofundamento.

Elementos obrigatórios:

- frontmatter `nivel` (fundamental, basico, intermediario, avancado, especializado) e `prerequisitos` (caminhos de outros capítulos);
- abertura **"Em poucas palavras"**;
- siglas na primeira ocorrência relevante: nome completo, tradução, o que é, para que serve, onde aparece;
- todo comando com: problema, ambiente, argumentos, exemplo de saída, interpretação, cuidados;
- exemplos fictícios marcados como tal e consistentes com a Hanabi Pay;
- seções de **aprofundamento** marcadas para leitores experientes;
- **Exercícios** no fim (fixação e investigação, com resposta em `<details>`);
- **Fontes** primárias no fim.

---

## 5. Ambiente fictício: Hanabi Pay

Todos os exemplos usam este ambiente. Endereços e domínios são reservados para documentação (RFC 1918, RFC 5737, RFC 2606) e não pertencem a ninguém.

| Item | Valor |
|---|---|
| Empresa | Hanabi Pay, fintech fictícia de pagamentos, São Paulo, cerca de 400 pessoas |
| Domínio público | `hanabipay.example` (site `www`, API `api`) |
| Domínio do AD | `corp.hanabipay.example` (NetBIOS `HANABI`) |
| Rede interna | `10.20.0.0/16` |
| Estações | `10.20.10.0/24` (VLAN 10) — ex.: `HNB-WS-042` = `10.20.10.42` (Marina Costa) |
| Servidores | `10.20.20.0/24` (VLAN 20) — `DC01` `.10`, `DC02` `.11`, `FS01` `.30` (arquivos), `SQL01` `.40`, `SRV-API01` `.60` (Ubuntu), `PROXY01` `.5` |
| TI e segurança | `10.20.30.0/24` (VLAN 30) — `HNB-IT-07` `.7` (Rafael Lima), `SIEM01` `.50` (Elastic) |
| Wi-Fi visitantes | `10.20.99.0/24` (isolada) |
| DMZ | `172.16.50.0/24` — `WEB01` `.20` (site público) |
| Gateways | `FW01` tem `.1` em cada VLAN (`10.20.10.1`, `10.20.20.1`, `10.20.30.1`) |
| Saída para a internet | NAT pelo firewall `FW01` com IP público `198.51.100.10`; site público em `198.51.100.20` |
| Endereços externos nos exemplos | `203.0.113.0/24` e `192.0.2.0/24` (atacantes, servidores externos) |
| DNS interno | `DC01` e `DC02` (resolvedores); externo via `1.1.1.1` só pelo DC |
| Ferramentas | SIEM Elastic Security (`SIEM01`), EDR Microsoft Defender for Endpoint, sensor Zeek na saída, proxy `PROXY01`, firewall `FW01` |
| Nuvem | Microsoft 365 e Entra ID (e-mail, identidade); AWS (aplicação de pagamentos, bucket `hanabi-relatorios-prod`) |
| Pessoas | Marina Costa (analista financeira, `marina.costa`), Rafael Lima (administrador de sistemas, `rafael.lima` e a conta administrativa `adm.rafael`), Júlia Andrade (analista SOC N1), Bruno Tanaka (analista SOC N2), Carla Mendes (CISO) |
| Contas de serviço | `svc_backup` (backup, com SPN), `svc_sql` (SQL01) |
| Linha do tempo HP-01 | 18/11/2026 (UTC): 15:41 e-mail com link `login-microsoftonline.example`; 15:46 Marina digita credenciais (AitM); 15:47 login do atacante com cookie de `203.0.113.45` (Amsterdã, NL), MFA cumprido; 17:50 regra de caixa de correio encaminhando "pagamento" para fora |
| Linha do tempo HP-02 | 07/12/2026 23:58 UTC: `rafael.lima` em `HNB-IT-07` (`10.20.30.7`) pede tickets RC4 (0x17) para 37 SPNs em 2 min (4769 no DC01); 08/12 madrugada: quebra offline da senha da `svc_backup` (inferida); 08/12 03:10–03:40: `svc_backup` faz logon tipo 3 em 12 servidores a partir de `10.20.30.7`. Acesso inicial: 03/12 14:15 UTC, `.zip` de link em e-mail; 14:22 primeiro `RuntimeBroker.exe` falso em `AppData\Local\Temp` (C2 `192.0.2.200`, ~60 s). 08/12 03:25 e 03:31: serviços novos em 2 servidores. Caçada 08/12 12:10 UTC (9h10 BRT); contenção 13:05 UTC (10h05 BRT). `svc_scanner` (`10.20.20.70`) é RC4 legítimo, exceção documentada |
| Linha do tempo HP-03 | 10/12/2026 UTC, região sa-east-1, conta AWS 111122223333: chave do IAM user `deploy-relatorios` (vazada 3 dias antes no repositório público de um fornecedor; tinha `s3:*`) usada de `203.0.113.90` com aws-cli: 18:19 ListBuckets, 18:20 GetBucketPolicy, 18:21 DeletePublicAccessBlock, 18:22:41 PutBucketPolicy `Principal:*`; 18:23 GuardDuty; 18:26–18:41 312 GetObject anônimos de `192.0.2.150` (data events ligados); 18:44 contenção |
| Casos | HP-01 Fatura urgente (BEC/AitM) · HP-02 Serviço barulhento (Kerberoasting) · HP-03 Bucket esquecido (nuvem) |

---

## 6. Andamento

- [x] Auditoria e mapa de dependências
- [x] Esquema `nivel`/`prerequisitos`, capa com nível e pré-requisitos, trilha gerada, validação de ordem
- [x] Parte I — Comece aqui (como-usar, trilha, hanabi-pay, pensar-como-investigador)
- [x] nivel/prerequisitos/order aplicados aos capítulos existentes (scratchpad fm.py); redes-e-protocolos ainda em fundamentos (order 0) até ser dividido
- [x] Parte II — Computação (computador, sistemas operacionais, dados/codificação/hashes, programação para analistas)
- [x] Parte III — Redes (redes do zero, modelos e protocolos, jornada, pacotes e tráfego, segurança de rede); redes-e-protocolos removido com redirect
- [x] Parte IV — Sistemas e identidade (identidade e autenticação, criptografia, Windows, Linux, AD reescritos; conteúdo de TLS/PKI/MFA do capítulo antigo de redes realocado)
- [x] Parte V — Logs e telemetria (logs-e-telemetria com o log de firewall dissecado; do-log-ao-alerta com HP-01 em linha do tempo)
- [x] Parte VI — Ameaças e vulnerabilidades (como-ataques-acontecem novo; vulnerabilidades, threat intel e casos reais reescritos; Colonial Pipeline adicionado)
- [x] Parte VII — Ferramentas e detecção (panorama com o SOC e o HP-02 visto por cada ferramenta; plataformas; consultas linha a linha com HP-02 em SPL, KQL e ES|QL e regex do zero; engenharia de detecção com a regra de encaminhamento do HP-01)
- [x] Parte VIII — Investigação e resposta (metodologia com HP-02 do alerta ao encerramento e obrigações ANPD/BCB; ACH completa e Diamond Model; DFIR do falso RuntimeBroker; relatório do HP-02)
- [x] Parte IX — Nuvem e automação (automação com API do zero, scripts testados, playbook de phishing e segurança da automação; nuvem com responsabilidade compartilhada, plano de controle/dados, CloudTrail dissecado e HP-03 investigado)
- [x] Parte X — Carreira e prática (Fase 0 do zero ao primeiro emprego; um dia de N1 e N2 e coluna de iniciante na matriz; perguntas de base na autoavaliação; laboratório 0 e reprodução dos casos HP; método de leitura de relatórios)
- [x] Parte XI — Referência (glossário 78→139 termos; referências por tema, com RFCs e regulação brasileira; nota da revisão pedagógica)
- [x] Redirecionamentos, consulta rápida, validação final e artifact de teste

