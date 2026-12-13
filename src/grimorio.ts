// Monta o grimório a partir do conteúdo: cada parte (seção de site.mjs) com os seus capítulos,
// na mesma ordem da barra lateral (sidebar.order). Páginas novas entram sozinhas.
import { getCollection } from 'astro:content';
import { secoes } from './site.mjs';

export type Nivel = 'fundamental' | 'basico' | 'intermediario' | 'avancado' | 'especializado';

export const NOME_NIVEL: Record<Nivel, string> = {
	fundamental: 'Fundamental',
	basico: 'Básico',
	intermediario: 'Intermediário',
	avancado: 'Avançado',
	especializado: 'Especializado',
};

export const OBJETIVO_NIVEL: Record<Nivel, string> = {
	fundamental: 'Compreender conceitos, termos e princípios básicos.',
	basico: 'Entender como as tecnologias funcionam e fazer operações simples.',
	intermediario: 'Relacionar conhecimentos, interpretar evidências e investigar comportamentos.',
	avancado: 'Investigar cenários complexos, criar detecções e entender particularidades técnicas.',
	especializado: 'Explorar implementações internas, limitações e técnicas especializadas.',
};

export interface Capitulo {
	id: string;
	href: string;
	titulo: string;
	descricao?: string;
	nivel?: Nivel;
	prerequisitos: string[];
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
				nivel: d.data.nivel,
				prerequisitos: d.data.prerequisitos ?? [],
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

/** Todos os capítulos do livro, na ordem de leitura, com a parte de cada um. */
export async function capitulosEmOrdem() {
	const partes = await grimorio();
	return partes.flatMap((parte) => parte.capitulos.map((cap, i) => ({ ...cap, parte, numero: i + 1 })));
}
