---
title: Referências
description: "As fontes oficiais usadas no Cyber Grimoire (documentação dos fornecedores, NIST, MITRE, CISA e outras), reunidas num só lugar para você ir direto à origem."
nivel: fundamental
sidebar:
  order: 2
---

Cada capítulo termina com as suas próprias fontes, específicas do assunto. Esta página reúne as **principais**, organizadas por tema, para quem quer ir direto à origem. Uma regra para usar bem estas fontes: prefira sempre o documento original (a RFC, a norma do NIST, a página da técnica no ATT&CK, a documentação do fornecedor) a resumos de terceiros, inclusive a este livro.

## Normas e guias

- [NIST CSF 2.0](https://www.nist.gov/cyberframework) (2024): seis funções — Govern, Identify, Protect, Detect, Respond, Recover.
- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) (2025): recomendações de resposta a incidentes alinhadas ao CSF 2.0.
- [NIST SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final) (2006): gerenciamento de logs. Há uma revisão em rascunho (SP 800-92r1).
- [NIST SP 800-137](https://csrc.nist.gov/pubs/sp/800/137/final) (2011): monitoramento contínuo.
- [NIST SP 800-150](https://csrc.nist.gov/pubs/sp/800/150/final) (2016): compartilhamento de threat intelligence.
- [RFC 3227](https://www.rfc-editor.org/rfc/rfc3227): coleta e arquivamento de evidências (ordem de volatilidade).
- [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final) (2006): técnicas forenses na resposta a incidentes.
- [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html): autenticação e senhas.
- [NIST SP 800-145](https://csrc.nist.gov/pubs/sp/800/145/final) (2011): definição de computação em nuvem.
- [NIST SP 800-181 Rev. 1](https://csrc.nist.gov/pubs/sp/800/181/r1/final) (2020): NICE Framework, os papéis e competências da força de trabalho em cibersegurança.
- [CISA e parceiros: Best Practices for Event Logging and Threat Detection](https://www.cisa.gov/resources-tools/resources/best-practices-event-logging-and-threat-detection) (2024).
- [ODNI ICD 203](https://www.dni.gov/files/documents/ICD/ICD-203.pdf) (2015): padrões analíticos e linguagem de probabilidade.

## Redes e protocolos

- [RFC 791 (IPv4)](https://www.rfc-editor.org/rfc/rfc791), [RFC 8200 (IPv6)](https://www.rfc-editor.org/rfc/rfc8200), [RFC 9293 (TCP)](https://www.rfc-editor.org/rfc/rfc9293), [RFC 768 (UDP)](https://www.rfc-editor.org/rfc/rfc768).
- [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034) e [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035) (DNS), [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131) (DHCP), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110) (HTTP), [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) (TLS 1.3).
- Faixas reservadas usadas nos exemplos: [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918) (privadas), [RFC 5737](https://www.rfc-editor.org/rfc/rfc5737) (documentação IPv4), [RFC 3849](https://www.rfc-editor.org/rfc/rfc3849) (documentação IPv6) e [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) (domínios `.example`).
- [RFC 5424 (Syslog)](https://www.rfc-editor.org/rfc/rfc5424) e [RFC 9083 (RDAP)](https://www.rfc-editor.org/rfc/rfc9083).

## Legislação e regulação no Brasil

- [LGPD, Lei nº 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
- [ANPD: comunicação de incidente de segurança](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis).
- Banco Central: [Resolução CMN nº 4.893/2021](https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20CMN&numero=4893) e [Resolução BCB nº 85/2021](https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=85).

## Vulnerabilidades

- [CVE.org](https://www.cve.org/) e [NVD](https://nvd.nist.gov/)
- [FIRST CVSS](https://www.first.org/cvss/) e [FIRST EPSS](https://www.first.org/epss/)
- [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) e [SSVC](https://www.cisa.gov/ssvc)
- [CWE](https://cwe.mitre.org/) e [CWE Top 25](https://cwe.mitre.org/top25/)
- [OWASP Top 10](https://owasp.org/Top10/) e [OWASP API Security](https://owasp.org/API-Security/)

## Frameworks de ameaças

- [MITRE ATT&CK](https://attack.mitre.org/) — por exemplo, [T1558.003 Kerberoasting](https://attack.mitre.org/techniques/T1558/003/)
- [MITRE D3FEND](https://d3fend.mitre.org/)
- [Cyber Kill Chain (Lockheed Martin)](https://www.lockheedmartin.com/content/dam/lockheed-martin/rms/documents/cyber/LM-White-Paper-Intel-Driven-Defense.pdf), [Diamond Model](https://www.activeresponse.org/wp-content/uploads/2013/07/diamond.pdf) e [Unified Kill Chain](https://www.unifiedkillchain.com/)
- [Pirâmide da Dor](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html)
- [STIX/TAXII (OASIS)](https://oasis-open.github.io/cti-documentation/)
- [TLP 2.0 (FIRST)](https://www.first.org/tlp/)

## Documentação de ferramentas

- [Microsoft: eventos de auditoria de segurança do Windows](https://learn.microsoft.com/windows/security/threat-protection/auditing/security-auditing-overview)
- [Sysmon (Sysinternals)](https://learn.microsoft.com/sysinternals/downloads/sysmon)
- [Kusto Query Language](https://learn.microsoft.com/kusto/query/)
- [Elastic: KQL](https://www.elastic.co/docs/explore-analyze/query-filter/languages/kql), [ES|QL](https://www.elastic.co/docs/reference/query-languages/esql) e [EQL](https://www.elastic.co/docs/reference/query-languages/eql)
- [Splunk: Search Reference (SPL)](https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference)
- [IBM QRadar: AQL](https://www.ibm.com/docs/en/qradar-common?topic=aql-ariel-query-language)
- [Sigma](https://sigmahq.io/) e [YARA](https://yara.readthedocs.io/)
- [Zeek](https://docs.zeek.org/) e [Suricata](https://docs.suricata.io/)
- [Volatility 3](https://volatility3.readthedocs.io/)
- [Atomic Red Team](https://github.com/redcanaryco/atomic-red-team)
- [Elastic Common Schema (ECS)](https://www.elastic.co/docs/reference/ecs) e [Microsoft Defender XDR: advanced hunting schema](https://learn.microsoft.com/defender-xdr/advanced-hunting-schema-tables)
- [AWS CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) e [Microsoft Entra: sign-in logs](https://learn.microsoft.com/entra/identity/monitoring-health/concept-sign-ins)
- [SANS Hunt Evil](https://www.sans.org/posters/hunt-evil/) e [LOLBAS](https://lolbas-project.github.io/) / [GTFOBins](https://gtfobins.github.io/)

## Casos e pesquisa

- [The DFIR Report](https://thedfirreport.com/)
- [Avisos da CISA](https://www.cisa.gov/news-events/cybersecurity-advisories)
- [CERT.br](https://www.cert.br/)
- [Verizon DBIR](https://www.verizon.com/business/resources/reports/dbir/) e [Mandiant M-Trends](https://cloud.google.com/security/resources/m-trends)
- [Heuer, Psychology of Intelligence Analysis](https://www.cia.gov/resources/csi/books-monographs/psychology-of-intelligence-analysis-2/)
