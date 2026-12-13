// Monta o grimório a partir do conteúdo: cada seção de site.mjs com os seus verbetes,
// na mesma ordem da barra lateral (sidebar.order). Páginas novas entram sozinhas.
import { getCollection } from 'astro:content';
import { secoes } from './site.mjs';

export interface Verbete {
	id: string;
	href: string;
	titulo: string;
	descricao?: string;
}

export type Secao = (typeof secoes)[number] & { href: string; verbetes: Verbete[] };

export async function grimorio(): Promise<Secao[]> {
	const docs = await getCollection('docs');
	return secoes.map((secao) => ({
		...secao,
		href: `/${secao.dir}/`,
		verbetes: docs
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

export const ep = (n: number) => `EP.${String(n).padStart(2, '0')}`;
