// Gera as ilustrações da capa (lua, céu e cidade) em src/assets/capa/.
// Os desenhos são SVG com traço de tinta irregular (filtro de deslocamento),
// retícula de mangá nas sombras e semente fixa, para o resultado ser sempre o mesmo.
// Uso: node scripts/gerar-capa.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const DESTINO = new URL('../src/assets/capa/', import.meta.url);
mkdirSync(DESTINO, { recursive: true });

function semente(s) {
	return () => {
		s |= 0;
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const n = (v) => +v.toFixed(1);

// Curva fechada suave (Catmull-Rom convertida em Bézier) para manchas orgânicas.
function suave(pts) {
	const k = pts.length;
	let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
	for (let i = 0; i < k; i++) {
		const [p0, p1, p2, p3] = [pts[(i - 1 + k) % k], pts[i], pts[(i + 1) % k], pts[(i + 2) % k]];
		d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
	}
	return d + 'Z';
}
function mancha(rnd, cx, cy, r, irregular = 0.28) {
	const pts = [];
	const lados = 9 + Math.floor(rnd() * 4);
	for (let i = 0; i < lados; i++) {
		const a = (i / lados) * Math.PI * 2;
		const rr = r * (1 - irregular / 2 + rnd() * irregular);
		pts.push([cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr]);
	}
	return suave(pts);
}

const tinta = (id, escala, freq = 0.03, s = 7) =>
	`<filter id="${id}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${s}"/><feDisplacementMap in="SourceGraphic" scale="${escala}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

// Nuvem de anime: "puffs" sobrepostos de tamanhos variados, base reta, contorno de tinta só por fora
// (traço grosso embaixo, preenchimento por cima) e luz da lua na borda superior.
function nuvem(rnd, id, x0, x1, base, alt) {
	const puffs = [];
	let x = x0;
	while (x < x1) {
		const t = (x - x0) / (x1 - x0);
		const env = Math.pow(Math.sin(Math.PI * Math.min(Math.max(t, 0.04), 0.96)), 0.8);
		const r = 5 + alt * env * (0.45 + rnd() * 0.6);
		puffs.push([x, base - r * (0.15 + rnd() * 0.45), r]);
		x += r * (0.55 + rnd() * 0.6);
	}
	const frente = [];
	for (let i = 1; i < puffs.length - 1; i++) {
		if (rnd() < 0.4) {
			const [px, , pr] = puffs[i];
			const r = pr * (0.45 + rnd() * 0.25);
			frente.push([px + pr * (rnd() - 0.5), base - r * 0.35, r]);
		}
	}
	const circulos = (lista, attrs = '') => lista.map(([cx, cy, r]) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"${attrs}/>`).join('');
	const todos = circulos(puffs);
	const dobras = frente
		.map(([cx, cy, r]) => {
			const a0 = (205 * Math.PI) / 180,
				a1 = (300 * Math.PI) / 180;
			return `M${n(cx + Math.cos(a0) * r)} ${n(cy + Math.sin(a0) * r)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + Math.cos(a1) * r)} ${n(cy + Math.sin(a1) * r)}`;
		})
		.join('');
	const topo = Math.min(...puffs.map(([, cy, r]) => cy - r));
	const cortes = puffs.filter(([, cy, r]) => cy + r > base).map(([cx, cy, r]) => [cx, Math.sqrt(r * r - (base - cy) ** 2)]);
	const baseIni = Math.min(...cortes.map(([cx, c]) => cx - c)),
		baseFim = Math.max(...cortes.map(([cx, c]) => cx + c));
	return `<g clip-path="url(#${id}-base)">
	<defs>
		<clipPath id="${id}-base"><rect x="0" y="0" width="2000" height="${n(base)}"/></clipPath>
		<clipPath id="${id}-forma">${todos}</clipPath>
		<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="0" y1="${n(topo)}" x2="0" y2="${n(base)}">
			<stop offset="0" stop-color="#5a51b4"/><stop offset=".6" stop-color="#352d84"/><stop offset="1" stop-color="#211a58"/>
		</linearGradient>
	</defs>
	<g fill="none" stroke="#120d33" stroke-width="3.6">${todos}</g>
	<g fill="#c9c1ff">${todos}</g>
	<g fill="url(#${id}-g)" transform="translate(2.5 3.5)" clip-path="url(#${id}-forma)">${todos}${circulos(frente)}</g>
	<path d="${dobras}" fill="none" stroke="#120d33" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
	<path d="M${n(baseIni)} ${n(base - 0.9)}H${n(baseFim)}" stroke="#120d33" stroke-width="1.8" stroke-linecap="round"/>
</g>`;
}

// ---------------------------------------------------------------- lua
function desenharLua() {
	const rnd = semente(1137);
	const cx = 330,
		cy = 200,
		r = 150;
	// Mares lunares: três regiões contínuas, cada uma feita de manchas sobrepostas.
	const mares = [
		[[-60, -40, 26], [-34, -62, 20], [-40, -18, 18], [-74, -8, 14]],
		[[24, -40, 18], [44, -14, 26], [30, 16, 18], [58, 22, 14], [70, -44, 12]],
		[[-24, 56, 20], [-2, 72, 14], [-52, 44, 12]],
	]
		.flat()
		.map(([dx, dy, rr]) => mancha(rnd, cx + dx, cy + dy, rr, 0.35))
		.join('');
	const crateras = [
		[-96, -72, 10],
		[74, -98, 7],
		[98, 58, 15],
		[-38, 98, 11],
		[8, -14, 6],
		[-114, 40, 6],
		[56, 104, 7],
		[118, -14, 9],
		[-64, -108, 5],
		[-6, 34, 4],
		[22, 120, 4],
	]
		.map(([dx, dy, rr]) => {
			const x = cx + dx,
				y = cy + dy;
			const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
			const ry = rr * (1 - (Math.hypot(dx, dy) / r) * 0.45);
			return `<g transform="translate(${x} ${y}) rotate(${n(ang)})">
	<ellipse rx="${n(ry)}" ry="${rr}" fill="#cdc8f1" stroke="#7d77c4" stroke-width="1.3"/>
	<path d="M${n(-ry * 0.8)} ${n(-rr * 0.55)}A${n(ry * 0.9)} ${n(rr * 0.9)} 0 0 1 ${n(ry * 0.2)} ${n(-rr * 0.9)}" stroke="#6c66b6" stroke-width="${n(rr * 0.28)}" fill="none" opacity=".55"/>
	<path d="M${n(ry * 0.95)} ${n(-rr * 0.2)}A${n(ry)} ${rr} 0 0 1 ${n(-ry * 0.2)} ${n(rr * 0.98)}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/>
</g>`;
		})
		.join('\n');

	const nuvens = [
		[150, 560, 336, 46],
		[40, 300, 362, 26],
		[390, 590, 360, 22],
		[50, 200, 128, 15],
	]
		.map(([a, b, y, h], i) => nuvem(rnd, `nuvem${i}`, a, b, y, h))
		.join('\n');

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460">
<defs>
	${tinta('tinta', 3.2, 0.035, 4)}
	${tinta('tinta-leve', 2, 0.05, 9)}
	<radialGradient id="halo" cx="${cx}" cy="${cy}" r="290" gradientUnits="userSpaceOnUse">
		<stop offset=".45" stop-color="#b9c3ff" stop-opacity=".5"/><stop offset=".7" stop-color="#7f8dff" stop-opacity=".16"/><stop offset="1" stop-color="#5b3bd6" stop-opacity="0"/>
	</radialGradient>
	<radialGradient id="disco" cx=".38" cy=".34" r=".72">
		<stop offset="0" stop-color="#fffdf6"/><stop offset=".45" stop-color="#f0ecff"/><stop offset=".82" stop-color="#ccc7f4"/><stop offset="1" stop-color="#aeaae6"/>
	</radialGradient>
	<pattern id="retícula" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
		<circle cx="2.5" cy="2.5" r="1.15" fill="#7a74c4"/>
	</pattern>
	<pattern id="hachura" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
		<line x1="0" y1="0" x2="0" y2="5.5" stroke="#5a54a8" stroke-width="1.3"/>
	</pattern>
	<filter id="borrar"><feGaussianBlur stdDeviation="1.6"/></filter>
	<clipPath id="lua"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
	<mask id="sombra">
		<circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="#fff"/>
		<circle cx="${cx - 40}" cy="${cy - 32}" r="${r + 6}" fill="#000"/>
	</mask>
</defs>
<circle cx="${cx}" cy="${cy}" r="290" fill="url(#halo)"/>
<g filter="url(#tinta-leve)">
	<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#disco)"/>
	<g clip-path="url(#lua)">
		<path d="${mares}" fill="#bdb7ea" opacity=".6" filter="url(#borrar)"/>
		<path d="${mares}" fill="url(#retícula)" opacity=".28"/>
		${crateras}
		<g mask="url(#sombra)">
			<rect width="600" height="460" fill="#6e68bc" opacity=".42"/>
			<rect width="600" height="460" fill="url(#hachura)" opacity=".6"/>
		</g>
	</g>
</g>
<g filter="url(#tinta)" fill="none" stroke="#1a1342" stroke-linecap="round">
	<circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="3.4"/>
	<path d="M${cx + 148} ${cy + 26}A${r + 3} ${r + 3} 0 0 1 ${cx + 40} ${cy + 147}" stroke-width="1.3" opacity=".7"/>
	<path d="M${cx - 30} ${cy + 150}A${r + 2} ${r + 2} 0 0 1 ${cx - 120} ${cy + 96}" stroke-width="1.1" opacity=".5"/>
</g>
<g filter="url(#tinta-leve)">
${nuvens}
</g>
</svg>
`;
}

// ---------------------------------------------------------------- céu: linhas de velocidade e estrelas
function desenharCeu() {
	const rnd = semente(2024);
	const c = 500;
	let linhas = '';
	for (let a = 0; a < 360; a += 1.2 + rnd() * 3.6) {
		const larg = 0.12 + rnd() * rnd() * 1.4;
		const r0 = 70 + rnd() * 90;
		const r1 = 520 + rnd() * 180;
		const rad = (g) => (g * Math.PI) / 180;
		const ponta = [c + Math.cos(rad(a)) * r0, c + Math.sin(rad(a)) * r0];
		const p1 = [c + Math.cos(rad(a - larg)) * r1, c + Math.sin(rad(a - larg)) * r1];
		const p2 = [c + Math.cos(rad(a + larg)) * r1, c + Math.sin(rad(a + larg)) * r1];
		linhas += `<path d="M${n(ponta[0])} ${n(ponta[1])}L${n(p1[0])} ${n(p1[1])}L${n(p2[0])} ${n(p2[1])}Z" opacity="${n(0.25 + rnd() * 0.75)}"/>`;
	}
	let estrelas = '';
	for (let i = 0; i < 140; i++) {
		const x = rnd() * 1000,
			y = rnd() * 1000;
		if (Math.hypot(x - c, y - c) < 75) continue;
		if (rnd() < 0.16) {
			const s = 1.6 + rnd() * 2.6;
			estrelas += `<path transform="translate(${n(x)} ${n(y)})" d="M0 ${-s}Q${n(s * 0.14)} ${n(-s * 0.14)} ${s} 0Q${n(s * 0.14)} ${n(s * 0.14)} 0 ${s}Q${n(-s * 0.14)} ${n(s * 0.14)} ${-s} 0Q${n(-s * 0.14)} ${n(-s * 0.14)} 0 ${-s}Z" fill="#e9ecff" opacity="${n(0.6 + rnd() * 0.4)}"/>`;
		} else {
			estrelas += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.25 + rnd() * 0.45)}" fill="#dfe6ff" opacity="${n(0.35 + rnd() * 0.55)}"/>`;
		}
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">
<defs>
	<radialGradient id="fade" cx="${c}" cy="${c}" r="560" gradientUnits="userSpaceOnUse">
		<stop offset=".1" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="1"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/>
	</radialGradient>
	<mask id="m"><rect width="1000" height="1000" fill="url(#fade)"/></mask>
</defs>
${estrelas}
<g mask="url(#m)" fill="#ffffff" fill-opacity=".09">${linhas}</g>
</svg>
`;
}

// ---------------------------------------------------------------- cidade
function desenharCidade() {
	const rnd = semente(88);
	const W = 1600,
		CHAO = 170;
	const ret = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
	const entre = (a, b) => a + rnd() * (b - a);

	// Janelas acesas em grupos (um andar inteiro, uma coluna, um apartamento), nunca em grade completa.
	function janelas(x, topo, w, { tam, passo, chance, cores }) {
		let s = '';
		const colunas = Math.max(1, Math.floor((w - 4) / passo[0]));
		const margem = (w - colunas * passo[0]) / 2 + (passo[0] - tam[0]) / 2;
		const andares = Math.floor((CHAO - 8 - (topo + 5)) / passo[1]);
		const grupos = Math.floor(chance * colunas * andares * entre(0.3, 1.4));
		const acesas = new Set();
		for (let g = 0; g < grupos; g++) {
			const c = Math.floor(rnd() * colunas),
				a = Math.floor(rnd() * andares);
			const dir = rnd() < 0.6 ? [1, 0] : [0, 1];
			const len = 1 + Math.floor(rnd() * rnd() * 4);
			for (let k = 0; k < len; k++) acesas.add(`${c + dir[0] * k},${a + dir[1] * k}`);
		}
		for (const chave of acesas) {
			const [c, a] = chave.split(',').map(Number);
			if (c >= colunas || a >= andares) continue;
			const cor = cores[Math.floor(rnd() * rnd() * cores.length)];
			s += `<rect x="${n(x + margem + c * passo[0])}" y="${n(topo + 5 + a * passo[1])}" width="${tam[0]}" height="${tam[1]}" fill="${cor}"/>`;
		}
		return s;
	}

	// Camada distante: silhuetas apagadas pela névoa, poucas luzes e uma torre de TV.
	let longe = '',
		longeJ = '';
	for (let x = -10; x < W; ) {
		const w = entre(24, 64);
		const alto = rnd() < 0.18;
		const h = alto ? entre(80, 112) : entre(36, 70);
		const topo = CHAO - h;
		longe += ret(x, topo, w, h);
		const tipo = rnd();
		if (tipo < 0.22) longe += ret(x + w * 0.25, topo - 7, w * 0.5, 8);
		else if (tipo < 0.34 && alto) longe += `M${n(x)} ${n(topo)}L${n(x + w / 2)} ${n(topo - entre(10, 20))}L${n(x + w)} ${n(topo)}Z`;
		if (alto && rnd() < 0.6) {
			const ax = x + w * entre(0.3, 0.7);
			longe += ret(ax, topo - 22, 1.2, 23);
			longeJ += `<circle cx="${n(ax + 0.6)}" cy="${n(topo - 22)}" r="1.4" fill="#ff4f7a"/>`;
		}
		longeJ += janelas(x, topo, w, { tam: [1.8, 2], passo: [5, 6], chance: 0.05, cores: ['#a79cf5', '#ffd58f'] });
		x += w + entre(-8, 4);
	}
	const tx = 1300;
	const torre = `M${tx - 6} ${CHAO}L${tx - 2.5} 52h5L${tx + 6} ${CHAO}Z${ret(tx - 12, 42, 24, 10)}${ret(tx - 8, 34, 16, 8)}${ret(tx - 1, 4, 2, 31)}`;

	// Camada do meio: prédios residenciais, um templo e um letreiro.
	let meio = '',
		meioJ = '',
		meioLuz = '';
	const tc = 515;
	for (let x = -20; x < W; ) {
		if (x > tc - 75 && x < tc + 70) {
			x = tc + 70;
			continue;
		}
		const w = entre(30, 88),
			h = entre(26, 64);
		const topo = CHAO - h;
		meio += ret(x, topo, w, h);
		meioLuz += `M${n(x + 1)} ${n(topo + 0.8)}H${n(x + w - 1)}V${n(topo + entre(8, 22))}`;
		const tipo = rnd();
		if (tipo < 0.2) meio += ret(x + w * entre(0.1, 0.5), topo - 7, entre(9, 15), 7);
		else if (tipo < 0.34) meio += `M${n(x - 2)} ${n(topo)}L${n(x + w * 0.3)} ${n(topo - 11)}H${n(x + w * 0.7)}L${n(x + w + 2)} ${n(topo)}Z`;
		else if (tipo < 0.5) {
			const cx = x + w * entre(0.25, 0.7);
			meio += ret(cx - 6, topo - 16, 12, 10) + `M${n(cx - 7)} ${n(topo - 16)}h14l-2 -3h-10Z` + ret(cx - 4.5, topo - 6, 1.5, 6) + ret(cx + 3, topo - 6, 1.5, 6);
		}
		if (rnd() < 0.25) meio += ret(x + w * entre(0.1, 0.9), topo - entre(12, 24), 1.4, 24);
		meioJ += janelas(x, topo, w, { tam: [3.4, 4], passo: [8.5, 10], chance: 0.12, cores: ['#ffcf7a', '#ffe3a8', '#ffb86b', '#7fdcff', '#ff8fa6'] });
		x += w + entre(1, 9);
	}
	// Templo de telhado curvo (giwa): dois andares, beiral levantado nas pontas.
	const telhado = (cx, y, larg) =>
		`M${n(cx - larg)} ${n(y - 3)}Q${n(cx - larg * 0.72)} ${n(y)} ${n(cx - larg * 0.55)} ${n(y - 9)}L${n(cx - larg * 0.34)} ${n(y - 20)}H${n(cx + larg * 0.34)}L${n(cx + larg * 0.55)} ${n(y - 9)}Q${n(cx + larg * 0.72)} ${n(y)} ${n(cx + larg)} ${n(y - 3)}Q${n(cx + larg * 0.82)} ${n(y + 2)} ${n(cx + larg * 0.6)} ${n(y + 2)}H${n(cx - larg * 0.6)}Q${n(cx - larg * 0.82)} ${n(y + 2)} ${n(cx - larg)} ${n(y - 3)}Z`;
	meio += ret(tc - 40, 128, 80, 42) + telhado(tc, 128, 70) + ret(tc - 28, 92, 56, 18) + telhado(tc, 92, 50);
	meioJ += `<rect x="${tc - 30}" y="140" width="5" height="30" fill="#2a2168"/><rect x="${tc + 25}" y="140" width="5" height="30" fill="#2a2168"/><rect x="${tc - 14}" y="146" width="28" height="24" fill="#ffb86b" opacity=".35"/>`;
	// Letreiro vertical de neon com 보안 ("segurança"), desenhado traço a traço.
	const lx = 985,
		ly = 66;
	const letreiro = `<g transform="translate(${lx} ${ly})">
	<rect width="22" height="44" rx="2" fill="#0c0824" stroke="#ff4f7a" stroke-width="1.8"/>
	<path d="M6 4v8M16 4v8M6 8h10M6 12h10M11 13v3M4 16.5h14M6 33v5h11M16 21v12M16 26h3" stroke="#ffe0e8" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
	<circle cx="9" cy="26" r="3.4" stroke="#ffe0e8" stroke-width="1.6" fill="none"/>
	<rect x="9" y="44" width="4" height="10" fill="#150f38"/>
</g>`;

	// Primeiro plano: telhados com caixas-d'água, antenas, ar-condicionado, guarda-corpo e fiação.
	let perto = '',
		pertoL = '';
	for (let x = -10; x < W; ) {
		const w = entre(90, 210),
			h = entre(10, 26);
		const topo = CHAO - h;
		perto += ret(x, topo, w, h);
		if (rnd() < 0.3) {
			const gx0 = x + entre(4, 20),
				gx1 = gx0 + entre(40, w * 0.6);
			let gc = `M${n(gx0)} ${n(topo - 8)}H${n(gx1)}`;
			for (let px = gx0; px <= gx1; px += entre(11, 15)) gc += `M${n(px)} ${n(topo)}V${n(topo - 8)}`;
			pertoL += gc;
		}
		const itens = Math.floor(rnd() * 3);
		for (let i = 0; i < itens; i++) {
			const ix = x + entre(0.1, 0.85) * w;
			const qual = rnd();
			if (qual < 0.35) {
				const cw = entre(14, 20),
					ch = entre(11, 16);
				perto += `M${n(ix)} ${n(topo - 9)}h${n(cw)}v${n(-ch)}q${n(-cw / 2)} -4 ${n(-cw)} 0Z`;
				pertoL += `M${n(ix + 2)} ${n(topo)}L${n(ix + 3)} ${n(topo - 9)}M${n(ix + cw - 2)} ${n(topo)}L${n(ix + cw - 3)} ${n(topo - 9)}M${n(ix + 2)} ${n(topo - 1)}L${n(ix + cw - 3)} ${n(topo - 8)}`;
			} else if (qual < 0.6) {
				const ah = entre(20, 34);
				pertoL += `M${n(ix)} ${n(topo)}V${n(topo - ah)}`;
				for (let k = 0; k < 3; k++) pertoL += `M${n(ix - (10 - k * 3) / 2)} ${n(topo - ah + 3 + k * 5)}h${n(10 - k * 3)}`;
			} else if (qual < 0.8) {
				perto += ret(ix, topo - 7, 12, 7);
			} else {
				perto += `M${n(ix)} ${n(topo - 11)}a7 7 0 0 0 11 7l-2 4h-5l1 -4Z`;
			}
		}
		x += w + entre(-4, 4);
	}
	const postes = [250, 820, 1380];
	for (const px of postes) {
		pertoL += `M${px} ${CHAO}V96M${px - 14} 104h28`;
		perto += ret(px - 13, 101, 2.4, 3.5) + ret(px + 10.6, 101, 2.4, 3.5);
	}
	let fios = '';
	const pontos = [-60, ...postes, W + 60];
	for (let i = 0; i < pontos.length - 1; i++) {
		const a = pontos[i],
			b = pontos[i + 1];
		for (const [off, curva] of [
			[-12, 18 + entre(0, 8)],
			[12, 24 + entre(0, 8)],
		]) {
			fios += `M${a + off} 102Q${n((a + b) / 2)} ${n(102 + curva * 2)} ${b + off} 102`;
		}
	}

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CHAO}" preserveAspectRatio="xMidYMax slice">
<defs>
	${tinta('t1', 2, 0.04, 3)}
	${tinta('t2', 1.5, 0.06, 5)}
	<linearGradient id="nevoa" x1="0" y1="0" x2="0" y2="1">
		<stop offset="0" stop-color="#3a2d86"/><stop offset="1" stop-color="#241a5c"/>
	</linearGradient>
	<filter id="neon" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="2.6"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<g filter="url(#t1)" opacity=".9">
	<path d="${longe}${torre}" fill="url(#nevoa)"/>
	${longeJ}
	<circle cx="${tx}" cy="4" r="1.6" fill="#ff4f7a"/>
</g>
<g filter="url(#t2)">
	<path d="${meio}" fill="#140e36" stroke="#0a0720" stroke-width="1"/>
	<path d="${meioLuz}" fill="none" stroke="#4a3fa6" stroke-width="1.4" opacity=".75"/>
	${meioJ}
</g>
<g filter="url(#neon)">${letreiro}</g>
<g filter="url(#t2)">
	<path d="${fios}" fill="none" stroke="#05060f" stroke-width="1.1" opacity=".9"/>
	<path d="${perto}" fill="#03050d"/>
	<path d="${pertoL}" fill="none" stroke="#03050d" stroke-width="1.8" stroke-linecap="round"/>
	<rect y="${CHAO - 4}" width="${W}" height="4" fill="#03050d"/>
</g>
</svg>
`;
}

writeFileSync(new URL('lua.svg', DESTINO), desenharLua());
writeFileSync(new URL('ceu.svg', DESTINO), desenharCeu());
writeFileSync(new URL('cidade.svg', DESTINO), desenharCidade());
console.log('✓ lua.svg, ceu.svg e cidade.svg gerados em src/assets/capa/');
