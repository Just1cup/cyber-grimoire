import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Além do frontmatter do Starlight, cada capítulo declara o seu nível e o que precisa ter sido lido antes.
// A capa mostra os dois, a Trilha de estudo é gerada a partir deles e scripts/validar-conteudo.mjs
// reprova um pré-requisito que apareça depois do capítulo na ordem do livro.
export const NIVEIS = ['fundamental', 'basico', 'intermediario', 'avancado', 'especializado'] as const;

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				nivel: z.enum(NIVEIS).optional(),
				/** Ids de outros capítulos, ex.: "redes/redes-do-zero". */
				prerequisitos: z.array(z.string()).optional(),
			}),
		}),
	}),
};
