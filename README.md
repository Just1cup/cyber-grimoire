# Cyber Grimoire

**Uma biblioteca aberta de conhecimento para analistas SOC, feita pela comunidade, para a comunidade.**

🔮 **Leia em:** https://cyber-grimoire.vercel.app

O Cyber Grimoire é um manual de formação gratuito que cobre o caminho da triagem (N1) à investigação e engenharia de detecção (N2): fundamentos de redes, Windows, Linux e identidade, vulnerabilidades, threat intel e hunting, SIEM/EDR e linguagens de consulta, resposta a incidentes, DFIR, nuvem, automação e carreira.

## 🤝 Contribuições são sempre bem-vindas

Este projeto só faz sentido se for vivo. Segurança muda todo dia, e nenhuma pessoa sozinha sabe tudo. **Estamos sempre aceitando novas informações, correções e contribuições**, venham elas de quem está começando ou de quem tem anos de SOC.

Você pode contribuir com:

- **Correções:** um ID de evento errado, uma consulta que não roda, um link quebrado, um nome de produto desatualizado.
- **Conteúdo novo:** técnicas, detecções, consultas comentadas, casos reais, laboratórios, ferramentas.
- **Experiência prática:** falsos positivos que você já enfrentou, dicas de triagem, armadilhas de investigação.
- **Didática:** explicações mais claras, exemplos melhores, perguntas para a autoavaliação.

### Como contribuir

1. **Achou um problema ou tem uma ideia?** Abra uma [issue](https://github.com/Just1cup/cyber-grimoire/issues) descrevendo o que mudar e, se possível, a fonte.
2. **Quer editar direto?** Cada página do site tem o link **"Editar página"**, que abre o arquivo aqui no GitHub. Faça a alteração e envie um pull request.
3. **Mudança maior?** Faça um fork, crie um branch, edite os arquivos em `src/content/docs/` e abra um pull request.

### Combinados

- **Cite a fonte.** Prefira fontes primárias: documentação oficial do fornecedor, NIST, MITRE, CISA, FIRST, OWASP, relatórios de quem investigou o caso.
- **Teste o que você publica.** Consultas, regras e comandos devem ser validados num laboratório antes de entrar no manual.
- **Foco defensivo.** Técnicas de ataque entram para que a defesa saiba reconhecê-las. Nada de material operacional para atacar terceiros.
- **Sem dados sensíveis.** Nada de IOCs internos, logs de clientes, nomes de empresas atendidas ou informação sob TLP restrito.
- **Correção de informação errada** também deve ser registrada em `src/content/docs/referencia/notas-de-revisao.md`.

## Rodar localmente

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # gera dist/ com o índice de busca
```

O site é feito com [Astro Starlight](https://starlight.astro.build). Cada página é um arquivo Markdown em `src/content/docs/<seção>/`. A ordem na barra lateral vem do campo `sidebar.order` no frontmatter, e as seções (nome, cor e kanji) ficam em `src/secoes.mjs`.

## Publicação

O site é publicado na Vercel:

```bash
npx vercel --prod
```
