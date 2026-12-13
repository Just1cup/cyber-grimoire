---
title: Vulnerabilidades e classes de falhas
description: "O que é uma vulnerabilidade e como ela é identificada (CVE), classificada (CWE) e priorizada. Por que a nota de gravidade (CVSS) não basta, como usar a chance de exploração (EPSS) e a lista de falhas já exploradas (KEV), e como transformar um alerta de falha numa detecção."
nivel: intermediario
prerequisitos:
  - ameacas/como-ataques-acontecem
sidebar:
  order: 2
---

## O ecossistema de identificação e pontuação

| Sigla | O que é | Quem mantém |
|---|---|---|
| **CVE** | Identificador único de uma vulnerabilidade específica (CVE-AAAA-NNNNN) | Programa CVE (MITRE, com CNAs) |
| **NVD** | Base que enriquece as CVEs com CVSS, CWE e CPE | NIST |
| **CWE** | Catálogo de **classes** de fraqueza (ex.: CWE-89, SQL Injection) | MITRE |
| **CPE** | Nomenclatura padronizada de produtos e versões afetados | NIST |
| **CAPEC** | Catálogo de padrões de ataque | MITRE |
| **CVSS** | Pontuação de **severidade** de 0 a 10 (versão atual: 4.0) | FIRST |
| **EPSS** | Probabilidade (0 a 1) de atividade de exploração nos próximos 30 dias | FIRST |
| **KEV** | Catálogo de vulnerabilidades com exploração confirmada | CISA |

:::tip[Priorizando correções]
CVSS mede severidade, não risco. Uma priorização sensata combina: **está no KEV?** (explorada de verdade) → **EPSS alto?** (provável de ser explorada) → **CVSS** (impacto técnico) → **contexto do ativo** (exposto à internet? guarda dados críticos? tem controle compensatório?). O framework SSVC, da CISA, formaliza esse tipo de decisão.
:::

## Classes de falhas

- **CWE Top 25:** lista anual das fraquezas de software mais perigosas, publicada pelo MITRE com a CISA. Aparecem com frequência CWE-79 (XSS), CWE-787 (escrita fora dos limites de memória), CWE-89 (SQL Injection), CWE-22 (path traversal), CWE-78 (injeção de comando de SO) e CWE-502 (desserialização insegura).
- **OWASP Top 10:** riscos em aplicações web. Na edição 2025, A01 é *Broken Access Control* (que inclui CWE-22 e CWE-200), A03 é *Software Supply Chain Failures* e A05 é *Injection* (CWE-79, CWE-89 e outras). Na edição 2021, Injection era A03; confira sempre a edição que você está citando.
- **OWASP API Security Top 10:** riscos específicos de APIs, como BOLA (autorização por objeto quebrada).

Entender a classe ajuda a prever onde a próxima falha vai aparecer e quais logs vão mostrá-la.

## Ficha de análise de uma CVE

Use este modelo sempre que uma CVE relevante para o seu ambiente for divulgada:

| Campo | Pergunta |
|---|---|
| **Impacto** | Que produtos e versões são afetados? Qual o efeito em confidencialidade, integridade e disponibilidade? |
| **Pré-requisitos** | Exige autenticação? Interação do usuário? Acesso de rede ou local? Configuração específica? |
| **Exploração** | Está no KEV? Há PoC pública? Exploração em massa ou direcionada? |
| **Exposição** | Temos esse ativo? Ele está exposto à internet? (inventário, scanner, CPE) |
| **Artefatos** | Que rastros a exploração deixa? (requisições HTTP, processos filhos, arquivos, conexões de saída) |
| **Detecção** | Há regra Suricata, Sigma ou YARA? Que consulta no SIEM encontra tentativas e sucesso? |
| **Falsos positivos** | Scanners de vulnerabilidade e pesquisadores geram as mesmas strings sem sucesso real |
| **Mitigação** | Patch, workaround do fornecedor, regra de WAF, segmentação, desativação do recurso |
| **Investigação** | Se houve exploração bem-sucedida: o que veio depois? Persistência, credenciais, movimentação lateral |

:::caution[Tentativa não é comprometimento]
Ver o payload de uma exploração nos logs prova que alguém **tentou**. Para concluir que houve sucesso, procure as consequências: processo filho inesperado no servidor, conexão de saída para o endereço do payload, arquivo novo (webshell), conta criada.
:::

## Acompanhando vulnerabilidades emergentes

Fontes: NVD, catálogo KEV da CISA (há feed JSON/CSV), boletins dos fornecedores (Patch Tuesday da Microsoft, avisos da Cisco, Fortinet, Ivanti, Citrix etc.), Zero Day Initiative, Exploit-DB e CERT.br.

Dispositivos de borda (VPNs, firewalls, gateways de e-mail e de acesso remoto) concentram boa parte das explorações em massa dos últimos anos e merecem prioridade de monitoramento.
