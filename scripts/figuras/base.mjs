// Peças comuns às figuras ilustradas (estilo manhwa): paleta, quadros, setas, carimbos,
// caixas de narração e o "esqueleto" de cada SVG.
import { n, tinta, fontes, texto, quebrar, largura } from '../arte.mjs';
export { n, fontes, texto, quebrar, largura };

export const COR = {
	tinta: '#0a0716',
	noite: '#060914',
	papel: '#eef3ff',
	texto: '#1b1f3a',
	sys: '#4cc9ff',
	rubi: '#ff3b5c',
	ouro: '#ffcf5a',
	menta: '#3dffb5',
	lilas: '#b9c3ff',
};

// --------------------------------------------------------------- utilidades de desenho
export const P = (pts) => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';

// Projeção isométrica simples: (a, b) no plano do objeto, h para cima.
export function iso(O, U, V) {
	const f = (a, b, h = 0) => [O[0] + a * U[0] + b * V[0], O[1] + a * U[1] + b * V[1] - h];
	f.matriz = (h = 0) => `matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${n(O[0])} ${n(O[1] - h)})`;
	return f;
}

// Caixa isométrica: desenha só as faces laterais visíveis e o topo.
export function caixa(f, U, V, A, B, H, { topo, ladoU, ladoV, h0 = 0 }) {
	const faces = [];
	const lados = [
		[[-U[0], -U[1]], [[0, 0], [0, B]], ladoU],
		[[U[0], U[1]], [[A, 0], [A, B]], ladoU],
		[[-V[0], -V[1]], [[0, 0], [A, 0]], ladoV],
		[[V[0], V[1]], [[0, B], [A, B]], ladoV],
	];
	for (const [normal, [[a1, b1], [a2, b2]], cor] of lados) {
		if (normal[1] <= 0) continue;
		faces.push(`<path d="${P([f(a1, b1, h0), f(a2, b2, h0), f(a2, b2, h0 + H), f(a1, b1, h0 + H)])}" fill="${cor}"/>`);
	}
	faces.push(`<path d="${P([f(0, 0, h0 + H), f(A, 0, h0 + H), f(A, B, h0 + H), f(0, B, h0 + H)])}" fill="${topo}"/>`);
	const contorno = [f(0, 0, h0 + H), f(A, 0, h0 + H), f(A, B, h0 + H), f(0, B, h0 + H)];
	return { svg: faces.join(''), contorno };
}

// Seta de pincel: corpo que engrossa no meio, ponta (ou duas) e contorno de tinta.
export function seta(p0, p1, p2, cor, { largura = 13, duasPontas = false } = {}) {
	const q = (t) => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
	const tang = (t) => {
		const d = [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
		const l = Math.hypot(...d);
		return [d[0] / l, d[1] / l];
	};
	const comp = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]);
	const ponta = Math.min(0.42, 30 / comp);
	const t0 = duasPontas ? ponta : 0,
		t1 = 1 - ponta;
	const esq = [],
		dir = [];
	const passos = 18;
	for (let i = 0; i <= passos; i++) {
		const t = t0 + ((t1 - t0) * i) / passos;
		const [x, y] = q(t);
		const [tx, ty] = tang(t);
		const w = (largura / 2) * (duasPontas ? 0.75 + 0.25 * Math.sin(Math.PI * i / passos) : 0.35 + 0.65 * Math.sin((Math.PI / 2) * (i / passos) + 0.3));
		esq.push([x - ty * w, y + tx * w]);
		dir.push([x + ty * w, y - tx * w]);
	}
	const cabeca = (t, fim) => {
		const [x, y] = q(t);
		const [tx, ty] = tang(t);
		const w = largura * 1.15;
		return { a: [x - ty * w, y + tx * w], b: [x + ty * w, y - tx * w], ponta: fim };
	};
	const h1 = cabeca(t1, p2);
	let pts = [...esq, h1.a, h1.ponta, h1.b, ...dir.reverse()];
	if (duasPontas) {
		const h0 = cabeca(t0, p0);
		pts = [...pts, h0.b, h0.ponta, h0.a];
	}
	return `<path d="${P(pts)}" fill="${cor}" stroke="${COR.tinta}" stroke-width="3" stroke-linejoin="round"/>
<path d="${P(pts)}" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.2" transform="translate(-1.5 -1.5)" clip-path="none"/>`;
}

// Etiqueta de rótulo sobre uma seta.
export function rotulo(x, y, str, cor) {
	const tam = 19;
	const w = fontes.titulo.getAdvanceWidth(str.toUpperCase(), tam) + 1.5 * (str.length - 1) + 24;
	return `<g transform="rotate(-4 ${x} ${y})">
	<rect x="${n(x - w / 2)}" y="${y - 16}" width="${n(w)}" height="31" fill="${COR.noite}" stroke="${cor}" stroke-width="2.4"/>
	${texto(fontes.titulo, str.toUpperCase(), x, y + 6.5, tam, { ancora: 'middle', cor, espaco: 1.5 })}
</g>`;
}

// --------------------------------------------------------------- quadro (painel) de manhwa
export const QW = 290,
	QH = 330;

export function quadro(id, { w = QW, h = QH, fundo, brilho, desenho, analogia, icone, carimbo, titulo, sub, corTitulo = COR.sys }) {
	const corSub = { [COR.ouro]: '#9a6400', [COR.menta]: '#0d7550', [COR.rubi]: '#c4183a' }[corTitulo] || '#0b6f9c';
	const legenda = !titulo ? '' : `
	<g transform="translate(12 ${h - 86}) rotate(-1 ${(w - 24) / 2} 36)">
		<rect x="3" y="4" width="${w - 24}" height="74" fill="${COR.tinta}"/>
		<rect width="${w - 24}" height="74" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.6"/>
		<rect width="7" height="74" fill="${corTitulo}"/>
		${texto(fontes.titulo, titulo, 18, 33, Math.min(25, (25 * (w - 48)) / largura(fontes.titulo, titulo, 25)), { cor: COR.noite, max: w - 47.5 })}
		${texto(fontes.negrito, sub, 18, 58, Math.min(16.5, (16.5 * (w - 48)) / largura(fontes.negrito, sub, 16.5)), { cor: corSub, max: w - 47.5 })}
	</g>`;
	const tagW = largura(fontes.negrito, analogia, 16.5) + 50;
	const tag = !analogia ? '' : `
	<g transform="translate(-6 14) rotate(-3)">
		<rect x="2" y="3" width="${n(tagW)}" height="33" fill="${COR.tinta}"/>
		<rect width="${n(tagW)}" height="33" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.2"/>
		<g transform="translate(10 6.5)">${icone}</g>
		${texto(fontes.negrito, analogia, 38, 23, 16.5, { cor: COR.noite })}
	</g>`;
	const QW_ = w;
	let selo = '';
	if (carimbo) {
		const [str, cor] = carimbo;
		const tam = str.length > 22 ? 13 : 14.5;
		const w = largura(fontes.titulo, str, tam, 1.2) + 20;
		selo = `
	<g transform="translate(${n(QW_ - 12 - w)} ${h - 124}) rotate(-5 ${n(w / 2)} 13)">
		<rect width="${n(w)}" height="27" fill="${COR.noite}" fill-opacity=".88" stroke="${cor}" stroke-width="2.2"/>
		<rect x="3" y="3" width="${n(w - 6)}" height="21" fill="none" stroke="${cor}" stroke-width="1" stroke-opacity=".6"/>
		${texto(fontes.titulo, str, w / 2, 18.5, tam, { ancora: 'middle', cor, espaco: 1.2 })}
	</g>`;
	}
	return `<g>
	<defs>
		<clipPath id="${id}-c"><rect width="${w}" height="${h}"/></clipPath>
		<linearGradient id="${id}-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fundo[0]}"/><stop offset="1" stop-color="${fundo[1]}"/></linearGradient>
		<radialGradient id="${id}-b" cx=".5" cy=".36" r=".55"><stop offset="0" stop-color="${brilho}" stop-opacity=".55"/><stop offset="1" stop-color="${brilho}" stop-opacity="0"/></radialGradient>
	</defs>
	<rect x="5" y="6" width="${w}" height="${h}" fill="${COR.tinta}"/>
	<g clip-path="url(#${id}-c)">
		<rect width="${w}" height="${h}" fill="url(#${id}-f)"/>
		<rect width="${w}" height="${h}" fill="url(#retícula)" opacity=".5"/>
		<rect width="${w}" height="${h}" fill="url(#${id}-b)"/>
		${desenho}
		${selo}
	</g>
	<rect width="${w}" height="${h}" fill="none" stroke="${COR.tinta}" stroke-width="4.5" filter="url(#tinta)"/>
	${legenda}
	${tag}
</g>`;
}

// Linhas de ação saindo de um ponto (efeito de impacto do mangá).
export function linhasDeAcao(rnd, cx, cy, r0, r1, opacidade = 0.16) {
	let d = '';
	for (let a = 0; a < 360; a += 4 + rnd() * 9) {
		const larg = 0.6 + rnd() * 1.6;
		const rad = (g) => (g * Math.PI) / 180;
		const ini = r0 + rnd() * 30;
		d += P([
			[cx + Math.cos(rad(a)) * ini, cy + Math.sin(rad(a)) * ini],
			[cx + Math.cos(rad(a - larg)) * r1, cy + Math.sin(rad(a - larg)) * r1],
			[cx + Math.cos(rad(a + larg)) * r1, cy + Math.sin(rad(a + larg)) * r1],
		]);
	}
	return `<path d="${d}" fill="#ffffff" opacity="${opacidade}"/>`;
}

// Filtros e retícula usados por todas as figuras.
export const defs = () => `<defs>
	${tinta('tinta', 2.6, 0.04, 3)}
	${tinta('tinta-leve', 1.6, 0.05, 8)}
	<pattern id="retícula" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="3" cy="3" r="1" fill="#ffffff" fill-opacity=".09"/></pattern>
</defs>`;

export const fundo = (w, h) => `<rect width="${w}" height="${h}" fill="${COR.noite}"/><rect width="${w}" height="${h}" fill="url(#retícula)"/>`;

export function svg(w, h, corpo) {
	w = Math.ceil(w);
	h = Math.ceil(h);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
${defs()}
${fundo(w, h)}
${corpo}
</svg>
`;
}

export const em = (conteudo, x, y) => `<g transform="translate(${n(x)} ${n(y)})">${conteudo}</g>`;

// Cabeçalho "FIG. n · TÍTULO". Em figuras estreitas o título desce para baixo da etiqueta e quebra linha.
// Devolve o SVG e a altura ocupada.
export function cabecalho(numero, titulo, w) {
	const etiqueta = `<rect width="70" height="32" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.2"/>
		${texto(fontes.titulo, `FIG. ${numero}`, 35, 22.5, 18, { ancora: 'middle', cor: COR.noite, espaco: 1 })}`;
	const T = titulo.toUpperCase();
	if (largura(fontes.titulo, T, 25, 1.2) <= w - 130) {
		return { svg: `<g transform="translate(20 18)">${etiqueta}${texto(fontes.titulo, T, 86, 25, 25, { cor: COR.papel, espaco: 1.2 })}</g>`, alt: 70 };
	}
	const linhas = quebrar(fontes.titulo, T, 23, w - 44);
	return {
		svg: `<g transform="translate(20 18)">${etiqueta}${linhas.map((l, i) => texto(fontes.titulo, l, 0, 64 + i * 27, 23, { cor: COR.papel, espaco: 0.8 })).join('')}</g>`,
		alt: 64 + linhas.length * 27 + 8,
	};
}

// Caixa de narração (papel claro, borda de tinta). `itens` são parágrafos; cada um pode ter cor de destaque.
// Devolve { svg, alt } com a altura usada.
export function narracao(w, { titulo, itens = [], tam = 17, alerta, alertaSub }) {
	let y = titulo ? 66 : 32;
	let corpo = '';
	for (const item of itens) {
		const { texto: frase, cor, numero } = typeof item === 'string' ? { texto: item } : item;
		const recuo = numero !== undefined ? 58 : 20;
		const linhas = quebrar(fontes.corpo, frase, tam, w - recuo - 18);
		if (numero !== undefined) {
			corpo += `<circle cx="31" cy="${n(y - 6)}" r="15" fill="${cor || COR.sys}" stroke="${COR.tinta}" stroke-width="2.4"/>
			${texto(fontes.titulo, String(numero), 31, y + 0.5, 18, { ancora: 'middle', cor: COR.noite })}`;
		} else if (cor) corpo += `<rect x="12" y="${n(y - tam)}" width="5" height="${n(linhas.length * (tam + 5))}" fill="${cor}"/>`;
		corpo += linhas.map((l, k) => texto(fontes.corpo, l, recuo, y + k * (tam + 5), tam, { cor: COR.texto })).join('');
		y += linhas.length * (tam + 5) + 16;
	}
	let alt = itens.length ? y - tam - 1 : y + 2;
	if (alerta) {
		alt = y + 2;
		const sub = alertaSub ? quebrar(fontes.corpo, alertaSub, 15.5, w - 52) : [];
		const ha = 34 + sub.length * 20;
		corpo += `<rect x="12" y="${n(y - 20)}" width="${w - 24}" height="${ha}" fill="${COR.noite}"/>
		${texto(fontes.negrito, alerta, 24, y + 4, Math.min(17, (17 * (w - 50)) / largura(fontes.negrito, alerta, 17)), { cor: COR.rubi })}
		${sub.map((l, k) => texto(fontes.corpo, l, 24, y + 26 + k * 20, 15.5, { cor: COR.papel })).join('')}`;
		alt = y + ha - 4;
	}
	const cab = titulo
		? `${texto(fontes.titulo, titulo.toUpperCase(), 18, 33, Math.min(19, (19 * (w - 32)) / largura(fontes.titulo, titulo.toUpperCase(), 19, 0.5)), { cor: COR.noite, espaco: 0.5 })}
			<path d="M18 42h${w - 36}" stroke="${COR.tinta}" stroke-width="1.6"/>`
		: '';
	return {
		alt: alt + 6,
		svg: `<g transform="rotate(-0.8 ${w / 2} ${n(alt / 2)})">
			<rect x="5" y="6" width="${w}" height="${n(alt)}" fill="${COR.tinta}"/>
			<rect width="${w}" height="${n(alt)}" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="3"/>
			${cab}
			${corpo}
		</g>`,
	};
}

// Carimbo inclinado, como os de "APAGA AO DESLIGAR".
export function carimbo(x, y, str, cor, { tam = 14, rot = -5, fundo = COR.noite } = {}) {
	const w = largura(fontes.titulo, str, tam, 1.2) + 20;
	const h = tam + 13;
	return `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot} ${n(w / 2)} ${n(h / 2)})">
		<rect width="${n(w)}" height="${h}" fill="${fundo}" fill-opacity=".9" stroke="${cor}" stroke-width="2.2"/>
		<rect x="3" y="3" width="${n(w - 6)}" height="${h - 6}" fill="none" stroke="${cor}" stroke-width="1" stroke-opacity=".6"/>
		${texto(fontes.titulo, str, w / 2, h / 2 + tam * 0.36, tam, { ancora: 'middle', cor, espaco: 1.2 })}
	</g>`;
}
export const larguraCarimbo = (str, tam = 14) => largura(fontes.titulo, str, tam, 1.2) + 20;

// Onomatopeia (SFX) com contorno grosso.
export const sfx = (x, y, str, { tam = 26, cor = COR.ouro, rot = -8 } = {}) =>
	`<g transform="rotate(${rot} ${n(x)} ${n(y)})">${texto(fontes.tituloItalico, str, x, y, tam, { ancora: 'middle', cor, contorno: COR.tinta, traco: tam / 5 })}</g>`;

// Número de passo num círculo.
export const numero = (x, y, v, cor = COR.ouro, r = 15) =>
	`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${cor}" stroke="${COR.tinta}" stroke-width="2.4"/>${texto(fontes.titulo, String(v), x, y + r * 0.42, r * 1.2, { ancora: 'middle', cor: COR.noite })}`;

// Trilha com cantos (para ligar quadros em linhas diferentes): traço de tinta, cor por cima e ponta.
export function trilha(pts, cor, { largura: lw = 8 } = {}) {
	const d = 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');
	const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
	const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
	const t = (dx, dy) => [b[0] + dx * Math.cos(ang) - dy * Math.sin(ang), b[1] + dx * Math.sin(ang) + dy * Math.cos(ang)];
	const ponta = P([t(4, 0), t(-18, -12), t(-18, 12)]);
	return `<path d="${d}" fill="none" stroke="${COR.tinta}" stroke-width="${lw + 5}" stroke-linejoin="round" stroke-linecap="round"/>
<path d="${d}" fill="none" stroke="${cor}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"/>
<path d="${ponta}" fill="${cor}" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>`;
}

// Faixa de transição entre quadros (fundo dourado), como "Enquanto isso...".
export function ponte(w, str) {
	const linhas = quebrar(fontes.negrito, str, 17, w - 36);
	const h = 18 + linhas.length * 22;
	return {
		alt: h + 6,
		svg: `<g transform="rotate(-1 ${w / 2} ${h / 2})">
		<rect x="4" y="5" width="${w}" height="${h}" fill="${COR.tinta}"/>
		<rect width="${w}" height="${h}" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.6"/>
		${linhas.map((l, k) => texto(fontes.negrito, l, 16, 27 + k * 22, 17, { cor: COR.noite })).join('')}
	</g>`,
	};
}
