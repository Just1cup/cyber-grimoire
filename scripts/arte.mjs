// Ferramentas comuns às ilustrações do grimório (capa e figuras dos capítulos):
// sorteio com semente fixa, traço de tinta irregular e texto convertido em contorno vetorial.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const opentype = createRequire(import.meta.url)('opentype.js');

export function semente(s) {
	return () => {
		s |= 0;
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const n = (v) => +v.toFixed(1);

// Filtro que desloca levemente os contornos, imitando traço feito à mão.
export const tinta = (id, escala, freq = 0.03, s = 7) =>
	`<filter id="${id}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${s}"/><feDisplacementMap in="SourceGraphic" scale="${escala}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

// Fontes do site, lidas dos pacotes instalados. O texto vira <path>, então a imagem
// não depende de fonte nenhuma instalada em quem abre a página.
function carregar(caminho) {
	const b = readFileSync(new URL(`../node_modules/${caminho}`, import.meta.url));
	return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
export const fontes = {
	titulo: carregar('@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff'),
	tituloItalico: carregar('@fontsource/chakra-petch/files/chakra-petch-latin-700-italic.woff'),
	corpo: carregar('pretendard/dist/public/static/Pretendard-SemiBold.otf'),
	negrito: carregar('pretendard/dist/public/static/Pretendard-Bold.otf'),
	mono: carregar('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'),
	monoNegrito: carregar('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff'),
};

export function largura(fonte, texto, tam, espaco = 0) {
	return fonte.getAdvanceWidth(texto, tam) + espaco * Math.max(0, [...texto].length - 1);
}

// Texto como contorno. `max` avisa (e interrompe a geração) se a linha não couber no espaço.
export function texto(fonte, str, x, y, tam, { ancora = 'start', cor = '#000', contorno, traco = 0, espaco = 0, max } = {}) {
	const w = largura(fonte, str, tam, espaco);
	if (max && w > max) throw new Error(`Texto não cabe (${Math.round(w)} > ${max}): "${str}"`);
	let x0 = ancora === 'middle' ? x - w / 2 : ancora === 'end' ? x - w : x;
	let d = '';
	if (espaco) {
		for (const c of str) {
			d += fonte.getPath(c, x0, y, tam).toPathData(1);
			x0 += fonte.getAdvanceWidth(c, tam) + espaco;
		}
	} else d = fonte.getPath(str, x0, y, tam).toPathData(1);
	const borda = contorno ? ` stroke="${contorno}" stroke-width="${traco}" stroke-linejoin="round" paint-order="stroke"` : '';
	return `<path d="${d}" fill="${cor}"${borda}/>`;
}

// Quebra um texto em linhas que caibam em `max` unidades.
export function quebrar(fonte, str, tam, max) {
	const linhas = [];
	let atual = '';
	for (const palavra of str.split(' ')) {
		const teste = atual ? `${atual} ${palavra}` : palavra;
		if (atual && largura(fonte, teste, tam) > max) {
			linhas.push(atual);
			atual = palavra;
		} else atual = teste;
	}
	if (atual) linhas.push(atual);
	return linhas;
}
