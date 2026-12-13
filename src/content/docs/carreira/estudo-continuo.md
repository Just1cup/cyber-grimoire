---
title: Estudo contínuo e certificações
description: "Onde continuar aprendendo depois daqui: boletins oficiais de segurança, blogs de pesquisa, comunidades, plataformas de treino com laboratórios e as certificações que mais pesam para quem trabalha num SOC."
nivel: basico
prerequisitos:
  - carreira/roadmap
sidebar:
  order: 5
---

**Em poucas palavras:** a cibersegurança muda toda semana: falhas novas, técnicas novas, ferramentas renomeadas. Ninguém acompanha tudo, e nem precisa. O que funciona é um **hábito pequeno e regular**, com poucas fontes boas, e um método para ler cada aviso ou relatório extraindo o que importa para o seu ambiente. Este capítulo indica fontes, comunidades, plataformas de treino e certificações, e começa pelo método.

## Um hábito semanal

Uma rotina possível, de cerca de duas horas por semana:

| Quando | O quê | Tempo |
|---|---|---|
| Segunda | Ler as novidades do catálogo KEV e os boletins dos fornecedores que você usa | 20 min |
| Quarta | Ler um relatório de incidente completo (The DFIR Report, por exemplo) com o método abaixo | 40 min |
| Sexta | Praticar: um desafio numa plataforma de treino ou um teste no laboratório | 60 min |

## Como ler um aviso ou relatório

Para cada leitura, responda por escrito, em poucas linhas:

1. **O que aconteceu, ou o que foi descoberto?** Em uma frase.
2. **Isso me afeta?** Temos esse produto, essa versão, essa configuração? Somos o tipo de alvo descrito?
3. **Que técnicas aparecem?** Mapeie no ATT&CK.
4. **O que eu veria nos meus logs?** Que fonte, que evento, que campo.
5. **Temos detecção para isso?** Se não, que consulta ou regra eu escreveria?
6. **O que o relatório afirma ter observado, e o que ele conclui?** Separe fato de inferência, como em [Raciocínio analítico e vieses](/investigacao/raciocinio-e-vieses/).

Depois de alguns meses, essas fichas viram uma biblioteca pessoal, e as respostas da pergunta 5 viram ideias de detecção e de caçada.

## Boletins e fontes oficiais

- **CISA:** catálogo KEV, alertas e avisos conjuntos (a antiga marca US-CERT foi incorporada à CISA).
- **NVD** (NIST) e **CVE.org**.
- **FIRST:** CVSS e EPSS.
- **CERT.br** e **CTIR Gov** (Brasil).
- **MITRE:** atualizações do ATT&CK (duas versões por ano, em geral) e do D3FEND.
- **Boletins dos fornecedores** que você usa (Patch Tuesday da Microsoft e avisos de segurança de borda).

## Pesquisa e relatórios

Mandiant / Google Threat Intelligence, Microsoft Threat Intelligence, CrowdStrike, Unit 42 (Palo Alto Networks), Cisco Talos, Elastic Security Labs, Red Canary (Threat Detection Report anual), Huntress, Sophos X-Ops, The DFIR Report, SANS Internet Storm Center e Krebs on Security.

## Comunidades e eventos

- Conferências: H2HC e Mind The Sec (Brasil), BSides (várias cidades), DEF CON, Black Hat, SANS Summits.
- Grupos locais de OWASP, ISC2 e ISACA.
- Repositórios abertos de detecção: SigmaHQ, Elastic detection-rules, Splunk Security Content, Azure-Sentinel (GitHub).

## Plataformas de treino

TryHackMe (trilhas SOC Level 1 e 2), LetsDefend, CyberDefenders, Blue Team Labs Online, Hack The Box (trilhas defensivas e Sherlocks) e os datasets do Splunk Boss of the SOC (BOTS).

## Certificações

| Nível | Certificação | Foco |
|---|---|---|
| Primeiros passos | ISC2 Certified in Cybersecurity (CC) | Conceitos básicos, para quem está começando |
| Primeiros passos | Microsoft SC-900 | Fundamentos de segurança, conformidade e identidade na Microsoft |
| Primeiros passos | Google Cybersecurity Professional Certificate | Curso introdutório com prática em Linux, SQL, Python e SIEM |
| Entrada | CompTIA Security+ | Fundamentos amplos |
| Entrada | Cisco CyberOps Associate | Operações de SOC |
| Entrada | ISC2 SSCP | Administração de segurança |
| Intermediário | CompTIA CySA+ | Análise e resposta no SOC |
| Intermediário | Security Blue Team BTL1 | Prática de blue team (prova hands-on) |
| Intermediário | Microsoft SC-200 | Sentinel e Defender XDR |
| Intermediário | Splunk Core Certified User / Power User | Uso do Splunk |
| Avançado | GIAC GCIH | Resposta a incidentes |
| Avançado | GIAC GCIA | Análise de intrusão e tráfego |
| Avançado | GIAC GCFA | Forense e resposta avançada |
| Avançado | GIAC GCTI | Threat intelligence |
| Avançado | GIAC GREM | Engenharia reversa de malware |
| Avançado | ISC2 CCSP | Segurança em nuvem |

:::note
Preços, conteúdo e até a existência de certificações mudam com frequência; algumas já tiveram programas de prova ou treinamento gratuitos. Confira sempre o site oficial antes de decidir.
:::

:::tip
Certificação abre portas; laboratório e casos resolvidos mantêm você na sala. Escolha a certificação pelo que o seu próximo cargo exige, não pela fama.
:::

## Fontes

- CISA. [Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) e [Cybersecurity Alerts & Advisories](https://www.cisa.gov/news-events/cybersecurity-advisories).
- CERT.br. [cert.br](https://www.cert.br/); CTIR Gov. [Centro de Prevenção, Tratamento e Resposta a Incidentes Cibernéticos de Governo](https://www.gov.br/ctir/pt-br).
- MITRE. [ATT&CK updates](https://attack.mitre.org/resources/updates/).
- ISC2. [Certified in Cybersecurity](https://www.isc2.org/certifications/cc); CompTIA. [Security+](https://www.comptia.org/certifications/security); Microsoft Learn. [SC-900](https://learn.microsoft.com/credentials/certifications/security-compliance-and-identity-fundamentals/) e [SC-200](https://learn.microsoft.com/credentials/certifications/security-operations-analyst/); GIAC. [Certifications](https://www.giac.org/certifications/).
