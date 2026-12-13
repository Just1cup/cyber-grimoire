# Guia de contribuição

Obrigado por querer contribuir com o Cyber Grimoire! Este acervo é feito pela comunidade, para a comunidade, e toda ajuda conta: de um erro de digitação a um verbete novo inteiro.

## Formas de contribuir

- **Issue:** para relatar um erro, sugerir um tema ou discutir uma mudança antes de escrever. [Abrir issue](https://github.com/Just1cup/cyber-grimoire/issues/new).
- **Edição rápida:** o link "Editar página", no fim de cada verbete do site, abre o arquivo no GitHub. Edite, descreva a mudança e envie a proposta.
- **Pull request:** para mudanças maiores. Faça um fork, crie um branch, edite e abra o PR.

## Combinados

1. **Cite a fonte.** Prefira fontes primárias: documentação oficial do fornecedor, NIST, MITRE, CISA, FIRST, OWASP, relatórios de quem investigou o caso. Para atribuição de ataques, diga quem atribuiu e quando.
2. **Teste o que você publica.** Consultas, regras e comandos devem ser validados num laboratório. Se os nomes de campo dependem do ambiente, avise no texto.
3. **Foco defensivo.** Técnicas de ataque entram para que a defesa saiba reconhecê-las e detectá-las. Não aceitamos material operacional para atacar terceiros (exploits prontos, malware, guias de evasão para uso malicioso).
4. **Sem dados sensíveis.** Nada de IOCs internos, logs de clientes, nomes de empresas atendidas, credenciais ou informação sob TLP restrito.
5. **Separe fato de opinião.** Quando for experiência pessoal ou inferência, deixe isso claro.
6. **Escreva para quem está aprendendo.** Português claro, siglas explicadas na primeira menção (ou no glossário), exemplos concretos.
7. **Corrigiu uma informação errada?** Registre também em `src/content/docs/referencia/notas-de-revisao.md`.

## Verificação automática

Antes da revisão humana, cada contribuição passa por uma verificação automática. **Só entra na fila de revisão o que cumpre os combinados.**

**Pull requests:**

| Verificação | O que é exigido |
|---|---|
| **Requisitos da contribuição** | Seção "O que muda" preenchida; pelo menos um link em "Fontes" quando o PR altera conteúdo (`src/content/docs`); todos os itens do checklist marcados. |
| **Build e conteúdo** | O site compila; todo verbete tem `title` e `description`; nenhum link interno quebrado; nenhum segredo com cara de real (chaves privadas, tokens de nuvem, GitHub ou Slack). |

**Issues:** são abertas pelos formulários **Conteúdo** (que exige fontes com link) ou **Problema no site**.

O resultado aparece como rótulo:

- `pronto-para-revisão`: cumpre os combinados e entrou na fila;
- `aguardando-ajustes`: falta algo. Um comentário automático lista o que corrigir, e a verificação roda de novo sempre que você edita a descrição ou envia um commit.

PRs só podem receber merge com as duas verificações aprovadas.

## Como funciona a revisão

**Cada pull request é estudado e revisado antes de qualquer merge.** Na revisão, conferimos:

- se as fontes existem e sustentam o que está escrito;
- se consultas, regras e comandos funcionam;
- se o conteúdo segue os combinados acima;
- se o texto está claro e no lugar certo do acervo.

Podemos pedir ajustes, sugerir outra página ou, em alguns casos, não aceitar a mudança. Sempre explicamos o motivo. Revisão não é desconfiança: é o que mantém o acervo confiável para todo mundo.

## Estrutura do projeto

- `src/content/docs/<seção>/*.md`: os verbetes (Markdown com frontmatter `title`, `description` e `sidebar.order`).
- `src/site.mjs`: seções da barra lateral (nome, cor e hanja) e endereço do repositório.
- `src/components/`: capa das páginas, home, cabeçalho e rodapé.
- `src/styles/grimorio.css`: identidade visual.

Para ver o site localmente: `npm install` e depois `npm run dev`.
