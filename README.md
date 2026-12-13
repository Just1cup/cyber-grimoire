<p align="center">
  <img src="src/assets/selo-vertical.svg" alt="Selo 智護" width="90">
</p>

<h1 align="center">Cyber Grimoire</h1>

<p align="center">
  <strong>Biblioteca aberta de cibersegurança, feita pela comunidade, para a comunidade.</strong><br>
  <a href="https://cyber-grimoire.vercel.app">cyber-grimoire.vercel.app</a>
</p>

---

O Cyber Grimoire é um grimório vivo para **estudar, consultar e compartilhar conhecimento de segurança**: fundamentos de redes, Windows, Linux e identidade, vulnerabilidades, threat intel e hunting, SIEM/EDR e linguagens de consulta, resposta a incidentes, DFIR, nuvem, automação e carreira. Cada página é um capítulo que qualquer pessoa pode corrigir e ampliar.

O selo **智護** reúne os caracteres de *sabedoria* (智) e *proteção* (護): a sabedoria que protege.

## 🤝 Contribuições são sempre bem-vindas

Este projeto só faz sentido se for vivo. Segurança muda todo dia, e ninguém sabe tudo sozinho. **Estamos sempre aceitando novas informações, correções e contribuições**, venham de quem está começando ou de quem tem anos de estrada.

- **Correções:** um ID de evento errado, uma consulta que não roda, um link quebrado, um nome de produto desatualizado.
- **Conteúdo novo:** técnicas, detecções, consultas comentadas, casos reais, laboratórios, ferramentas.
- **Experiência prática:** falsos positivos que você já enfrentou, armadilhas de investigação, dicas de triagem.
- **Didática:** explicações mais claras, exemplos melhores, novas perguntas de estudo.

### 🔍 Toda contribuição é revisada

**Cada pull request é estudado e revisado antes de qualquer merge.** Conferimos as fontes, testamos consultas e comandos e verificamos se o conteúdo mantém o foco defensivo. Às vezes isso leva alguns dias, ou pedimos ajustes: é o que garante que quem estuda aqui possa confiar no que lê.

Antes disso, uma **verificação automática** confere se o PR ou a issue segue os combinados: título com símbolo de identificação, descrição preenchida, **fontes com link** para mudanças de conteúdo, checklist marcado, site compilando e nenhum link quebrado ou segredo vazado. Quem cumpre recebe o rótulo `pronto-para-revisão` e entra na fila; quem não cumpre recebe `aguardando-ajustes` e um comentário dizendo o que falta. Detalhes no [guia de contribuição](CONTRIBUTING.md#verificação-automática).

### ✍️ Conteúdo humano

Todo conteúdo do Cyber Grimoire é humano: pensado, verificado e aprovado por pessoas. Não somos contra IA. Ela pode acelerar o trabalho, melhorar a escrita e ajudar você a estudar. Mas **qualquer contribuição reconhecida como feita 100% por IA e sem revisão humana é sumariamente reprovada**. Veja a [política de uso de IA](https://cyber-grimoire.vercel.app/sobre/uso-de-ia/).

### Como contribuir

1. **Achou um problema ou tem uma ideia?** Abra uma [issue](https://github.com/Just1cup/cyber-grimoire/issues) descrevendo o que mudar e, se possível, a fonte.
2. **Quer editar direto?** Cada página do site tem o link **"Editar página"**, que abre o arquivo aqui no GitHub para você propor a mudança.
3. **Mudança maior?** Faça um fork, crie um branch, edite os arquivos em `src/content/docs/` e abra um pull request.

### Símbolos de identificação

Todo título de issue, PR e commit começa com um símbolo:

| | | | |
|---|---|---|---|
| `!` erro (relato) | `!~` correção | `~` conteúdo novo | `^` atualização |
| `-` remoção | `*` site | `$` build e CI/CD | `<` reversão |
| `?` dúvida | | | |

Exemplo: uma issue `! LogonType 9 descrito como RDP` é resolvida pelo PR `!~ Corrige o LogonType 9 na tabela de eventos`.

Os detalhes e combinados estão no [guia de contribuição](CONTRIBUTING.md).

## Rodar localmente

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # gera dist/ com o índice de busca
```

O site é feito com [Astro Starlight](https://starlight.astro.build). Cada página é um arquivo Markdown em `src/content/docs/<seção>/`. A ordem na barra lateral vem do campo `sidebar.order` no frontmatter, e as seções (nome, cor e hanja) ficam em `src/site.mjs`.

## Sobre o projeto

Criado e mantido por **Paulo "Just1cup" Henrique** ([@Just1cup](https://github.com/Just1cup)) e pela comunidade.

- [Quem somos](https://cyber-grimoire.vercel.app/sobre/quem-somos/)
- [Política de uso de IA](https://cyber-grimoire.vercel.app/sobre/uso-de-ia/)
- [Código de conduta](https://cyber-grimoire.vercel.app/sobre/codigo-de-conduta/)
- [Termos de uso e licença](https://cyber-grimoire.vercel.app/sobre/termos-de-uso/)
- [Política de privacidade (LGPD)](https://cyber-grimoire.vercel.app/sobre/privacidade/)

Contato para assuntos privados: paul.educacao@gmail.com

## Licença

- **Conteúdo** (`src/content/docs`): [CC BY-SA 4.0](LICENSE-CONTEUDO). Pode reutilizar e adaptar, citando o Cyber Grimoire e mantendo a mesma licença.
- **Código do site:** [MIT](LICENSE).
