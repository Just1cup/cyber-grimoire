// Monta o grimório a partir do conteúdo: cada parte (seção de site.mjs) com os seus capítulos,
// na mesma ordem da barra lateral (sidebar.order). Páginas novas entram sozinhas.
import { getCollection } from 'astro:content';
import { secoes } from './site.mjs';

export interface Capitulo {
	id: string;
	href: string;
	titulo: string;
	descricao?: string;
}

export type Parte = (typeof secoes)[number] & {
	href: string;
	/** Numeral romano da parte: I, II, III... */
	romano: string;
	capitulos: Capitulo[];
};

export async function grimorio(): Promise<Parte[]> {
	const docs = await getCollection('docs');
	return secoes.map((secao, i) => ({
		...secao,
		href: `/${secao.dir}/`,
		romano: romano(i + 1),
		capitulos: docs
			.filter((d) => d.id.startsWith(`${secao.dir}/`) && !d.data.sidebar?.hidden)
			.sort(
				(a, b) =>
					(a.data.sidebar?.order ?? Infinity) - (b.data.sidebar?.order ?? Infinity) ||
					a.data.title.localeCompare(b.data.title, 'pt-BR'),
			)
			.map((d) => ({
				id: d.id,
				href: `/${d.id}/`,
				titulo: d.data.sidebar?.label ?? d.data.title,
				descricao: d.data.description,
			})),
	}));
}

// O grimório é um livro: partes em numeral romano, capítulos numerados dentro de cada parte.
export function romano(n: number): string {
	const tabela: [number, string][] = [
		[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
	];
	let r = '';
	for (const [valor, simbolo] of tabela) while (n >= valor) (r += simbolo), (n -= valor);
	return r;
}

export const qtdCapitulos = (n: number) => `${n} ${n === 1 ? 'capítulo' : 'capítulos'}`;
