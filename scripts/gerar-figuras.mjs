// Gera as figuras ilustradas dos capítulos em public/figuras/, no estilo manhwa da capa:
// quadros com borda de tinta, retícula, sombreamento chapado, caixas de narração e onomatopeias.
// Cada figura sai em duas montagens dos mesmos quadros: horizontal (telas largas) e
// vertical, em tiras (celular). O capítulo escolhe entre elas com <picture>.
// Uso: npm run figuras
import { mkdirSync, writeFileSync } from 'node:fs';
import { semente, n, tinta, fontes, texto, quebrar, largura } from './arte.mjs';

const DESTINO = new URL('../public/figuras/', import.meta.url);
mkdirSync(DESTINO, { recursive: true });

const COR = {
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
const P = (pts) => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';

// Projeção isométrica simples: (a, b) no plano do objeto, h para cima.
function iso(O, U, V) {
	const f = (a, b, h = 0) => [O[0] + a * U[0] + b * V[0], O[1] + a * U[1] + b * V[1] - h];
	f.matriz = (h = 0) => `matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${n(O[0])} ${n(O[1] - h)})`;
	return f;
}

// Caixa isométrica: desenha só as faces laterais visíveis e o topo.
function caixa(f, U, V, A, B, H, { topo, ladoU, ladoV, h0 = 0 }) {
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
function seta(p0, p1, p2, cor, { largura = 13, duasPontas = false } = {}) {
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
function rotulo(x, y, str, cor) {
	const tam = 19;
	const w = fontes.titulo.getAdvanceWidth(str.toUpperCase(), tam) + 1.5 * (str.length - 1) + 24;
	return `<g transform="rotate(-4 ${x} ${y})">
	<rect x="${n(x - w / 2)}" y="${y - 16}" width="${n(w)}" height="31" fill="${COR.noite}" stroke="${cor}" stroke-width="2.4"/>
	${texto(fontes.titulo, str.toUpperCase(), x, y + 6.5, tam, { ancora: 'middle', cor, espaco: 1.5 })}
</g>`;
}

// --------------------------------------------------------------- quadro (painel) de manhwa
const QW = 290,
	QH = 330;

function quadro(id, { fundo, brilho, desenho, analogia, icone, carimbo, titulo, sub, corTitulo = COR.sys }) {
	const corSub = { [COR.ouro]: '#9a6400', [COR.menta]: '#0d7550', [COR.rubi]: '#c4183a' }[corTitulo] || '#0b6f9c';
	const legenda = `
	<g transform="translate(12 244) rotate(-1 133 36)">
		<rect x="3" y="4" width="266" height="74" fill="${COR.tinta}"/>
		<rect width="266" height="74" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.6"/>
		<rect width="7" height="74" fill="${corTitulo}"/>
		${texto(fontes.titulo, titulo, 18, 33, Math.min(25, (25 * 242) / largura(fontes.titulo, titulo, 25)), { cor: COR.noite, max: 242.5 })}
		${texto(fontes.negrito, sub, 18, 58, 16.5, { cor: corSub, max: 242 })}
	</g>`;
	const tagW = largura(fontes.negrito, analogia, 16.5) + 50;
	const tag = `
	<g transform="translate(-6 14) rotate(-3)">
		<rect x="2" y="3" width="${n(tagW)}" height="33" fill="${COR.tinta}"/>
		<rect width="${n(tagW)}" height="33" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.2"/>
		<g transform="translate(10 6.5)">${icone}</g>
		${texto(fontes.negrito, analogia, 38, 23, 16.5, { cor: COR.noite })}
	</g>`;
	let selo = '';
	if (carimbo) {
		const [str, cor] = carimbo;
		const tam = str.length > 22 ? 13 : 14.5;
		const w = largura(fontes.titulo, str, tam, 1.2) + 20;
		selo = `
	<g transform="translate(${n(QW - 12 - w)} 206) rotate(-5 ${n(w / 2)} 13)">
		<rect width="${n(w)}" height="27" fill="${COR.noite}" fill-opacity=".88" stroke="${cor}" stroke-width="2.2"/>
		<rect x="3" y="3" width="${n(w - 6)}" height="21" fill="none" stroke="${cor}" stroke-width="1" stroke-opacity=".6"/>
		${texto(fontes.titulo, str, w / 2, 18.5, tam, { ancora: 'middle', cor, espaco: 1.2 })}
	</g>`;
	}
	return `<g>
	<defs>
		<clipPath id="${id}-c"><rect width="${QW}" height="${QH}"/></clipPath>
		<linearGradient id="${id}-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fundo[0]}"/><stop offset="1" stop-color="${fundo[1]}"/></linearGradient>
		<radialGradient id="${id}-b" cx=".5" cy=".36" r=".55"><stop offset="0" stop-color="${brilho}" stop-opacity=".55"/><stop offset="1" stop-color="${brilho}" stop-opacity="0"/></radialGradient>
	</defs>
	<rect x="5" y="6" width="${QW}" height="${QH}" fill="${COR.tinta}"/>
	<g clip-path="url(#${id}-c)">
		<rect width="${QW}" height="${QH}" fill="url(#${id}-f)"/>
		<rect width="${QW}" height="${QH}" fill="url(#retícula)" opacity=".5"/>
		<rect width="${QW}" height="${QH}" fill="url(#${id}-b)"/>
		${desenho}
		${selo}
	</g>
	<rect width="${QW}" height="${QH}" fill="none" stroke="${COR.tinta}" stroke-width="4.5" filter="url(#tinta)"/>
	${legenda}
	${tag}
</g>`;
}

// Linhas de ação saindo de um ponto (efeito de impacto do mangá).
function linhasDeAcao(rnd, cx, cy, r0, r1, opacidade = 0.16) {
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

// --------------------------------------------------------------- ícones das analogias (20×20)
const ic = (d, extra = '') => `<g fill="none" stroke="${COR.noite}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${extra}</g>`;
const ICONE = {
	despensa: ic('M2 2h16v17H2zM2 8h16M2 14h16', `<rect x="5" y="3.5" width="3" height="3.5" fill="${COR.noite}"/><rect x="11" y="9.5" width="4" height="3.5" fill="${COR.noite}"/><rect x="5" y="15.5" width="5" height="2.5" fill="${COR.noite}"/>`),
	bancada: ic('M1 9h18M3 9v10M17 9v10M6 9V6h8v3', `<path d="M8 4.5c1-2 3-2 4 0" />`),
	cozinheiro: ic('M5 12c-3.5 0-4-5 0-5.5C5.5 2 14.5 2 15 6.5c4 .5 3.5 5.5 0 5.5zM6 12v6h8v-6M6 15h8'),
	garcom: ic('M2 16h16M4 16a6 6 0 0 1 12 0M10 7V5M7 19h6'),
	telefone: ic('M4 4c3-2 9-2 12 0l-1 4-3-1-.5-2h-3L8 7 5 8zM5 10h10l2 8H3z', `<circle cx="10" cy="14" r="2"/>`),
};

// --------------------------------------------------------------- desenhos de cada peça
function desenhoArmazenamento(rnd) {
	const U = [0.87, -0.34],
		V = [0.62, 0.4];
	const f = iso([36, 146], U, V);
	const ssd = caixa(f, U, V, 170, 104, 15, { topo: '#2b3456', ladoU: '#141a31', ladoV: '#1c2343' });
	const m = f.matriz(15);
	const papel = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
		<path d="M0 0h26l9 9v33H0z" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		<path d="M26 0v9h9" fill="#c9d2f0" stroke="${COR.tinta}" stroke-width="2" stroke-linejoin="round"/>
		<path d="M6 16h22M6 22h22M6 28h15" stroke="#8a93c4" stroke-width="2.2" stroke-linecap="round"/>
	</g>`;
	return `
	<g filter="url(#tinta-leve)">
		<ellipse cx="150" cy="168" rx="120" ry="16" fill="#000" opacity=".35"/>
		${ssd.svg}
		<g transform="${m}">
			<rect x="16" y="14" width="138" height="76" rx="3" fill="${COR.sys}"/>
			<rect x="16" y="14" width="138" height="20" rx="3" fill="#1d8fc4"/>
			<rect x="16" y="78" width="138" height="12" fill="#ffffff" opacity=".35"/>
			${texto(fontes.titulo, 'SSD', 26, 66, 30, { cor: COR.noite })}
			${texto(fontes.negrito, '1 TB', 104, 64, 16, { cor: COR.noite })}
		</g>
		<path d="${P(ssd.contorno)}" fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="${P([f(0, 104, 0), f(0, 104, 15), f(170, 104, 15), f(170, 104, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="${P([f(0, 0, 0), f(0, 0, 15), f(0, 104, 15), f(0, 104, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="M${f(4, 0, 15).map(n).join(' ')}L${f(166, 0, 15).map(n).join(' ')}" stroke="#6e7bb3" stroke-width="1.6"/>
		<path d="${P([f(0, 30, 3), f(0, 70, 3), f(0, 70, 11), f(0, 30, 11)])}" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="1.6"/>
	</g>
	<g filter="url(#tinta-leve)">
		${papel(150, 48, 8, 0.95)}
		${papel(196, 64, 16, 0.85)}
		${papel(236, 50, 24, 0.75)}
		<path d="M128 68h14M170 90h12M214 80h12" stroke="${COR.papel}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
	</g>`;
}

function desenhoMemoria(rnd) {
	let chips = '';
	for (let i = 0; i < 8; i++) {
		const x = -104 + i * 27;
		chips += `<rect x="${x}" y="-27" width="22" height="30" fill="#0b0e1a" stroke="${COR.tinta}" stroke-width="1.6"/><rect x="${x + 2}" y="-25" width="18" height="5" fill="#323a63"/>`;
	}
	let contatos = '';
	for (let x = -110; x < 110; x += 5.5) if (Math.abs(x - 12) > 6) contatos += `<rect x="${n(x)}" y="18" width="3.6" height="14" fill="${COR.ouro}"/>`;
	const janela = (x, y, r, cor, conteudo) => `<g transform="translate(${x} ${y}) rotate(${r})">
		<rect x="3" y="3" width="60" height="44" fill="${COR.tinta}"/>
		<rect width="60" height="44" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.2"/>
		<rect width="60" height="10" fill="${cor}" stroke="${COR.tinta}" stroke-width="2.2"/>
		<circle cx="6" cy="5" r="1.8" fill="${COR.noite}"/><circle cx="12" cy="5" r="1.8" fill="${COR.noite}"/>
		${conteudo}
	</g>`;
	return `
	<g filter="url(#tinta-leve)">
		<path d="M92 100L110 122M152 92V120M214 102L194 122" stroke="${COR.sys}" stroke-width="2" stroke-dasharray="4 5" opacity=".9"/>
		${janela(56, 54, -8, COR.sys, '<path d="M8 20l6 4-6 4M18 30h14" stroke="#1b1f3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>')}
		${janela(122, 46, 2, COR.rubi, '<path d="M8 19h44M8 26h30M8 33h38" stroke="#8a93c4" stroke-width="2.4" stroke-linecap="round"/>')}
		${janela(190, 56, 9, COR.menta, '<rect x="8" y="17" width="20" height="20" fill="#9fe6ff" stroke="#1b1f3a" stroke-width="1.6"/><path d="M32 20h20M32 27h16M32 34h18" stroke="#8a93c4" stroke-width="2.2" stroke-linecap="round"/>')}
	</g>
	<g filter="url(#tinta-leve)" transform="translate(148 150) rotate(-5)">
		<ellipse cx="4" cy="44" rx="122" ry="10" fill="#000" opacity=".35"/>
		<rect x="-116" y="-36" width="232" height="70" rx="3" fill="#183a6e" stroke="${COR.tinta}" stroke-width="2.6"/>
		<rect x="-112" y="-33" width="224" height="4" fill="#3d6db3" opacity=".8"/>
		${chips}
		<rect x="-116" y="16" width="232" height="18" fill="#0f2547"/>
		${contatos}
		<rect x="8" y="22" width="8" height="13" fill="#0a0716"/>
		<rect x="-116" y="-36" width="232" height="70" rx="3" fill="none" stroke="${COR.tinta}" stroke-width="2.6"/>
		${texto(fontes.titulo, '8 GB', -104, 13, 11, { cor: '#9fe6ff' })}
	</g>`;
}

function desenhoProcessador(rnd) {
	const U = [0.87, -0.5],
		V = [0.87, 0.5];
	const base = iso([40, 118], U, V);
	const placa = caixa(base, U, V, 122, 122, 7, { topo: '#1f6f55', ladoU: '#0f3b2d', ladoV: '#155040' });
	const tampa = iso([40 + 20 * U[0] + 20 * V[0], 118 + 20 * U[1] + 20 * V[1] - 7], U, V);
	const cap = caixa(tampa, U, V, 82, 82, 12, { topo: '#c9d2f0', ladoU: '#7d87b8', ladoV: '#9aa4d2' });
	let pinos = '';
	for (let i = 6; i < 122; i += 8) {
		for (const [a, b] of [
			[i, 5],
			[i, 117],
			[5, i],
			[117, i],
		]) {
			const [x, y] = base(a, b, 7);
			pinos += `<circle cx="${n(x)}" cy="${n(y)}" r="1.4" fill="${COR.ouro}"/>`;
		}
	}
	const [cx, cy] = tampa(41, 41, 12);
	const bits = [
		['1', -116, 6],
		['0', -100, 52],
		['1', 112, 44],
		['0', 122, 2],
		['1', 70, 78],
		['0', -52, 84],
	]
		.map(([b, dx, dy], i) => texto(fontes.titulo, b, cx + dx, cy + dy, 15 + (i % 3) * 3, { ancora: 'middle', cor: COR.sys, contorno: COR.tinta, traco: 3 }))
		.join('');
	return `
	${linhasDeAcao(rnd, cx, cy, 70, 260, 0.14)}
	<ellipse cx="${n(cx)}" cy="${n(cy + 4)}" rx="96" ry="54" fill="${COR.sys}" opacity=".18"/>
	<g filter="url(#tinta-leve)">
		<ellipse cx="${n(cx)}" cy="${n(cy + 46)}" rx="112" ry="14" fill="#000" opacity=".35"/>
		${placa.svg}
		${pinos}
		<path d="${P(placa.contorno)}" fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="${P([base(0, 122, 0), base(0, 122, 7), base(122, 122, 7), base(122, 122, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		<path d="${P([base(0, 0, 0), base(0, 0, 7), base(0, 122, 7), base(0, 122, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		${cap.svg}
		<g transform="${tampa.matriz(12)}">
			<rect x="10" y="10" width="62" height="62" fill="none" stroke="#8d97c6" stroke-width="1.6"/>
			<path d="M14 14l8 0-8 8z" fill="#7d87b8"/>
			${texto(fontes.titulo, 'CPU', 41, 49, 22, { ancora: 'middle', cor: '#5a64a0' })}
		</g>
		<path d="${P(cap.contorno)}" fill="none" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="${P([tampa(0, 82, 0), tampa(0, 82, 12), tampa(82, 82, 12), tampa(82, 82, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		<path d="${P([tampa(0, 0, 0), tampa(0, 0, 12), tampa(0, 82, 12), tampa(0, 82, 0)])}" fill="none" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		<path d="M${tampa(4, 0, 12).map(n).join(' ')}L${tampa(4, 78, 12).map(n).join(' ')}" stroke="#ffffff" stroke-width="2" opacity=".7"/>
	</g>
	${bits}
	<g transform="rotate(-9 210 58)">${texto(fontes.tituloItalico, 'TIC TIC TIC!', 210, 64, 25, { ancora: 'middle', cor: COR.ouro, contorno: COR.tinta, traco: 5 })}</g>`;
}

function desenhoEntradaSaida(rnd) {
	// teclado em perspectiva: interpola os quatro cantos para posicionar as teclas
	const K = [
		[62, 150],
		[226, 150],
		[248, 186],
		[40, 186],
	];
	const ponto = (u, v) => {
		const topo = [K[0][0] + (K[1][0] - K[0][0]) * u, K[0][1]];
		const baixo = [K[3][0] + (K[2][0] - K[3][0]) * u, K[3][1]];
		return [topo[0] + (baixo[0] - topo[0]) * v, topo[1] + (baixo[1] - topo[1]) * v];
	};
	let teclas = '';
	const linhas = 4,
		colunas = 12;
	for (let l = 0; l < linhas; l++) {
		for (let c = 0; c < colunas; c++) {
			if (l === 3 && c > 2 && c < 9) {
				if (c === 3) {
					const pts = [ponto(3 / colunas + 0.008, (l + 0.15) / linhas), ponto(9 / colunas - 0.008, (l + 0.15) / linhas), ponto(9 / colunas - 0.008, (l + 0.85) / linhas), ponto(3 / colunas + 0.008, (l + 0.85) / linhas)];
					teclas += `<path d="${P(pts)}" fill="#3a4374"/>`;
				}
				continue;
			}
			const u0 = (c + 0.12) / colunas,
				u1 = (c + 0.88) / colunas,
				v0 = (l + 0.15) / linhas,
				v1 = (l + 0.85) / linhas;
			teclas += `<path d="${P([ponto(u0, v0), ponto(u1, v0), ponto(u1, v1), ponto(u0, v1)])}" fill="${l === 0 && c > 9 ? COR.sys : '#3a4374'}"/>`;
		}
	}
	return `
	<g filter="url(#tinta-leve)">
		<ellipse cx="146" cy="190" rx="122" ry="12" fill="#000" opacity=".35"/>
		<path d="M128 124h36l6 24h-48z" fill="#2b3456" stroke="${COR.tinta}" stroke-width="2.4" stroke-linejoin="round"/>
		<rect x="66" y="46" width="160" height="82" rx="5" fill="#1c2343" stroke="${COR.tinta}" stroke-width="2.6"/>
		<rect x="74" y="53" width="144" height="66" fill="#07142b"/>
		<rect x="74" y="53" width="144" height="66" fill="url(#retícula)" opacity=".35"/>
		${texto(fontes.titulo, '> olá, mundo', 84, 75, 13, { cor: COR.sys })}
		${texto(fontes.titulo, '> _', 84, 93, 13, { cor: COR.sys })}
		<path d="M156 112l50-50" stroke="#ffffff" stroke-width="7" opacity=".08"/>
		<path d="${P(K)}" fill="#1c2343" stroke="${COR.tinta}" stroke-width="2.6" stroke-linejoin="round"/>
		<path d="M40 186l2 6h204l2-6" fill="#141a31" stroke="${COR.tinta}" stroke-width="2.2" stroke-linejoin="round"/>
		${teclas}
		<path d="M258 168c0-9 18-9 18 0v14c0 9-18 9-18 0z" fill="#2b3456" stroke="${COR.tinta}" stroke-width="2.4"/>
		<path d="M267 160v8" stroke="${COR.tinta}" stroke-width="2"/>
		<path d="M267 160c0-14-16-12-24-20" stroke="${COR.tinta}" stroke-width="2" fill="none"/>
	</g>
	<path d="M30 80l18 6M28 100l20 0M30 120l18-6" stroke="${COR.ouro}" stroke-width="3" stroke-linecap="round"/>
	<path d="M262 80l-18 6M264 100l-20 0" stroke="${COR.ouro}" stroke-width="3" stroke-linecap="round"/>`;
}

function desenhoRede(rnd) {
	const laptop = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
		<rect x="0" y="0" width="56" height="36" rx="3" fill="#1c2343" stroke="${COR.tinta}" stroke-width="2.4"/>
		<rect x="5" y="5" width="46" height="26" fill="#0b2a4a"/>
		<path d="M10 14h20M10 21h30" stroke="${COR.sys}" stroke-width="2.2" stroke-linecap="round"/>
		<path d="M-6 36h68l-6 8H0z" fill="#2b3456" stroke="${COR.tinta}" stroke-width="2.4" stroke-linejoin="round"/>
	</g>`;
	const servidor = (x, y) => `<g transform="translate(${x} ${y})">
		<rect x="0" y="0" width="40" height="62" rx="3" fill="#1c2343" stroke="${COR.tinta}" stroke-width="2.4"/>
		${[8, 24, 40].map((yy) => `<rect x="5" y="${yy}" width="30" height="11" fill="#2b3456" stroke="${COR.tinta}" stroke-width="1.4"/><circle cx="29" cy="${yy + 5.5}" r="2" fill="${COR.menta}"/>`).join('')}
	</g>`;
	return `
	<g filter="url(#tinta-leve)">
		<path d="M118 150C170 150 160 92 196 84" fill="none" stroke="${COR.tinta}" stroke-width="9" stroke-linecap="round"/>
		<path d="M118 150C170 150 160 92 196 84" fill="none" stroke="${COR.ouro}" stroke-width="4.5" stroke-linecap="round"/>
		<path d="M196 84C214 80 222 112 238 120" fill="none" stroke="${COR.tinta}" stroke-width="9" stroke-linecap="round"/>
		<path d="M196 84C214 80 222 112 238 120" fill="none" stroke="${COR.ouro}" stroke-width="4.5" stroke-linecap="round"/>
		<path d="M196 84C196 70 190 62 186 56" fill="none" stroke="${COR.tinta}" stroke-width="9" stroke-linecap="round"/>
		<path d="M196 84C196 70 190 62 186 56" fill="none" stroke="${COR.ouro}" stroke-width="4.5" stroke-linecap="round"/>
		<circle cx="196" cy="84" r="9" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.4"/>
		${laptop(160, 18, 0.85)}
		${servidor(236, 104)}
		<g transform="translate(26 132) rotate(-4)">
			<rect x="0" y="0" width="96" height="40" fill="#1f6f55" stroke="${COR.tinta}" stroke-width="2.4"/>
			<rect x="12" y="8" width="26" height="20" fill="#0b0e1a" stroke="${COR.tinta}" stroke-width="1.4"/>
			<rect x="46" y="10" width="12" height="9" fill="#0b0e1a"/>
			${Array.from({ length: 12 }, (_, i) => `<rect x="${8 + i * 6}" y="40" width="3.6" height="9" fill="${COR.ouro}"/>`).join('')}
			<rect x="88" y="-10" width="12" height="62" fill="#aab4dc" stroke="${COR.tinta}" stroke-width="2.4"/>
			<rect x="85" y="10" width="14" height="14" fill="${COR.noite}" stroke="${COR.tinta}" stroke-width="1.6"/>
		</g>
	</g>
	<path d="M118 112a26 26 0 0 1 22-26M110 100a40 40 0 0 1 34-38M102 88a54 54 0 0 1 46-50" fill="none" stroke="${COR.sys}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
}

// --------------------------------------------------------------- figura 1: as peças de um computador
function figuraComputador() {
	// Os quadros são desenhados de novo em cada montagem (os ids internos precisam ser únicos por arquivo).
	const quadros = () => {
		const rnd = semente(4242);
		return {
			arm: quadro('arm', {
				fundo: ['#15204a', '#0c1230'],
				brilho: COR.sys,
				desenho: desenhoArmazenamento(rnd),
				analogia: 'a despensa',
				icone: ICONE.despensa,
				carimbo: ['SOBREVIVE AO DESLIGAR', COR.menta],
				titulo: 'ARMAZENAMENTO',
				sub: 'HD ou SSD · permanente · lento',
				corTitulo: COR.menta,
			}),
			mem: quadro('mem', {
				fundo: ['#22175a', '#120c36'],
				brilho: '#8f7bff',
				desenho: desenhoMemoria(rnd),
				analogia: 'a bancada',
				icone: ICONE.bancada,
				carimbo: ['APAGA AO DESLIGAR', COR.rubi],
				titulo: 'MEMÓRIA (RAM)',
				sub: 'temporária · rápida',
				corTitulo: COR.rubi,
			}),
			cpu: quadro('cpu', {
				fundo: ['#0f2a4e', '#081530'],
				brilho: COR.sys,
				desenho: desenhoProcessador(rnd),
				analogia: 'o cozinheiro',
				icone: ICONE.cozinheiro,
				titulo: 'PROCESSADOR (CPU)',
				sub: 'executa as instruções',
			}),
			es: quadro('es', {
				fundo: ['#1d1a4a', '#0f0c2c'],
				brilho: COR.ouro,
				desenho: desenhoEntradaSaida(rnd),
				analogia: 'o garçom e o salão',
				icone: ICONE.garcom,
				titulo: 'ENTRADA E SAÍDA',
				sub: 'teclado, mouse, tela, USB',
				corTitulo: COR.ouro,
			}),
			rede: quadro('rede', {
				fundo: ['#1a1e4c', '#0c0f2e'],
				brilho: COR.ouro,
				desenho: desenhoRede(rnd),
				analogia: 'o telefone',
				icone: ICONE.telefone,
				carimbo: ['PORTA DE ENTRADA DE ATAQUES', COR.rubi],
				titulo: 'PLACA DE REDE (NIC)',
				sub: 'fala com outros computadores',
				corTitulo: COR.ouro,
			}),
		};
	};

	// Caixa de narração com o caminho de um programa, em passos numerados.
	const caminho = (w) => {
		const passos = [
			[COR.menta, 'O programa fica guardado no armazenamento.'],
			[COR.ouro, 'Ao ser aberto, ele é copiado para a memória.'],
			[COR.sys, 'O processador executa as instruções, uma a uma.'],
		];
		const tam = 18,
			entre = 23;
		let y = 66;
		let corpo = '';
		passos.forEach(([cor, frase], i) => {
			const linhas = quebrar(fontes.corpo, frase, tam, w - 72);
			corpo += `<circle cx="31" cy="${y - 6}" r="15" fill="${cor}" stroke="${COR.tinta}" stroke-width="2.4"/>
			${texto(fontes.titulo, String(i + 1), 31, y + 0.5, 18, { ancora: 'middle', cor: COR.noite })}
			${linhas.map((l, k) => texto(fontes.corpo, l, 58, y + k * entre, tam, { cor: COR.texto })).join('')}`;
			y += linhas.length * entre + 20;
		});
		const alerta = quebrar(fontes.corpo, 'Por isso a perícia coleta a RAM antes de desligar.', 15.5, w - 52);
		const altAlerta = 34 + alerta.length * 20;
		const alt = y + altAlerta + 4;
		return {
			alt,
			svg: `<g transform="rotate(-1 ${w / 2} ${n(alt / 2)})">
			<rect x="5" y="6" width="${w}" height="${n(alt)}" fill="${COR.tinta}"/>
			<rect width="${w}" height="${n(alt)}" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="3"/>
			${texto(fontes.titulo, 'O CAMINHO DE UM PROGRAMA', 18, 33, Math.min(19, (19 * (w - 32)) / largura(fontes.titulo, 'O CAMINHO DE UM PROGRAMA', 19, 0.5)), { cor: COR.noite, espaco: 0.5, max: w - 30 })}
			<path d="M18 42h${w - 36}" stroke="${COR.tinta}" stroke-width="1.6"/>
			${corpo}
			<rect x="12" y="${y - 22}" width="${w - 24}" height="${altAlerta}" fill="${COR.noite}"/>
			${texto(fontes.negrito, 'Desligou? A memória se apaga.', 24, y + 2, Math.min(17, (17 * (w - 50)) / largura(fontes.negrito, 'Desligou? A memória se apaga.', 17)), { cor: COR.rubi, max: w - 48 })}
			${alerta.map((l, k) => texto(fontes.corpo, l, 24, y + 24 + k * 20, 15.5, { cor: COR.papel })).join('')}
		</g>`,
		};
	};

	const defs = `<defs>
	${tinta('tinta', 2.6, 0.04, 3)}
	${tinta('tinta-leve', 1.6, 0.05, 8)}
	<pattern id="retícula" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="3" cy="3" r="1" fill="#ffffff" fill-opacity=".09"/></pattern>
</defs>`;
	const fundo = (w, h) => `<rect width="${w}" height="${h}" fill="${COR.noite}"/><rect width="${w}" height="${h}" fill="url(#retícula)"/>`;
	const etiquetaFig = `<rect width="70" height="32" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.2"/>
		${texto(fontes.titulo, 'FIG. 1', 35, 22.5, 18, { ancora: 'middle', cor: COR.noite, espaco: 1 })}`;
	const em = (q, x, y) => `<g transform="translate(${x} ${y})">${q}</g>`;

	// Montagem horizontal: memória no centro, ligada a todas as outras peças.
	const H = quadros();
	const HW = 1010,
		HH = 840;
	const passoH = caminho(310);
	const horizontal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HW} ${HH}" width="${HW}" height="${HH}">
${defs}
${fundo(HW, HH)}
<g transform="translate(20 18)">${etiquetaFig}${texto(fontes.titulo, 'AS PEÇAS DE UM COMPUTADOR', 86, 25, 25, { cor: COR.papel, espaco: 1.2 })}</g>
${em(H.arm, 20, 76)}
${em(H.mem, 360, 76)}
${em(H.cpu, 700, 76)}
${em(H.es, 20, 488)}
${em(H.rede, 700, 488)}
${em(passoH.svg, 350, 470 + (370 - passoH.alt) / 2)}
${seta([282, 196], [326, 176], [394, 200], COR.ouro, { largura: 15 })}
${rotulo(336, 152, 'carrega', COR.ouro)}
${seta([614, 200], [662, 176], [730, 196], COR.sys, { largura: 15, duasPontas: true })}
${rotulo(672, 152, 'executa', COR.sys)}
${seta([262, 500], [300, 430], [384, 392], COR.ouro, { largura: 12, duasPontas: true })}
${seta([748, 500], [710, 430], [626, 392], COR.ouro, { largura: 12, duasPontas: true })}
</svg>
`;

	// Montagem vertical (celular): um quadro por tira, lido de cima para baixo, como um webtoon.
	const V = quadros();
	const VW = 336;
	const passoV = caminho(296);
	const ponte = (y, str) => {
		const linhas = quebrar(fontes.negrito, str, 17, 260);
		return `<g transform="translate(20 ${y}) rotate(-1 148 20)">
		<rect x="4" y="5" width="296" height="${18 + linhas.length * 22}" fill="${COR.tinta}"/>
		<rect width="296" height="${18 + linhas.length * 22}" fill="${COR.ouro}" stroke="${COR.tinta}" stroke-width="2.6"/>
		${linhas.map((l, k) => texto(fontes.negrito, l, 16, 27 + k * 22, 17, { cor: COR.noite })).join('')}
	</g>`;
	};
	let y = 124;
	const pecas = [];
	const coloca = (q) => {
		pecas.push(em(q, 20, y));
		const topo = y;
		y += QH;
		return topo;
	};
	const yArm = coloca(V.arm);
	y += 74;
	const yMem = coloca(V.mem);
	y += 74;
	const yCpu = coloca(V.cpu);
	y += 34;
	pecas.push(ponte(y, 'E a memória também troca dados com:'));
	y += 76;
	coloca(V.es);
	y += 34;
	coloca(V.rede);
	y += 40;
	pecas.push(em(passoV.svg, 20, y));
	const VH = Math.ceil(y + passoV.alt + 30);
	const vertical = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}">
${defs}
${fundo(VW, VH)}
<g transform="translate(20 18)">${etiquetaFig}${texto(fontes.titulo, 'AS PEÇAS DE UM', 0, 64, 24, { cor: COR.papel, espaco: 1 })}${texto(fontes.titulo, 'COMPUTADOR', 0, 90, 24, { cor: COR.papel, espaco: 1 })}</g>
${pecas.join('\n')}
${seta([120, yArm + QH - 6], [112, yArm + QH + 36], [140, yMem + 12], COR.ouro, { largura: 14 })}
${rotulo(226, yArm + QH + 38, 'carrega', COR.ouro)}
${seta([140, yMem + QH - 6], [124, yMem + QH + 36], [140, yCpu + 12], COR.sys, { largura: 14, duasPontas: true })}
${rotulo(226, yMem + QH + 38, 'executa', COR.sys)}
</svg>
`;
	return { horizontal, vertical };
}

const fig = figuraComputador();
writeFileSync(new URL('computador.svg', DESTINO), fig.horizontal);
writeFileSync(new URL('computador-vertical.svg', DESTINO), fig.vertical);
console.log('✓ figuras geradas em public/figuras/');
