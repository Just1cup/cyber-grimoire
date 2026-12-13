---
title: Redes e protocolos
description: "Como os dados viajam pela rede (o modelo TCP/IP), como ler pacotes e logs de rede, como funciona a criptografia do TLS e o que DNS, IP e outros pilares da internet revelam numa investigação."
nivel: intermediario
sidebar:
  order: 0
---

## Modelos OSI e TCP/IP

Conheça as camadas, o encapsulamento e as portas mais comuns. Mais importante que decorar o modelo é saber **o que é normal na sua rede**, para reconhecer o que destoa.

| Protocolo | Porta padrão | O que observar |
|---|---|---|
| DNS | 53 UDP/TCP (DoH: 443) | Consultas longas ou com alta entropia (tunelamento), volume anormal de NXDOMAIN (DGA), DNS fora dos resolvedores oficiais |
| HTTP/HTTPS | 80 / 443 | User-agents incomuns, POSTs periódicos, SNI para domínios recém-registrados |
| SMB | 445 | Acesso a `ADMIN$`/`C$`, cópia de executáveis entre estações (movimentação lateral) |
| RDP | 3389 | Logons de rede fora do horário, RDP de estação para estação |
| LDAP / LDAPS | 389 / 636 | Enumeração massiva do AD (ferramentas como BloodHound/SharpHound) |
| Kerberos | 88 | Picos de pedidos de ticket de serviço (Kerberoasting) |
| SSH | 22 | Força bruta, túneis (`-L`, `-R`, `-D`), conexões saindo de servidores |
| ICMP | — | Payloads grandes ou fluxo contínuo (tunelamento/exfiltração) |

## Análise de pacotes

Wireshark e TShark são as ferramentas de referência. Diferencie **filtros de captura** (sintaxe BPF, aplicados antes de gravar: `tcp port 443`) de **filtros de exibição** (aplicados depois, na análise).

Filtros de exibição úteis:

```text
tls.handshake.type == 1                          # Client Hello: mostra o SNI de cada conexão TLS
tls.handshake.extensions_server_name contains "exemplo"
dns.qry.name.len > 50                            # nomes de consulta muito longos
http.request.method == "POST"
tcp.flags.syn == 1 && tcp.flags.ack == 0         # tentativas de conexão (varreduras)
```

:::caution
Um filtro como `tcp.port == 443 and http` quase nunca retorna nada: o HTTP sobre a porta 443 está cifrado dentro do TLS. Para tráfego cifrado, analise os metadados: SNI, certificado, JA3/JA4, tamanho e periodicidade dos fluxos.
:::

Extraindo os SNIs de uma captura com TShark:

```bash
tshark -r captura.pcap -Y "tls.handshake.type == 1" \
  -T fields -e frame.time -e ip.dst -e tls.handshake.extensions_server_name
```

## Logs de rede

- **Firewall e proxy:** quem falou com quem, quando, quanto e (no proxy) qual URL.
- **Zeek:** gera logs estruturados por protocolo: `conn.log`, `dns.log`, `http.log`, `ssl.log`, `x509.log`, `files.log` e `notice.log`. É a base de muita caçada a beaconing.
- **Suricata:** IDS/IPS por assinatura; grava alertas e metadados em `eve.json`. Exemplo de regra para consultas DNS anormalmente longas:

```text
alert dns $HOME_NET any -> any any (msg:"CYBERGRIMOIRE DNS consulta muito longa - possivel tunelamento"; \
  dns.query; bsize:>100; classtype:policy-violation; sid:9000001; rev:1;)
```

- **NDR:** soluções de Network Detection & Response modelam o comportamento da rede para achar anomalias como beaconing, exfiltração e movimentação lateral.

## Criptografia e autenticação

- **TLS:** handshake, certificados, cadeia de confiança, SNI e, no TLS 1.3, a menor quantidade de metadados visíveis.
- **PKI:** autoridades certificadoras; no Windows, o AD CS fornece a CA interna (e é alvo frequente de abuso, veja [Active Directory](/fundamentos/active-directory/)).
- **MFA:** reduz muito o risco de credencial roubada, mas é contornado por roubo de sessão/token, fadiga de MFA (push bombing) e phishing com proxy reverso (AitM).
- **Ataques clássicos:** MitM; **downgrade** de protocolo (POODLE, FREAK, Logjam); ataques a versões antigas como BEAST (CBC no TLS 1.0). A defesa é desabilitar SSL 3.0, TLS 1.0 e 1.1 e cifras fracas.

## Infraestrutura da internet

- **BGP e ASN:** todo IP público pertence a um sistema autônomo. Saber se um IP é de provedor residencial, de nuvem ou de VPS barata muda a leitura de um alerta.
- **DNS reverso, WHOIS e RDAP:** o RDAP é o sucessor estruturado (JSON) do WHOIS para IPs e domínios.
- **Reputação:** VirusTotal, AbuseIPDB, Shodan, Censys, GreyNoise (este último separa varredura em massa de ataque direcionado). Lembre-se de que consultar um serviço público pode expor o indicador investigado: nunca envie arquivos internos para análise pública sem autorização.
