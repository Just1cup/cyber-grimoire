# Guia de contribuição

Obrigado por querer contribuir com o Cyber Grimoire! Este grimório é feito pela comunidade, para a comunidade, e toda ajuda conta: de um erro de digitação a um capítulo novo inteiro.

## Formas de contribuir

- **Issue:** para relatar um erro, sugerir um tema ou discutir uma mudança antes de escrever. [Abrir issue](https://github.com/Just1cup/cyber-grimoire/issues/new).
- **Edição rápida:** o link "Editar página", no fim de cada capítulo do site, abre o arquivo no GitHub. Edite, descreva a mudança e envie a proposta.
- **Pull request:** para mudanças maiores. Faça um fork, crie um branch, edite e abra o PR.

## Combinados

1. **Cite a fonte.** Prefira fontes primárias: documentação oficial do fornecedor, NIST, MITRE, CISA, FIRST, OWASP, relatórios de quem investigou o caso. Para atribuição de ataques, diga quem atribuiu e quando.
2. **Teste o que você publica.** Consultas, regras e comandos devem ser validados num laboratório. Se os nomes de campo dependem do ambiente, avise no texto.
3. **Foco defensivo.** Técnicas de ataque entram para que a defesa saiba reconhecê-las e detectá-las. Não aceitamos material operacional para atacar terceiros (exploits prontos, malware, guias de evasão para uso malicioso).
4. **Sem dados sensíveis.** Nada de IOCs internos, logs de clientes, nomes de empresas atendidas, credenciais ou informação sob TLP restrito.
5. **Separe fato de opinião.** Quando for experiência pessoal ou inferência, deixe isso claro.
6. **Escreva para quem está aprendendo.** Português claro, siglas explicadas na primeira menção (ou no glossário), exemplos concretos.
7. **Corrigiu uma informação errada?** Registre também em `src/content/docs/referencia/notas-de-revisao.md`.
8. **Conteúdo humano.** IA pode ajudar a acelerar o trabalho, melhorar a escrita e tirar dúvidas, mas você precisa ler, entender, verificar e assumir tudo o que envia. **Contribuição reconhecida como feita 100% por IA e sem revisão humana é sumariamente reprovada.** Detalhes na [política de uso de IA](https://cyber-grimoire.vercel.app/sobre/uso-de-ia/).

Ao contribuir, você concorda em licenciar o que enviar sob as licenças do projeto (CC BY-SA 4.0 para conteúdo, MIT para código) e com o [código de conduta](https://cyber-grimoire.vercel.app/sobre/codigo-de-conduta/).

## Símbolos de identificação

Todo **título de issue, PR e commit** começa com um símbolo que diz, num relance, o tipo da contribuição. É a mesma ideia do [Conventional Commits](https://www.conventionalcommits.org/pt-br/), usado em pipelines profissionais, com símbolos curtos no lugar das palavras.

| Símbolo | Significado | Onde usar | Equivale a |
|---|---|---|---|
| `!` | Erro, bug ou informação incorreta (relato) | issue | *bug report* |
| `!~` | Correção de um erro, bug ou informação incorreta | PR, commit | `fix` |
| `~` | Inclusão de conteúdo novo (pedido ou proposta) | issue, PR, commit | `feat` |
| `^` | Atualização ou melhoria de conteúdo existente | issue, PR, commit | `docs` / `refactor` |
| `-` | Remoção de conteúdo obsoleto, duplicado ou fora do escopo | issue, PR, commit | *remove* |
| `*` | Site: visual, layout, componentes, funcionalidades | issue, PR, commit | `style` / `feat(ui)` |
| `$` | Build, CI/CD, dependências, configuração | issue, PR, commit | `ci` / `build` / `chore` |
| `<` | Reversão de uma mudança anterior | PR, commit | `revert` |
| `?` | Dúvida, discussão ou proposta em aberto | issue | *question* |

**Formato:** `<símbolo> [escopo opcional] descrição curta`

```text
! LogonType 9 descrito como RDP na página de Windows        ← issue relatando o erro
!~ Corrige o LogonType 9 na tabela de eventos               ← PR que corrige
~ [deteccao] Adiciona exemplos de ES|QL para beaconing       ← conteúdo novo, com escopo
$ Atualiza Astro para 7.4                                    ← infraestrutura
```

O ciclo de um erro é sempre: alguém relata com `!` numa issue, e o PR que resolve usa `!~` e escreve `Fecha #<número da issue>` na descrição.

- **Issues:** cada formulário já vem com o símbolo no título.
- **PRs:** o título é verificado. O merge é feito por *squash*, e o título do PR vira a mensagem do commit no `main`, então o histórico inteiro fica identificado.
- **Commits locais:** depois de `npm install`, um hook recusa commits sem símbolo. Para ignorar uma vez: `git commit --no-verify`.
- **Rótulos:** o símbolo do título vira um rótulo de tipo (`erro`, `correção`, `conteúdo`, `atualização`, `remoção`, `site`, `ci-cd`, `reversão`, `dúvida`), usado nos filtros e nas notas de versão.

## Verificação automática

Antes da revisão humana, cada contribuição passa por uma verificação automática. **Só entra na fila de revisão o que cumpre os combinados.**

**Pull requests:**

| Verificação | O que é exigido |
|---|---|
| **Requisitos da contribuição** | Título com símbolo de identificação válido; seção "O que muda" preenchida; pelo menos um link em "Fontes" quando o PR altera conteúdo (`src/content/docs`); todos os itens do checklist marcados. |
| **Build e conteúdo** | O site compila; todo capítulo tem `title` e `description`; nenhum link interno quebrado; nenhum segredo com cara de real (chaves privadas, tokens de nuvem, GitHub ou Slack). |

**Issues:** são abertas pelos formulários **! Erro**, **~ Novo conteúdo** e **^ Atualização** (que exigem fontes com link; erros do site são exceção), **\* Melhoria no site** ou **? Dúvida**. O título precisa manter o símbolo.

O resultado aparece como rótulo:

- `pronto-para-revisão`: cumpre os combinados e entrou na fila;
- `aguardando-ajustes`: falta algo. Um comentário automático lista o que corrigir, e a verificação roda de novo sempre que você edita a descrição ou envia um commit.

PRs só podem receber merge com as duas verificações aprovadas.

## Como funciona a revisão

**Cada pull request é estudado e revisado antes de qualquer merge.** Na revisão, conferimos:

- se as fontes existem e sustentam o que está escrito;
- se consultas, regras e comandos funcionam;
- se o conteúdo segue os combinados acima;
- se o texto está claro e no lugar certo do grimório.

Podemos pedir ajustes, sugerir outra página ou, em alguns casos, não aceitar a mudança. Sempre explicamos o motivo. Revisão não é desconfiança: é o que mantém o grimório confiável para todo mundo.

## Estrutura do projeto

- `src/content/docs/<seção>/*.md`: os capítulos (Markdown com frontmatter `title`, `description` e `sidebar.order`).
- `src/site.mjs`: seções da barra lateral (nome, cor e hanja) e endereço do repositório.
- `src/components/`: capa das páginas, home, cabeçalho e rodapé.
- `src/styles/grimorio.css`: identidade visual.

Para ver o site localmente: `npm install` e depois `npm run dev`.
