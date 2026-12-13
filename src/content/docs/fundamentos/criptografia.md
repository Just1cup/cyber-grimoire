---
title: Criptografia aplicada
description: "Criptografia sem matemática pesada: o que ela garante, chaves simétricas e assimétricas, troca de chaves, assinaturas digitais, certificados e cadeias de confiança (PKI), o funcionamento do TLS, os ataques clássicos contra ele e como atacantes também usam criptografia, do ransomware ao tráfego de comando e controle."
nivel: basico
prerequisitos:
  - computacao/dados-e-codificacao
  - redes/jornada-de-uma-requisicao
sidebar:
  order: 2
---

**Em poucas palavras:** criptografia é o conjunto de técnicas que permite **esconder** informação de quem não tem a chave, **detectar** se ela foi alterada e **provar** quem a produziu. Ela está por trás do cadeado do navegador, do Wi-Fi, do disco protegido do notebook, das assinaturas que garantem que uma atualização veio mesmo da Microsoft e dos tickets do Active Directory. Para quem defende, entender criptografia serve a duas coisas: saber o que ela **protege** (e o que continua visível) e reconhecer quando atacantes a usam **contra** você.

## O que a criptografia garante

Os objetivos da segurança da informação costumam ser resumidos em três palavras, a **tríade CID** (em inglês, CIA):

- **Confidencialidade:** só quem deve consegue ler.
- **Integridade:** ninguém altera sem que se perceba.
- **Disponibilidade:** a informação está acessível quando necessário.

A criptografia ajuda diretamente nas duas primeiras e acrescenta mais duas garantias:

- **Autenticidade:** saber quem produziu a informação.
- **Não repúdio:** quem assinou não consegue negar depois que assinou.

A disponibilidade, ela não garante, e pode até prejudicar: um ransomware usa criptografia justamente para tornar os dados **indisponíveis** para o dono.

## Um pouco de história

Júlio César, segundo a tradição, trocava cada letra das mensagens militares pela que vinha três posições depois no alfabeto: `A` virava `D`. Era fácil de usar e fácil de quebrar. Durante séculos, a criptografia foi uma disputa entre quem criava cifras e quem as quebrava, até o caso mais famoso, a máquina **Enigma** usada pela Alemanha na Segunda Guerra, quebrada por equipes polonesas e britânicas.

A era moderna começa nos anos 1970: o **DES** vira padrão nos EUA em 1977 e, no mesmo período, surge a ideia revolucionária da **criptografia de chave pública** (Diffie e Hellman, 1976; RSA, 1977), que você verá adiante. Em 2001, o NIST escolhe o **AES** como novo padrão, o algoritmo que hoje protege quase tudo. Uma lição dessa história orienta a prática atual: **a segurança deve estar na chave, não em esconder o algoritmo**. Os algoritmos modernos são públicos e foram atacados por especialistas do mundo todo durante anos; o segredo é só a chave.

## Criptografia simétrica: uma chave para trancar e abrir

### Como funciona

Na criptografia **simétrica**, a **mesma chave** cifra e decifra. A mensagem original (o **texto claro**) passa pelo algoritmo com a chave e vira o **texto cifrado**, que parece lixo aleatório. Com a mesma chave, o processo se inverte.

<figure class="figura">
<a href="/figuras/cripto-simetrica.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/cripto-simetrica-vertical.svg">
<img src="/figuras/cripto-simetrica.svg" width="1010" height="412" loading="lazy" alt="Figura 1, criptografia simétrica. O texto claro “fatura 1234” passa pelo AES com a chave K e vira o texto cifrado 9f 3a c1 07..., ilegível, que parece lixo aleatório. Passando de novo pelo AES com a mesma chave K, volta a ser “fatura 1234”.">
</picture>
</a>
</figure>

**Analogia:** um cofre com uma chave. Quem tem cópia da chave abre e fecha.

O algoritmo simétrico padrão é o **AES** (_Advanced Encryption Standard_), com chaves de 128 ou 256 bits. Ele é rápido o bastante para cifrar discos inteiros e conexões de rede em tempo real. Um bom algoritmo, com chave longa, não é quebrado "tentando todas as chaves": há mais chaves possíveis de 128 bits do que seria possível testar com todos os computadores do mundo durante bilhões de anos.

### O problema da distribuição de chaves

Se a mesma chave cifra e decifra, **como entregá-la ao outro lado** sem que ninguém a intercepte? Mandar a chave pela mesma rede onde está o espião anula tudo. Durante muito tempo, a solução era física: mensageiros com malas de chaves. Na internet, onde você conversa com milhões de sites que nunca viu, isso é impossível. A solução veio com a criptografia assimétrica.

## Criptografia assimétrica: um par de chaves

Na criptografia **assimétrica**, ou de **chave pública**, cada participante tem um **par** de chaves matematicamente ligadas:

- A **chave pública** pode ser distribuída para qualquer pessoa.
- A **chave privada** fica só com o dono, e nunca deve ser compartilhada.

O que uma chave faz, só a outra desfaz:

| Uso | Quem usa qual chave | Resultado |
|---|---|---|
| **Cifrar para alguém** | Qualquer pessoa cifra com a chave **pública** do destinatário | Só o dono da chave **privada** consegue ler |
| **Assinar** | O dono "assina" com a sua chave **privada** | Qualquer pessoa confere a assinatura com a chave **pública** |

**Analogia:** um cadeado aberto que você distribui à vontade (a chave pública). Qualquer pessoa pode fechar uma caixa com ele, mas só você tem a chave que abre (a chave privada).

Os algoritmos mais usados são o **RSA** e os de **curvas elípticas** (ECC, como ECDSA e Ed25519), que oferecem a mesma segurança com chaves menores. A criptografia assimétrica é **muito mais lenta** que a simétrica, por isso, na prática, as duas trabalham juntas: a assimétrica é usada para combinar uma chave simétrica, e a simétrica cifra os dados. Isso se chama **criptografia híbrida**, e é como funcionam o TLS, o e-mail cifrado e, infelizmente, o ransomware.

### Troca de chaves: combinar um segredo em público

O **Diffie-Hellman** (e sua versão com curvas elípticas, ECDHE) permite que dois lados que nunca se falaram **combinem uma chave secreta** trocando mensagens que qualquer um pode ver, sem que o observador consiga descobrir a chave.

**Analogia das tintas:** os dois combinam em público uma cor base, amarelo. Cada um escolhe uma cor secreta e mistura com o amarelo: Ana manda "amarelo + vermelho secreto" e Bruno manda "amarelo + azul secreto". Cada um mistura a sua cor secreta na mistura recebida, e os dois chegam à mesma cor final, amarelo + vermelho + azul. Quem viu as misturas em trânsito não consegue "desmisturar" as tintas para descobrir as cores secretas.

Quando as chaves de troca são descartadas a cada sessão, ganha-se **sigilo futuro** (_forward secrecy_): mesmo que a chave privada do servidor seja roubada no futuro, as conversas gravadas no passado continuam protegidas. O TLS 1.3 exige isso.

## Hashes e códigos de autenticação

Você conheceu os **hashes** em [Dados, codificação e hashes](/computacao/dados-e-codificacao/): impressões digitais de tamanho fixo que mudam completamente com qualquer alteração. Sozinho, um hash prova integridade só se ele próprio estiver protegido: quem altera o arquivo pode também recalcular o hash.

O **HMAC** (_Hash-based Message Authentication Code_) resolve isso misturando uma **chave secreta** ao cálculo. Só quem tem a chave produz o HMAC correto, então ele prova integridade **e** que a mensagem veio de quem conhece a chave. É muito usado em APIs e em tokens.

## Assinaturas digitais

Uma **assinatura digital** combina hash e criptografia assimétrica:

1. Calcula-se o hash do documento.
2. O autor "cifra" esse hash com a sua **chave privada**: isso é a assinatura.
3. Quem recebe calcula o hash do documento recebido e usa a **chave pública** do autor para conferir a assinatura. Se bater, o documento não mudou e foi assinado por quem tem aquela chave privada.

Assinaturas estão em toda parte na segurança:

| Onde | O que garante |
|---|---|
| **Assinatura de código** (_code signing_) | Que um programa ou driver veio do fabricante e não foi alterado. O Windows mostra o "editor verificado" |
| **Inicialização segura** (_Secure Boot_) | Que cada etapa do boot é a original ([Como um computador funciona](/computacao/como-funciona-um-computador/)) |
| **Certificados TLS** | Que a chave pública de um site foi conferida por uma autoridade |
| **Tokens** (JWT, declarações SAML) | Que o token foi emitido pelo provedor de identidade e não foi forjado ([Identidade e autenticação](/fundamentos/identidade-e-autenticacao/)) |
| **Atualizações de software** | Que o pacote baixado é o original |

**Relação com a segurança:** uma assinatura válida prova **quem assinou**, e não que o conteúdo é bom. Atacantes já roubaram chaves de assinatura de empresas legítimas para assinar malware, e ataques à cadeia de suprimentos inserem código malicioso **antes** da assinatura, como no caso SolarWinds ([Casos reais](/ameacas/casos-reais/)). Assinatura válida reduz a suspeita; não a elimina.

## Certificados e PKI: em quem confiar

### O problema

A criptografia assimétrica resolve a troca de chaves, mas cria outro problema: quando o navegador recebe a chave pública de `www.hanabipay.example`, como sabe que ela é **mesmo** do site, e não de um atacante no meio do caminho?

### Certificados

Um **certificado digital** (padrão **X.509**, [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280)) é um documento que liga uma chave pública a uma identidade e vem **assinado por uma autoridade certificadora** (AC, ou CA, _Certificate Authority_). Seus campos principais:

| Campo | Exemplo | Significado |
|---|---|---|
| **Sujeito** (_Subject_) | `CN=www.hanabipay.example` | A quem o certificado pertence |
| **Nomes alternativos** (SAN) | `www.hanabipay.example`, `hanabipay.example` | Todos os nomes para os quais vale. É este campo que os navegadores conferem |
| **Emissor** (_Issuer_) | `CN=Exemplo CA Intermediaria R3` | Quem assinou |
| **Validade** | De 01/11/2026 a 30/01/2027 | Fora desse período, o certificado é recusado |
| **Chave pública** | (dados da chave) | A chave do site |
| **Assinatura** | (dados da assinatura) | A prova de que o emissor conferiu e assinou |

### A cadeia de confiança

Os navegadores e sistemas operacionais vêm com uma lista de **autoridades raiz** em que confiam, o **repositório de confiança** (_trust store_). As raízes assinam autoridades **intermediárias**, que assinam os certificados dos sites:

<figure class="figura">
<a href="/figuras/cadeia-certificados.svg" title="Abrir a figura em tamanho cheio">
<picture>
<source media="(max-width: 50rem)" srcset="/figuras/cadeia-certificados-vertical.svg">
<img src="/figuras/cadeia-certificados.svg" width="1010" height="506" loading="lazy" alt="Figura 2, a cadeia de confiança dos certificados, em três etapas ligadas por setas “assina”. A AC Raiz já vem instalada no sistema e fica guardada offline; ela assina a AC Intermediária, que trabalha no dia a dia emitindo os certificados dos sites; a intermediária assina o certificado de www.hanabipay.example, apresentado pelo servidor. Nota: o navegador confere de trás para a frente, do certificado do site até uma raiz do repositório de confiança.">
</picture>
</a>
</figure>

O navegador sobe a cadeia conferindo cada assinatura até chegar a uma raiz em que confia. Esse sistema de autoridades, certificados, regras e repositórios se chama **PKI** (_Public Key Infrastructure_, "infraestrutura de chaves públicas").

Outros mecanismos completam a PKI:

- **Revogação:** um certificado cuja chave vazou pode ser revogado antes de vencer, por listas (CRL) ou consultas on-line (OCSP).
- **Transparência de certificados** (CT, _Certificate Transparency_): as autoridades publicam todos os certificados emitidos em registros públicos e auditáveis. Qualquer pessoa pode consultar, por exemplo no site crt.sh, todos os certificados já emitidos para um domínio. Isso ajuda a descobrir certificados emitidos indevidamente e é uma fonte valiosa de threat intel ([Threat intel e hunting](/ameacas/threat-intel-e-hunting/)).
- **Autoridades gratuitas e automáticas**, como a Let's Encrypt, tornaram o HTTPS universal. Também tornaram trivial para um atacante obter um certificado válido para o **próprio** domínio falso. Por isso **o cadeado não significa "site confiável"**: significa só "conexão cifrada com quem controla esse nome".

### PKI interna e o AD CS

Empresas também têm autoridades certificadoras **internas**, para emitir certificados de servidores internos, de Wi-Fi corporativo e de login com cartão inteligente. No Windows, esse papel é do **AD CS** (_Active Directory Certificate Services_), que fornece a CA interna. Ele é alvo frequente de abuso: modelos de certificado mal configurados podem permitir que um usuário comum obtenha um certificado que o autentica como administrador. Os detalhes estão em [Active Directory](/fundamentos/active-directory/).

## TLS por dentro

Você acompanhou o aperto de mão do TLS em [A jornada de uma requisição](/redes/jornada-de-uma-requisicao/). Agora, com as peças acima, dá para entender o que cada etapa faz no **TLS 1.3** ([RFC 8446](https://www.rfc-editor.org/rfc/rfc8446)):

1. **ClientHello:** o cliente envia as versões e os algoritmos que aceita, o nome do site (SNI) e a sua parte da troca de chaves (ECDHE).
2. **ServerHello:** o servidor escolhe os algoritmos e envia a sua parte da troca de chaves. A partir daqui, os dois já calcularam uma chave secreta comum, e **o resto do aperto de mão segue cifrado**.
3. **Certificado e prova de posse:** o servidor envia o certificado e uma assinatura feita com a chave privada correspondente, provando que é o dono do certificado, e não alguém que o copiou.
4. **Verificação:** o cliente confere a cadeia, a validade e o nome.
5. **Dados:** toda a conversa segue cifrada com AES (ou ChaCha20) e protegida contra alteração.

### O que um observador da rede ainda vê

| Versão | Visível sem as chaves |
|---|---|
| **TLS 1.2** | IPs, portas, SNI, a lista de algoritmos e **o certificado do servidor**, que trafega em claro |
| **TLS 1.3** | IPs, portas, SNI e a lista de algoritmos. **O certificado vai cifrado** |
| **TLS 1.3 com ECH** (_Encrypted Client Hello_, em adoção) | IPs e portas; o nome real do site também fica cifrado |

Cada versão mais nova esconde mais metadados. Isso é ótimo para a privacidade e obriga a defesa a se apoiar cada vez mais em IPs, volumes, ritmo das conexões, impressões digitais do cliente (JA3/JA4) e na telemetria dos próprios computadores ([Pacotes e análise de tráfego](/redes/pacotes-e-trafego/)).

### Ataques clássicos contra o TLS

| Ataque | Ideia | Exemplos | Defesa |
|---|---|---|---|
| **Intermediário** (MitM) | Interceptar a conexão apresentando um certificado falso | Wi-Fi falso, ARP spoofing, proxy malicioso | Verificação rigorosa de certificados; nunca ignorar avisos |
| **Rebaixamento** (_downgrade_) | Forçar os dois lados a negociar uma versão ou algoritmo antigo e fraco | POODLE (SSL 3.0, 2014), FREAK (2015), Logjam (2015) | Desabilitar SSL 3.0, TLS 1.0 e 1.1 e algoritmos fracos |
| **Falhas em modos antigos de cifra** | Explorar fraquezas de construções antigas | BEAST (modo CBC no TLS 1.0, 2011) | Usar TLS 1.2 com algoritmos modernos, ou TLS 1.3 |

O TLS 1.0 e o 1.1 foram oficialmente descontinuados pela IETF em 2021 ([RFC 8996](https://www.rfc-editor.org/rfc/rfc8996)). Um servidor que ainda os aceita é um achado de auditoria.

### Na prática: inspecionar um certificado

**Problema:** um alerta cita uma conexão para `203.0.113.10:443`. Que certificado esse servidor apresenta? Para quem ele foi emitido, por quem, e desde quando?

```bash
openssl s_client -connect 203.0.113.10:443 -servername www.fornecedor.example </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

| Parte | Significado |
|---|---|
| `openssl s_client` | Abre uma conexão TLS como cliente, sem navegador |
| `-connect IP:porta` | Onde conectar |
| `-servername nome` | Envia o SNI; sem ele, servidores com vários sites podem devolver outro certificado |
| `</dev/null` | Não envia nada depois do aperto de mão, para a conexão fechar sozinha |
| `2>/dev/null` | Esconde as mensagens de diagnóstico |
| `\| openssl x509` | Lê o certificado recebido |
| `-noout -subject -issuer -dates -ext subjectAltName` | Mostra só o sujeito, o emissor, as datas e os nomes alternativos |

Saída de exemplo (fictícia):

```text
subject=CN=www.fornecedor.example
issuer=C=US, O=Exemplo Certificados, CN=Exemplo CA Intermediaria R3
notBefore=Nov  1 00:00:00 2026 GMT
notAfter=Jan 30 23:59:59 2027 GMT
X509v3 Subject Alternative Name:
    DNS:www.fornecedor.example, DNS:fornecedor.example
```

**Interpretação:** um certificado comum, de uma autoridade pública, para o nome esperado, com validade de 90 dias.

**O que seria suspeito:** um certificado **autoassinado** (emissor igual ao sujeito) num servidor que deveria ser público; um nome que não tem nada a ver com o serviço; um certificado emitido **ontem** para um domínio que imita uma marca conhecida; ou certificados com valores padrão de ferramentas de ataque. Alguns frameworks de comando e controle, quando mal configurados, usam certificados com campos padrão facilmente reconhecíveis.

**Cuidado:** conectar a um servidor suspeito a partir da rede da empresa revela ao atacante que alguém está investigando. Faça isso de uma rede isolada, ou consulte fontes passivas, como os registros de transparência e os logs `x509.log` do Zeek, que já guardaram o certificado.

## Criptografia em repouso

Proteger dados **armazenados** é tão importante quanto proteger dados em trânsito:

- **Disco inteiro:** o **BitLocker** no Windows e o **LUKS** no Linux cifram o disco. Um notebook roubado e desligado não entrega os dados, desde que a chave não esteja exposta.
- **Arquivos e bancos de dados:** colunas sensíveis, como números de cartão, cifradas pela aplicação.
- **Nuvem:** os provedores cifram o armazenamento, e as chaves ficam em serviços de gestão de chaves (KMS). Quem controla a chave controla os dados.

O ponto fraco quase nunca é o algoritmo, e sim as **chaves**: guardadas junto com os dados, esquecidas num repositório de código, compartilhadas por e-mail ou com acesso amplo demais. Gerenciar chaves (gerar, guardar, girar, revogar) é a parte difícil, e o NIST dedica a ela uma série inteira de recomendações (SP 800-57).

## Quando o atacante usa criptografia

A mesma tecnologia que protege a empresa serve ao atacante:

| Uso malicioso | Como funciona | O que a defesa observa |
|---|---|---|
| **Ransomware** | Criptografia híbrida: cada arquivo é cifrado com uma chave AES aleatória, e essas chaves são cifradas com a chave **pública** do atacante. Sem a chave privada, que só ele tem, não há como recuperar | Muitos arquivos modificados em pouco tempo, extensões novas, notas de resgate, apagamento de cópias de sombra |
| **Comando e controle sobre TLS** | O malware conversa com o atacante por HTTPS, misturado ao tráfego normal | Metadados: destinos novos, beaconing, certificados estranhos, JA3/JA4 |
| **Código assinado com certificado roubado** | O malware parece vir de um fabricante legítimo | Assinaturas de editores incomuns no ambiente, certificados revogados |
| **Rebaixamento de algoritmos no Kerberos** | Pedir tickets com RC4, um algoritmo fraco, para quebrar senhas offline (Kerberoasting) | Tickets com tipo de criptografia `0x17` ([Active Directory](/fundamentos/active-directory/)) |

## Para quem já tem experiência: criptografia pós-quântica

Computadores quânticos suficientemente grandes, que ainda não existem, quebrariam o RSA e as curvas elípticas usados hoje. Como dados gravados agora podem ser decifrados no futuro ("colha agora, decifre depois"), o NIST publicou em agosto de 2024 os primeiros padrões de **criptografia pós-quântica**: FIPS 203 (ML-KEM, para troca de chaves), FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA), estes dois para assinaturas. Navegadores e serviços já começaram a adotar trocas de chaves híbridas, que combinam um algoritmo clássico com o ML-KEM. Os algoritmos simétricos, como o AES-256, são considerados seguros contra ataques quânticos com chaves longas.

## Exercícios

1. Qual a diferença entre cifrar e codificar? E entre cifrar e calcular um hash?
2. Por que o TLS usa criptografia assimétrica **e** simétrica, em vez de só uma delas?
3. A Marina diz: "o site tinha cadeado, então era seguro". O que o cadeado garante, e o que não garante?
4. Um ransomware cifrou os arquivos do `FS01`. A equipe encontrou no disco a chave **pública** usada pelo ransomware. Isso permite recuperar os arquivos? Por quê?
5. Um certificado tem `subject=CN=localhost` e `issuer=CN=localhost` e está num servidor que recebe conexões periódicas de uma estação. O que isso sugere?
6. Por que o sigilo futuro (_forward secrecy_) importa para quem grava tráfego hoje esperando roubar a chave do servidor amanhã?

<details>
<summary>Respostas comentadas</summary>

1. Codificar (Base64, por exemplo) só muda a representação, e qualquer pessoa desfaz, sem chave. Cifrar esconde o conteúdo e exige a chave para desfazer. Um hash não se desfaz: ele resume os dados numa impressão digital, usada para identificar e verificar, e não para esconder e recuperar.
2. A assimétrica resolve o problema de combinar uma chave com alguém que você nunca viu, mas é lenta. A simétrica é rápida, mas exige uma chave compartilhada. O TLS usa a assimétrica para autenticar o servidor e combinar uma chave, e a simétrica para cifrar os dados: é a criptografia híbrida.
3. Garante que a conexão é **cifrada** e que o servidor controla o nome mostrado na barra de endereço, conforme conferido por uma autoridade. Não garante que o site é legítimo ou bem-intencionado: um site de phishing em `login-microsoftonline.example` pode ter um certificado perfeitamente válido para esse nome falso.
4. Não. A chave pública só serve para **cifrar** (fechar o cadeado). Para decifrar as chaves dos arquivos, seria preciso a chave **privada**, que fica com o atacante. A recuperação depende de backups, de falhas na implementação do ransomware ou de chaves divulgadas por autoridades.
5. Um certificado **autoassinado** com valores genéricos, num servidor que recebe conexões periódicas, é compatível com infraestrutura montada às pressas ou com uma ferramenta de comando e controle. Não é prova: equipamentos internos e ambientes de teste também usam certificados assim. O próximo passo é ver a quem pertence o IP, qual processo da estação faz as conexões e se esse certificado aparece em fontes de threat intel.
6. Sem sigilo futuro, quem gravou o tráfego cifrado poderia decifrá-lo depois, se um dia roubasse a chave privada do servidor. Com sigilo futuro, cada sessão usou chaves temporárias, já descartadas; roubar a chave do servidor não abre as conversas antigas.

</details>

## Fontes

- NIST. [FIPS 197: Advanced Encryption Standard (AES)](https://csrc.nist.gov/pubs/fips/197/final), [FIPS 186-5: Digital Signature Standard](https://csrc.nist.gov/pubs/fips/186-5/final) e [SP 800-57 Part 1 Rev. 5: Recommendation for Key Management](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final).
- NIST. [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final), [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) e [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) (criptografia pós-quântica), 2024.
- IETF. [RFC 8446 (TLS 1.3)](https://www.rfc-editor.org/rfc/rfc8446), [RFC 8996 (descontinuação do TLS 1.0 e 1.1)](https://www.rfc-editor.org/rfc/rfc8996), [RFC 7457 (resumo de ataques conhecidos ao TLS)](https://www.rfc-editor.org/rfc/rfc7457).
- IETF. [RFC 5280 (certificados X.509)](https://www.rfc-editor.org/rfc/rfc5280), [RFC 6960 (OCSP)](https://www.rfc-editor.org/rfc/rfc6960), [RFC 9162 (Certificate Transparency 2.0)](https://www.rfc-editor.org/rfc/rfc9162), [RFC 2104 (HMAC)](https://www.rfc-editor.org/rfc/rfc2104).
- Diffie, W.; Hellman, M. _New Directions in Cryptography_. IEEE Transactions on Information Theory, 1976.
- NVD. [CVE-2014-3566 (POODLE)](https://nvd.nist.gov/vuln/detail/CVE-2014-3566), [CVE-2015-0204 (FREAK)](https://nvd.nist.gov/vuln/detail/CVE-2015-0204), [CVE-2015-4000 (Logjam)](https://nvd.nist.gov/vuln/detail/CVE-2015-4000), [CVE-2011-3389 (BEAST)](https://nvd.nist.gov/vuln/detail/CVE-2011-3389).
- OpenSSL. [openssl-s_client(1)](https://docs.openssl.org/master/man1/openssl-s_client/) e [openssl-x509(1)](https://docs.openssl.org/master/man1/openssl-x509/).
- Microsoft Learn. [BitLocker overview](https://learn.microsoft.com/windows/security/operating-system-security/data-protection/bitlocker/) e [Active Directory Certificate Services overview](https://learn.microsoft.com/windows-server/identity/ad-cs/active-directory-certificate-services-overview).
- MITRE ATT&CK. [T1486 Data Encrypted for Impact](https://attack.mitre.org/techniques/T1486/), [T1573 Encrypted Channel](https://attack.mitre.org/techniques/T1573/), [T1553.002 Code Signing](https://attack.mitre.org/techniques/T1553/002/), [T1558.003 Kerberoasting](https://attack.mitre.org/techniques/T1558/003/).
