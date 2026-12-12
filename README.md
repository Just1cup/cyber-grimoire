# Grimório do SOC

Manual aberto de formação para analistas SOC, da triagem N1 à investigação N2. Site estático feito com [Astro Starlight](https://starlight.astro.build) e publicado na Vercel.

## Rodar localmente

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # gera dist/ com o índice de busca
```

## Editar o conteúdo

Cada página é um arquivo Markdown em `src/content/docs/<seção>/`. A ordem na barra lateral vem do campo `sidebar.order` no frontmatter; os grupos ficam em `astro.config.mjs`. Correções de informação incorreta devem ser registradas em `src/content/docs/referencia/notas-de-revisao.md`.

## Publicar

```bash
npx vercel --prod
```
