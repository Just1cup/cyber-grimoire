---
title: Identidade e autenticação
description: "Como um sistema sabe quem você é e o que você pode fazer: identidade, autenticação, autorização e registro; senhas e como elas são guardadas; MFA e as formas de contorná-lo; sessões e tokens; login único (SSO) e federação com Kerberos, SAML, OAuth e OpenID Connect; e onde tudo isso deixa rastros."
nivel: basico
prerequisitos:
  - computacao/dados-e-codificacao
  - redes/jornada-de-uma-requisicao
sidebar:
  order: 1
---

**Em poucas palavras:** antes de deixar alguém fazer qualquer coisa, um sistema precisa responder a três perguntas: **quem é você?** (identidade), **como você prova isso?** (autenticação) e **o que você pode fazer?** (autorização). E deve anotar o que foi feito (registro). Hoje, a maioria dos ataques não "arromba" sistemas: o atacante **entra com uma identidade válida**, roubada ou enganada. Por isso a identidade virou o principal perímetro da segurança. Este capítulo explica senhas, MFA, sessões, login único e federação, e mostra onde cada etapa deixa rastros para a investigação.

## Quatro palavras que parecem iguais

Pense na hospedagem num hotel:

| Conceito | Pergunta | No hotel | No computador |
|---|---|---|---|
| **Identificação** | Quem você diz ser? | "Sou a Marina Costa, tenho reserva." | O nome de usuário `marina.costa` |
| **Autenticação** | Prove. | A recepção confere o documento com foto. | Senha, código do celular, impressão digital |
| **Autorização** | O que você pode fazer? | O cartão abre o quarto 412 e a academia, mas não os outros quartos. | Permissão de ler a pasta do financeiro, mas não a do RH |
| **Registro** (_accounting_ ou auditoria) | O que foi feito? | O sistema da porta anota cada abertura. | Logs de login e de acesso |

Os três últimos formam o modelo **AAA** (_Authentication, Authorization, Accounting_). Separar os conceitos evita confusões comuns em investigação: um **login bem-sucedido** prova que alguém **se autenticou** com a credencial da Marina, e não que **foi a Marina**; e uma ação **autorizada** pode ser maliciosa, se quem a fez roubou a identidade de quem tinha permissão.

## Identidades: pessoas, máquinas e serviços

Uma **identidade digital** é a representação de alguém ou de algo num sistema. Não são só pessoas:

| Tipo | Exemplos na Hanabi Pay | Cuidado especial |
|---|---|---|
| **Pessoas** | `marina.costa`, `rafael.lima` | Phishing, senhas fracas e reutilizadas |
| **Contas administrativas** | `adm.rafael` | Valem muito para o atacante; devem ser poucas e muito protegidas |
| **Contas de serviço** | `svc_backup`, `svc_sql` | Senhas que ninguém troca há anos, muitas permissões, ninguém percebe uso estranho |
| **Computadores** | `HNB-WS-042$` no Active Directory | Também se autenticam na rede |
| **Aplicações e identidades de nuvem** | A aplicação de pagamentos na AWS, um aplicativo registrado no Entra ID | Chaves de acesso esquecidas em código e repositórios |

Cada identidade tem um **identificador** único, que o sistema usa internamente: no Windows, o **SID** (_Security Identifier_, como `S-1-5-21-...-1104`); no Linux, o **UID** (número do usuário: o root é sempre 0); na nuvem, um ID de objeto. O nome pode mudar; o identificador, não. Investigações em logs muitas vezes precisam traduzir um SID ou ID para um nome.

## Autenticação: como provar quem você é

Há três tipos de prova, chamados **fatores**:

| Fator | Ideia | Exemplos |
|---|---|---|
| **Algo que você sabe** | Um segredo | Senha, PIN |
| **Algo que você tem** | Um objeto | Celular com aplicativo autenticador, chave de segurança física, cartão inteligente |
| **Algo que você é** | Uma característica do corpo | Impressão digital, rosto |

### Senhas: o fator mais comum e o mais frágil

Senhas são baratas e universais, mas têm problemas sérios:

- **São reutilizadas:** a mesma senha no e-mail pessoal, numa loja on-line e no trabalho. Quando a loja vaza, a senha do trabalho vaza junto.
- **São adivinháveis:** `Hanabi@2026` atende a qualquer regra de complexidade e é a primeira coisa que um atacante tenta.
- **São entregues de boa vontade:** uma página falsa de login convence muita gente.

Os ataques contra senhas têm nomes próprios, e cada um deixa um rastro diferente nos logs:

| Ataque | Como funciona | Rastro típico |
|---|---|---|
| **Força bruta** | Muitas senhas para **uma** conta | Muitas falhas seguidas numa conta; bloqueio da conta |
| **Pulverização de senhas** (_password spraying_) | **Uma** senha comum (`Verao2026!`) para **muitas** contas, devagar, para não bloquear nenhuma | Poucas falhas por conta, mas muitas contas diferentes a partir da mesma origem |
| **Reaproveitamento de credenciais** (_credential stuffing_) | Pares de usuário e senha vazados de outros sites, testados em massa | Muitas contas, muitas origens, algumas com sucesso |
| **Phishing** | Enganar a pessoa para que digite a senha numa página falsa | Login bem-sucedido de origem incomum, às vezes logo após um clique num e-mail |

O NIST, nas diretrizes de identidade digital (SP 800-63B), recomenda priorizar senhas **longas** em vez de regras complicadas, comparar novas senhas com listas de senhas vazadas e **não** forçar trocas periódicas sem motivo, porque isso leva as pessoas a criar senhas previsíveis (`Hanabi@2026` → `Hanabi@2027`).

### Como um sistema guarda senhas

Um sistema bem feito **nunca guarda a senha**. Ele guarda um **hash** da senha, como você viu em [Dados, codificação e hashes](/computacao/dados-e-codificacao/). No login, calcula o hash do que foi digitado e compara.

Mas um hash comum, como o SHA-256, não basta para senhas, por dois motivos:

1. **É rápido demais.** Uma placa de vídeo calcula bilhões de SHA-256 por segundo, então um atacante que roube a lista de hashes testa todas as senhas prováveis em pouco tempo.
2. **Senhas iguais geram hashes iguais.** Bastaria pré-calcular os hashes das senhas mais comuns uma única vez.

Por isso, senhas são guardadas com funções feitas para isso, **lentas de propósito** e com **sal** (_salt_), um valor aleatório diferente para cada usuário, misturado à senha antes do hash. Assim, a mesma senha gera hashes diferentes em contas diferentes. Exemplos dessas funções: **bcrypt**, **scrypt**, **yescrypt**, **Argon2** e **PBKDF2**.

**Exemplo no Linux:** os hashes ficam em `/etc/shadow`, legível só pelo root. Uma linha, encurtada:

```text
rafael:$y$j9T$Fq2...$Kx7...:20435:0:99999:7:::
```

| Trecho | Significado |
|---|---|
| `rafael` | Usuário |
| `$y$` | Algoritmo: `y` = yescrypt, o padrão no Debian e no Ubuntu atuais (`$6$` seria SHA-512-crypt) |
| `j9T` | Parâmetros de custo do algoritmo |
| `Fq2...` | O sal |
| `Kx7...` | O hash da senha com o sal |
| `20435` | Dia da última troca de senha, contado em dias desde 1º de janeiro de 1970 |
| `0:99999:7` | Dias mínimos e máximos entre trocas, e dias de aviso antes de expirar |

**No Windows** a situação é mais delicada: o hash das senhas locais e do Active Directory, o **hash NT**, é calculado **sem sal** e de forma rápida. Pior: em vários protocolos do Windows, **o próprio hash funciona como senha**, sem que seja preciso quebrá-lo. Isso permite a técnica _pass-the-hash_, explicada em [Windows](/fundamentos/windows/) e [Active Directory](/fundamentos/active-directory/).

## MFA: mais de um fator

A **autenticação multifator** (MFA, _Multi-Factor Authentication_) exige provas de **tipos diferentes**, normalmente uma senha e algo que você tem. Senha e PIN são dois segredos do mesmo tipo, e não contam como MFA.

O MFA reduz muito o risco de uma senha roubada, porque a senha sozinha não basta. Mas as formas de MFA não são iguais:

| Forma | Como funciona | Fraqueza principal |
|---|---|---|
| **SMS** | Código enviado por mensagem | Troca fraudulenta de chip (_SIM swap_), interceptação, phishing |
| **Código temporário (TOTP)** | Aplicativo gera um código de 6 dígitos a cada 30 segundos ([RFC 6238](https://www.rfc-editor.org/rfc/rfc6238)) | A pessoa pode digitar o código numa página falsa |
| **Notificação por push** | "Aprovar login?" no celular | **Fadiga de MFA:** o atacante dispara dezenas de pedidos até a pessoa aprovar por cansaço |
| **Push com número correspondente** | A tela mostra um número que deve ser digitado no celular | Reduz a fadiga, mas ainda pode ser enganada por uma página falsa |
| **FIDO2 / chaves de acesso** (_passkeys_) | Chave física ou do próprio dispositivo, com criptografia ligada ao endereço do site | Resistente a phishing: a chave simplesmente não funciona numa página falsa |

A CISA recomenda o MFA **resistente a phishing**, baseado em FIDO2/WebAuthn ou em certificados, sobretudo para contas administrativas.

### Como o MFA é contornado

O MFA protege o **momento do login**. Os atacantes passaram a atacar o que vem depois, ou a enganar a pessoa durante o login:

- **Roubo de sessão ou de token:** em vez da senha, rouba-se o "crachá" entregue depois do login (veja a próxima seção). Malwares do tipo _infostealer_ roubam cookies de sessão do navegador.
- **Fadiga de MFA** (_push bombing_): pedidos de aprovação repetidos até alguém aceitar.
- **Phishing com proxy reverso** (AitM, _adversary-in-the-middle_): a página falsa repassa tudo, em tempo real, para a página verdadeira. A vítima digita a senha e o código, faz login de verdade, e o atacante captura o cookie de sessão resultante. É o caso **HP-01** da Hanabi Pay, descrito abaixo.
- **Engenharia social no suporte:** convencer a central de atendimento a cadastrar um novo celular para "o usuário que perdeu o aparelho".

## Sessões e tokens: o crachá depois da portaria

Digitar a senha a cada clique seria insuportável. Depois de uma autenticação bem-sucedida, o sistema entrega um **comprovante** que o cliente apresenta nos pedidos seguintes:

- Na web, um **cookie de sessão** guardado pelo navegador.
- Em sistemas modernos e APIs, um **token**: um pacote de dados assinado digitalmente que diz quem é o usuário, para qual aplicação vale e até quando. Um formato muito usado é o **JWT** (_JSON Web Token_, [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519)).
- No Active Directory, um **ticket Kerberos**.

**Analogia:** o crachá de visitante. A portaria confere o documento uma vez (autenticação) e entrega o crachá (token). Daí em diante, as catracas só olham o crachá. **Quem pega o crachá passa pelas catracas**, sem precisar do documento.

Por isso:

- **Um token roubado vale como uma senha com MFA já aprovado**, até expirar ou ser revogado.
- Tokens têm **validade**: curta para os de acesso (minutos ou horas) e mais longa para os de renovação (_refresh tokens_), que permitem obter novos tokens de acesso sem novo login.
- Na resposta a um incidente de identidade, **trocar a senha não basta**: é preciso **revogar as sessões e tokens** existentes, senão o atacante continua dentro com o token antigo.

## Login único e federação

### O problema

Uma empresa usa dezenas de sistemas: e-mail, ERP, sistema de chamados, nuvem. Uma senha diferente para cada um leva a senhas fracas e reutilizadas, e a um pesadelo para desativar o acesso de quem sai da empresa.

### Login único (SSO)

No **login único** (SSO, _Single Sign-On_), a pessoa se autentica **uma vez**, num sistema central, e os outros sistemas **confiam** nesse sistema central. Os papéis:

- **Provedor de identidade** (IdP, _Identity Provider_): quem autentica e emite a prova. Na Hanabi Pay, o **Microsoft Entra ID** para a nuvem e o **Active Directory** para a rede interna.
- **Provedor de serviço** (SP, _Service Provider_), ou "parte confiante": o sistema que recebe a prova e libera o acesso.

**Para a segurança:** o SSO concentra o risco. Por um lado, facilita exigir MFA forte e desativar uma conta em todos os sistemas de uma vez. Por outro, uma identidade comprometida no IdP abre **todos** os sistemas, e comprometer o próprio IdP é o prêmio máximo de um atacante.

### Os protocolos

| Protocolo | Para que serve | Onde aparece | Detalhe |
|---|---|---|---|
| **Kerberos** | Autenticação dentro de uma rede corporativa, com tickets | Active Directory | [Active Directory](/fundamentos/active-directory/) |
| **SAML 2.0** (_Security Assertion Markup Language_) | SSO na web: o IdP entrega ao serviço uma "declaração" (_assertion_) assinada, em XML, dizendo quem é o usuário | Sistemas corporativos mais antigos, integrações empresariais | O ataque _Golden SAML_ forja essas declarações; veja [Casos reais](/ameacas/casos-reais/) |
| **OAuth 2.0** | **Delegação de autorização:** permitir que um aplicativo acesse algo em seu nome, sem receber sua senha ("este aplicativo quer ler seus e-mails") | Integrações entre aplicativos, APIs | [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) |
| **OpenID Connect** (OIDC) | **Autenticação** construída sobre o OAuth 2.0: o "Entrar com Microsoft/Google" | Aplicativos web e móveis modernos | Entrega um _ID token_ (JWT) |

Uma confusão frequente: o OAuth 2.0, sozinho, **não** diz quem é o usuário; ele concede acesso. Ataques de **consentimento OAuth** exploram isso: um aplicativo malicioso pede permissão para "ler seus e-mails", a pessoa clica em "Aceitar" e o aplicativo passa a ter acesso contínuo, sem precisar da senha e sem ser afetado pela troca dela. Revisar os aplicativos com permissões concedidas faz parte da resposta a incidentes de nuvem ([Nuvem](/nuvem-automacao/nuvem/)).

## Autorização: o que cada identidade pode fazer

Autenticada a identidade, o sistema decide o que ela pode fazer:

- **Permissões** dizem quem pode ler, alterar ou executar cada recurso ([Sistemas operacionais](/computacao/sistemas-operacionais/)).
- **Funções** (RBAC, _Role-Based Access Control_, "controle de acesso baseado em funções") agrupam permissões por função de trabalho: "analista financeiro", "administrador de servidores". Dá-se a função à pessoa, e não permissão por permissão.
- **Menor privilégio:** cada identidade com o mínimo necessário, pelo tempo necessário.
- **Acesso privilegiado sob demanda** (JIT, _just-in-time_): o administrador pede a permissão elevada quando precisa, com justificativa, e ela expira sozinha. Isso reduz o tempo em que uma conta poderosa fica exposta.

### O ciclo de vida das contas

Contas nascem quando alguém entra na empresa, mudam quando a pessoa muda de área e devem morrer quando ela sai. Na prática, falhas desse ciclo são uma fonte constante de risco:

- **Acúmulo de permissões:** quem passou por três áreas costuma manter as permissões das três.
- **Contas órfãs:** contas de ex-funcionários ou de projetos encerrados, ativas e sem dono. Ninguém percebe quando são usadas.
- **Contas de serviço eternas:** criadas por alguém que já saiu, com senha que nunca mudou e permissões de administrador "porque era mais fácil".

## Onde a identidade deixa rastros

Cada autenticação e cada uso de permissão pode gerar um registro. As principais fontes, que você vai estudar a fundo nos próximos capítulos:

| Onde | O que registra | Exemplo | Capítulo |
|---|---|---|---|
| **Windows** (log de Segurança) | Logons bem-sucedidos e com falha, uso de privilégios | Eventos 4624 (logon) e 4625 (falha) | [Windows](/fundamentos/windows/) |
| **Controladores de domínio** | Pedidos de tickets Kerberos, autenticações NTLM | Eventos 4768, 4769 e 4776 | [Active Directory](/fundamentos/active-directory/) |
| **Linux** | Logins por SSH, uso do `sudo` | `/var/log/auth.log` ou o journal | [Linux](/fundamentos/linux/) |
| **Entra ID** | Logins na nuvem, com aplicativo, IP, resultado do MFA e do acesso condicional | Logs de entrada (_sign-in logs_) | [Nuvem](/nuvem-automacao/nuvem/) |

Um exemplo simplificado de log de entrada do Entra ID, com os campos que mais importam:

```json
{
  "createdDateTime": "2026-11-18T15:47:10Z",
  "userPrincipalName": "marina.costa@hanabipay.example",
  "appDisplayName": "OfficeHome",
  "ipAddress": "203.0.113.45",
  "location": { "city": "Amsterdam", "countryOrRegion": "NL" },
  "status": { "errorCode": 0 },
  "authenticationRequirement": "multiFactorAuthentication",
  "conditionalAccessStatus": "success"
}
```

*(Registro fictício e simplificado.)*

**Como ler:** a conta da Marina entrou com sucesso (`errorCode` 0) no portal do Office, a partir de um IP na Holanda, e o MFA foi exigido e cumprido. **O que esse registro não diz:** se quem estava do outro lado era a Marina. Um login "com MFA" vindo de um país onde ela não está é exatamente o que um phishing com proxy reverso produz.

## O caso HP-01, pela ótica da identidade

Lembre o caso **HP-01: Fatura urgente**, da [Hanabi Pay](/comece-aqui/hanabi-pay/). Com o que você aprendeu, dá para entender o mecanismo:

1. **18/11/2026, 15h41 (UTC):** a Marina recebe um e-mail de "fatura vencida" com um link para `login-microsoftonline.example`, uma página idêntica à da Microsoft.
2. **15h46:** ela digita usuário e senha. A página falsa repassa tudo, em tempo real, para a página verdadeira da Microsoft (proxy reverso).
3. A Microsoft pede o MFA; a página falsa mostra o mesmo pedido; a Marina aprova no celular, porque, para ela, está tudo normal.
4. A Microsoft entrega o **cookie de sessão**, que passa pela página falsa e é capturado pelo atacante.
5. **15h47:** o atacante usa o cookie a partir de `203.0.113.45`. O log mostra um login bem-sucedido, **com MFA cumprido**, de outro país.
6. **17h50:** com a sessão, o atacante cria na caixa de correio da Marina uma regra que encaminha para fora os e-mails com "pagamento".

**Lições:** o MFA funcionou como projetado e mesmo assim foi contornado; trocar só a senha não expulsaria o atacante, porque ele tem a sessão; e as evidências estão em lugares diferentes: o gateway de e-mail (a mensagem), o proxy (o clique), o Entra ID (os logins) e o log de auditoria do Microsoft 365 (a regra criada). As defesas mais eficazes aqui seriam MFA resistente a phishing (FIDO2), políticas de acesso condicional que exijam dispositivo gerenciado e alertas para logins de locais improváveis.

## Exercícios

1. Classifique como identificação, autenticação, autorização ou registro: (a) digitar `marina.costa`; (b) aprovar o push no celular; (c) o sistema impedir a Marina de abrir a pasta do RH; (d) o evento 4624 gravado no log.
2. Um log mostra uma falha de login em cada uma de 300 contas diferentes, todas a partir do mesmo IP, ao longo de duas horas. Qual ataque isso sugere? Por que ele não dispara o bloqueio de contas?
3. Por que guardar senhas com SHA-256, mesmo sem guardar a senha em si, é uma má prática?
4. Uma conta foi comprometida por roubo de cookie de sessão. A equipe trocou a senha. Por que isso pode não bastar?
5. Senha mais código de SMS é MFA? E senha mais "pergunta secreta"? Explique.
6. Qual a diferença entre OAuth 2.0 e OpenID Connect? Por que um aplicativo malicioso com consentimento OAuth continua com acesso depois que a vítima troca a senha?

<details>
<summary>Respostas comentadas</summary>

1. (a) Identificação. (b) Autenticação (um segundo fator). (c) Autorização. (d) Registro.
2. **Pulverização de senhas** (_password spraying_): uma ou poucas senhas tentadas em muitas contas. Como cada conta recebe só uma falha, nenhuma atinge o limite de bloqueio. A detecção olha a **origem** (muitas contas a partir de um IP) e não a conta.
3. Porque o SHA-256 é rápido e não tem sal: quem roubar os hashes testa bilhões de senhas por segundo e reconhece de imediato senhas iguais em contas diferentes. Senhas devem usar funções lentas e com sal, como bcrypt, scrypt, yescrypt ou Argon2.
4. Porque o atacante não precisa da senha: ele já tem uma sessão autenticada. É preciso **revogar as sessões e os tokens** da conta, verificar se ele registrou um novo método de MFA ou criou regras e permissões, e só então considerar a conta limpa.
5. Senha mais SMS é MFA, porque são fatores de tipos diferentes (sabe e tem), embora seja uma forma fraca de MFA. Senha mais pergunta secreta **não** é: são dois segredos, do mesmo tipo.
6. O OAuth 2.0 **delega autorização**: permite que um aplicativo acesse recursos em seu nome. O OpenID Connect acrescenta a **autenticação**, dizendo quem é o usuário. O aplicativo malicioso recebeu um **token de acesso** próprio, autorizado pelo consentimento, que não depende da senha. Para cortar o acesso, é preciso revogar o consentimento e os tokens do aplicativo.

</details>

## Fontes

- NIST. [SP 800-63-4: Digital Identity Guidelines](https://csrc.nist.gov/pubs/sp/800/63/4/final) e [SP 800-63B-4: Authentication and Authenticator Management](https://csrc.nist.gov/pubs/sp/800/63/b/4/final), 2025.
- CISA. [Implementing Phishing-Resistant MFA](https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf), 2022.
- W3C. [Web Authentication (WebAuthn)](https://www.w3.org/TR/webauthn-3/); FIDO Alliance. [Passkeys](https://fidoalliance.org/passkeys/).
- IETF. [RFC 6238 (TOTP)](https://www.rfc-editor.org/rfc/rfc6238), [RFC 6749 (OAuth 2.0)](https://www.rfc-editor.org/rfc/rfc6749), [RFC 7519 (JWT)](https://www.rfc-editor.org/rfc/rfc7519), [RFC 4120 (Kerberos V5)](https://www.rfc-editor.org/rfc/rfc4120), [RFC 9106 (Argon2)](https://www.rfc-editor.org/rfc/rfc9106).
- OpenID Foundation. [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html); OASIS. [SAML 2.0](https://docs.oasis-open.org/security/saml/v2.0/).
- Microsoft Learn. [Security identifiers](https://learn.microsoft.com/windows-server/identity/ad-ds/manage/understand-security-identifiers), [Sign-in logs in Microsoft Entra ID](https://learn.microsoft.com/entra/identity/monitoring-health/concept-sign-ins) e [Token theft playbook](https://learn.microsoft.com/security/operations/token-theft-playbook).
- Linux man-pages. [shadow(5)](https://man7.org/linux/man-pages/man5/shadow.5.html) e [crypt(5)](https://man7.org/linux/man-pages/man5/crypt.5.html).
- MITRE ATT&CK. [T1110 Brute Force](https://attack.mitre.org/techniques/T1110/) (inclui .003 Password Spraying e .004 Credential Stuffing), [T1621 Multi-Factor Authentication Request Generation](https://attack.mitre.org/techniques/T1621/), [T1539 Steal Web Session Cookie](https://attack.mitre.org/techniques/T1539/), [T1557 Adversary-in-the-Middle](https://attack.mitre.org/techniques/T1557/).
