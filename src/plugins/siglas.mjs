// Plugin do processador Sätteri: destaca as siglas do glossário no texto dos capítulos.
// Cada sigla vira um link para a linha dela no glossário, com o significado em data-dica
// (o balão aparece ao passar o mouse; veja src/components/DicaSiglas.astro).
// Para não poluir a leitura, só a primeira ocorrência de cada sigla em cada seção (h2) é marcada.
// A fonte única é a tabela de src/content/docs/referencia/glossario.md.
import { readFileSync } from 'node:fs';
import { ehH2 } from './paineis.mjs';

const GLOSSARIO = new URL('../content/docs/referencia/glossario.md', import.meta.url);
export const HREF_GLOSSARIO = '/referencia/glossario/';

export const idSigla = (termo) =>
	'sigla-' +
	termo
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

// Lê as linhas "| **TERMO** | significado |". "AD / AD DS" gera as chaves AD e AD DS.
function lerGlossario() {
	const termos = [];
	for (const linha of readFileSync(GLOSSARIO, 'utf8').split('\n')) {
		const celulas = linha.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/\\\|/g, '|'));
		const termo = celulas[0]?.match(/^\*\*(.+)\*\*$/)?.[1];
		if (!termo || celulas.length < 2) continue;
		const dica = celulas[1]
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
			.replace(/[*_`]/g, '');
		for (const chave of termo.split(' / ')) termos.push({ chave: chave.trim(), termo, dica, id: idSigla(termo) });
	}
	return termos;
}

const termos = lerGlossario();
const porChave = new Map(termos.map((t) => [t.chave, t]));
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Mais longas primeiro: "AD CS" antes de "AD", "HTTPS" antes de "HTTP". Aceita plural com "s" (IOCs).
const PADRAO = new RegExp(
	`(?<![\\p{L}\\p{N}_])(${[...porChave.keys()].sort((a, b) => b.length - a.length).map(escapar).join('|')})s?(?![\\p{L}\\p{N}_])`,
	'gu',
);

// Onde não marcar: código, links, títulos e afins.
const PULAR = new Set(['a', 'abbr', 'code', 'pre', 'kbd', 'script', 'style', 'svg', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const classes = (no) => [].concat(no.properties?.className ?? []);
const pular = (no) => PULAR.has(no.tagName) || classes(no).some((c) => c === 'expressive-code' || c === 'sl-heading-wrapper');

function marcarTexto(texto, vistos) {
	const partes = [];
	let ultimo = 0;
	for (const m of texto.matchAll(PADRAO)) {
		const t = porChave.get(m[1]);
		if (vistos.has(t.chave)) continue;
		vistos.add(t.chave);
		if (m.index > ultimo) partes.push({ type: 'text', value: texto.slice(ultimo, m.index) });
		partes.push({
			type: 'element',
			tagName: 'a',
			properties: {
				className: ['sigla'],
				href: `${HREF_GLOSSARIO}#${t.id}`,
				dataTermo: t.termo,
				dataDica: t.dica,
				ariaLabel: `${m[0]}: ${t.dica} Abrir no glossário.`,
			},
			children: [{ type: 'text', value: m[0] }],
		});
		ultimo = m.index + m[0].length;
	}
	if (!partes.length) return null;
	if (ultimo < texto.length) partes.push({ type: 'text', value: texto.slice(ultimo) });
	return partes;
}

function marcar(no, vistos) {
	if (no.type !== 'element' || pular(no) || !no.children?.length) return [no];
	const filhos = [];
	for (const filho of no.children) {
		if (filho.type === 'text') filhos.push(...(marcarTexto(filho.value, vistos) ?? [filho]));
		else filhos.push(...marcar(filho, vistos));
	}
	return [{ type: 'element', tagName: no.tagName, properties: no.properties, children: filhos }];
}

// No glossário, cada linha da tabela ganha a âncora que os links das siglas usam.
function ancorarGlossario(no) {
	if (no.type !== 'element' || !no.children?.length) return no;
	let properties = no.properties;
	if (no.tagName === 'tr') {
		const strong = no.children.find((c) => c.tagName === 'td')?.children?.find((c) => c.tagName === 'strong');
		const termo = strong?.children?.map((c) => c.value ?? '').join('');
		if (termo) properties = { ...properties, id: idSigla(termo), className: ['termo'] };
	}
	return { type: 'element', tagName: no.tagName, properties, children: no.children.map(ancorarGlossario) };
}

export const siglas = {
	name: 'cyber-grimoire-siglas',
	after(raiz, ctx) {
		const arquivo = ctx.fileURL?.pathname ?? '';
		if (arquivo.endsWith('/src/content/docs/index.mdx')) return;
		if (arquivo.endsWith('/referencia/glossario.md')) {
			ctx.replaceNode(raiz, { type: 'root', children: raiz.children.map(ancorarGlossario) });
			return;
		}
		let vistos = new Set();
		const filhos = [];
		for (const no of raiz.children) {
			if (ehH2(no)) vistos = new Set();
			if (no.type === 'text') filhos.push(no);
			else filhos.push(...marcar(no, vistos));
		}
		ctx.replaceNode(raiz, { type: 'root', children: filhos });
	},
};
