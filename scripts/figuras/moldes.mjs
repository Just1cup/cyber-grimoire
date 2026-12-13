// Moldes de figura: recebem só os dados (quem participa, que etapas, que partes) e devolvem
// as duas montagens prontas: { horizontal, vertical }.
//   sequencia: troca de mensagens entre participantes (Kerberos, DNS, TCP...)
//   fluxo:     etapas em ordem, ligadas por setas (pipeline, ciclo de vida...)
//   arvore:    hierarquia com recuo (processos pai e filho, pastas)
//   dissecar:  um texto (URL, comando, nome) separado em partes explicadas
import { COR, n, fontes, texto, quebrar, largura, svg, em, cabecalho, narracao, ponte, carimbo, larguraCarimbo, sfx, numero, seta, rotulo, trilha, P } from './base.mjs';
import { obj } from './objetos.mjs';

export const LH = 1010; // largura da montagem horizontal
export const LV = 336; // largura da montagem vertical (celular)
const PV = LV - 40; // largura útil de um quadro no celular

let contador = 0;
const uid = (p) => `${p}${++contador}`;

// Cores de fundo dos quadros, por cor de destaque.
const TONS = {
	[COR.sys]: ['#0f2a4e', '#081530'],
	[COR.ouro]: ['#2a2148', '#140f2c'],
	[COR.rubi]: ['#3a1236', '#1a0a20'],
	[COR.menta]: ['#0e2f3a', '#07161f'],
	[COR.lilas]: ['#22175a', '#120c36'],
};
const tom = (cor) => TONS[cor] || TONS[COR.lilas];
const corEscura = (cor) => ({ [COR.ouro]: '#9a6400', [COR.menta]: '#0d7550', [COR.rubi]: '#c4183a', [COR.sys]: '#0b6f9c' })[cor] || '#4b3fa6';

// Fundo de quadro: gradiente, retícula, brilho e borda de tinta.
export function painel(w, h, cor = COR.lilas, { brilho = true } = {}) {
	const id = uid('p');
	const [a, b] = tom(cor);
	return `<defs>
		<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
		<radialGradient id="${id}b" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="${cor}" stop-opacity=".28"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>
	</defs>
	<rect x="5" y="6" width="${n(w)}" height="${n(h)}" fill="${COR.tinta}"/>
	<rect width="${n(w)}" height="${n(h)}" fill="url(#${id}f)"/>
	<rect width="${n(w)}" height="${n(h)}" fill="url(#retícula)" opacity=".5"/>
	${brilho ? `<rect width="${n(w)}" height="${n(h)}" fill="url(#${id}b)"/>` : ''}
	<rect width="${n(w)}" height="${n(h)}" fill="none" stroke="${COR.tinta}" stroke-width="4.5" filter="url(#tinta)"/>`;
}

// Texto com halo escuro, legível por cima de linhas e retícula.
const halo = (fonte, str, x, y, tam, cor, ancora = 'middle') => texto(fonte, str, x, y, tam, { ancora, cor, contorno: COR.noite, traco: 5 });

// Ajusta o tamanho da fonte para caber em `max`, sem passar de `tam` nem ficar abaixo de `minimo`.
const caber = (fonte, str, tam, max, minimo = 12) => Math.max(minimo, Math.min(tam, (tam * max) / largura(fonte, str, tam)));

// Cartão de legenda (papel) com título e linhas; devolve { svg, alt }.
function legenda(w, { titulo, sub, texto: frase, cor = COR.sys, tamTitulo = 20 }) {
	const tt = titulo ? quebrar(fontes.titulo, titulo, tamTitulo, w - 30) : [];
	const ss = sub ? quebrar(fontes.negrito, sub, 15, w - 30) : [];
	const ff = frase ? quebrar(fontes.corpo, frase, 15.5, w - 30) : [];
	let y = 12;
	let c = '';
	for (const l of tt) {
		y += tamTitulo + 2;
		c += texto(fontes.titulo, l, 16, y, caber(fontes.titulo, l, tamTitulo, w - 28, 11), { cor: COR.noite });
	}
	for (const l of ss) {
		y += 20;
		c += texto(fontes.negrito, l, 16, y, 15, { cor: corEscura(cor) });
	}
	if (ff.length) y += 4;
	for (const l of ff) {
		y += 21;
		c += texto(fontes.corpo, l, 16, y, 15.5, { cor: COR.texto });
	}
	const h = y + 14;
	return {
		alt: h,
		svg: `<rect x="3" y="4" width="${n(w)}" height="${n(h)}" fill="${COR.tinta}"/>
		<rect width="${n(w)}" height="${n(h)}" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.6"/>
		<rect width="6" height="${n(h)}" fill="${cor}"/>${c}`,
	};
}

// ============================================================ sequência de mensagens
export function sequencia({ numero: num, titulo, atores, mensagens, rodape }) {
	return { horizontal: sequenciaH(num, titulo, atores, mensagens, rodape), vertical: sequenciaV(num, titulo, atores, mensagens, rodape) };
}

function cartaoAtor(w, a) {
	const h = 156;
	const nome = texto(fontes.titulo, a.nome, w / 2, 124, caber(fontes.titulo, a.nome, 17, w - 18), { ancora: 'middle', cor: COR.noite });
	const sub = a.sub ? texto(fontes.mono, a.sub, w / 2, 143, caber(fontes.mono, a.sub, 13, w - 16, 10), { ancora: 'middle', cor: corEscura(a.cor) }) : '';
	return `${painel(w, h, a.cor)}
	${obj(a.icone, w / 2, 52, 78, a.opcoes)}
	<rect x="6" y="100" width="${w - 12}" height="${a.sub ? 52 : 36}" fill="${COR.papel}" stroke="${COR.tinta}" stroke-width="2.4"/>
	${nome}${sub}`;
}

function sequenciaH(num, titulo, atores, mensagens, rodape) {
	const W = LH;
	const cab = cabecalho(num, titulo, W);
	const k = atores.length;
	const esq = 66,
		dir = 24;
	const util = W - esq - dir;
	const cw = Math.min(196, util / k - 18);
	const lane = atores.map((_, i) => (k === 1 ? esq + util / 2 : esq + cw / 2 + (i * (util - cw)) / (k - 1)));
	const topo = cab.alt + 14;
	let c = atores.map((a, i) => em(cartaoAtor(cw, a), lane[i] - cw / 2, topo)).join('');
	let y = topo + 156 + 34;
	let corpo = '';
	for (const m of mensagens) {
		if (m.tipo === 'faixa') {
			const p = ponte(W - 2 * esq + 30, m.texto);
			corpo += em(p.svg, esq - 15, y - 8);
			y += p.alt + 22;
			continue;
		}
		const [a, b] = [lane[m.de], lane[m.para]];
		const ini = Math.min(a, b),
			fim = Math.max(a, b);
		const vao = fim - ini - 28;
		const cor = m.cor || COR.sys;
		if (m.tipo === 'tunel') {
			const yb = y + 4;
			corpo += `<rect x="${n(ini - 6)}" y="${n(yb - 16)}" width="${n(fim - ini + 12)}" height="34" rx="17" fill="${COR.tinta}"/>
			<rect x="${n(ini)}" y="${n(yb - 11)}" width="${n(fim - ini)}" height="24" rx="12" fill="${cor}"/>
			<rect x="${n(ini + 10)}" y="${n(yb - 7)}" width="${n(fim - ini - 20)}" height="4" rx="2" fill="#fff" opacity=".45"/>
			${texto(fontes.negrito, m.texto, (ini + fim) / 2, yb + 6.5, caber(fontes.negrito, m.texto, 16, vao), { ancora: 'middle', cor: COR.noite })}`;
			if (m.passo) corpo += numero(30, yb + 1, m.passo, cor, 14);
			if (m.sub) {
				corpo += halo(fontes.corpo, m.sub, (ini + fim) / 2, yb + 40, caber(fontes.corpo, m.sub, 14.5, vao + 20), COR.lilas);
				y += 22;
			}
			y += 62;
			continue;
		}
		const larg = Math.max(vao + 30, 200);
		const linhas = quebrar(fontes.negrito, m.texto, 16.5, larg);
		const ys = y + (linhas.length - 1) * 20;
		corpo += linhas.map((l, i) => halo(fontes.negrito, l, (ini + fim) / 2, y + i * 20, caber(fontes.negrito, l, 16.5, larg), COR.papel)).join('');
		const ya = ys + 20;
		const ax = a < b ? a + 10 : a - 10,
			bx = a < b ? b - 10 : b + 10;
		corpo += seta([ax, ya], [(ax + bx) / 2, ya - 7], [bx, ya], cor, { largura: 9, duasPontas: m.duasPontas });
		let fimLinha = ya + 14;
		if (m.sub) {
			const ls = quebrar(fontes.mono, m.sub, 13.5, Math.max(vao, 160));
			corpo += ls.map((l, i) => halo(fontes.mono, l, (ini + fim) / 2, ya + 30 + i * 18, 13.5, COR.lilas)).join('');
			fimLinha = ya + 18 + ls.length * 18;
		}
		if (m.passo) corpo += numero(30, ya, m.passo, cor, 14);
		if (m.nota) {
			const xl = lane[m.nota.ator ?? m.para];
			const wc = larguraCarimbo(m.nota.texto, 13);
			// o carimbo vai para o lado da linha da vida oposto ao vão da mensagem; se não couber, sobe
			const ladoDir = xl >= fim - 1;
			const cabeDir = xl + 14 + wc <= W - 8,
				cabeEsq = xl - 14 - wc >= 8;
			const fora = ladoDir ? !cabeDir : !cabeEsq;
			const xc = ladoDir ? (cabeDir ? xl + 14 : xl - 14 - wc) : cabeEsq ? xl - 14 - wc : xl + 14;
			corpo += carimbo(xc, fora ? ya - 50 : ya - 30, m.nota.texto, m.nota.cor || COR.menta, { tam: 13, rot: -4 });
		}
		y = fimLinha + 26;
	}
	const fimVidas = y - 6;
	const vidas = lane.map((x) => `<path d="M${n(x)} ${topo + 162}V${n(fimVidas)}" stroke="#4a568c" stroke-width="2.6" stroke-dasharray="7 7"/>`).join('');
	c = vidas + c + corpo;
	if (rodape) {
		const r = narracao(W - 40, rodape);
		c += em(r.svg, 20, y + 6);
		y += r.alt + 16;
	}
	return svg(W, y + 22, cab.svg + c);
}

function sequenciaV(num, titulo, atores, mensagens, rodape) {
	const cab = cabecalho(num, titulo, LV);
	let y = cab.alt + 18;
	let c = '';
	// Elenco
	const linhasElenco = atores.map((a) => {
		const nome = quebrar(fontes.titulo, a.nome, 16, PV - 96);
		const sub = a.sub ? quebrar(fontes.mono, a.sub, 13, PV - 96) : [];
		return { a, nome, sub, h: Math.max(64, 16 + nome.length * 19 + sub.length * 17 + 10) };
	});
	const hElenco = 50 + linhasElenco.reduce((s, l) => s + l.h, 0) + 8;
	let el = painel(PV, hElenco, COR.lilas) + texto(fontes.titulo, 'QUEM PARTICIPA', 16, 32, 17, { cor: COR.ouro, espaco: 1 });
	let ye = 46;
	for (const l of linhasElenco) {
		el += obj(l.a.icone, 44, ye + l.h / 2, 54, l.a.opcoes);
		let yt = ye + l.h / 2 - ((l.nome.length * 19 + l.sub.length * 17) / 2) + 14;
		for (const s of l.nome) {
			el += texto(fontes.titulo, s, 82, yt, 16, { cor: COR.papel });
			yt += 19;
		}
		for (const s of l.sub) {
			el += texto(fontes.mono, s, 82, yt - 2, 13, { cor: l.a.cor || COR.sys });
			yt += 17;
		}
		ye += l.h;
	}
	c += em(el, 20, y);
	y += hElenco + 22;
	for (const m of mensagens) {
		if (m.tipo === 'faixa') {
			const p = ponte(PV, m.texto);
			c += em(p.svg, 20, y);
			y += p.alt + 18;
			continue;
		}
		const cor = m.cor || COR.sys;
		const [ia, ib] = [Math.min(m.de, m.para), Math.max(m.de, m.para)];
		const [A, B] = [atores[ia], atores[ib]];
		const nomeA = quebrar(fontes.titulo, A.nome, 13.5, 116),
			nomeB = quebrar(fontes.titulo, B.nome, 13.5, 116);
		const hNomes = Math.max(nomeA.length, nomeB.length) * 16;
		const txt = quebrar(fontes.negrito, m.texto, 16, PV - 34);
		const sub = m.sub ? quebrar(fontes.mono, m.sub, 13, PV - 34) : [];
		const hNota = m.nota ? 40 : 0;
		const h = 112 + hNomes + txt.length * 21 + sub.length * 18 + hNota + 18;
		let q = painel(PV, h, cor);
		q += obj(A.icone, 62, 58, 62, A.opcoes) + obj(B.icone, PV - 62, 58, 62, B.opcoes);
		q += nomeA.map((s, i) => texto(fontes.titulo, s, 62, 106 + i * 16, 13.5, { ancora: 'middle', cor: COR.papel })).join('');
		q += nomeB.map((s, i) => texto(fontes.titulo, s, PV - 62, 106 + i * 16, 13.5, { ancora: 'middle', cor: COR.papel })).join('');
		if (m.tipo === 'tunel') {
			q += `<rect x="94" y="44" width="${PV - 188}" height="26" rx="13" fill="${cor}" stroke="${COR.tinta}" stroke-width="3"/><rect x="102" y="48" width="${PV - 204}" height="4" rx="2" fill="#fff" opacity=".45"/>`;
		} else {
			const daEsq = m.de === ia;
			const [x0, x1] = daEsq ? [100, PV - 100] : [PV - 100, 100];
			q += seta([x0, 58], [PV / 2, 50], [x1, 58], cor, { largura: 10, duasPontas: m.duasPontas });
		}
		let yt = 112 + hNomes + 14;
		for (const s of txt) {
			q += texto(fontes.negrito, s, 17, yt, 16, { cor: COR.papel });
			yt += 21;
		}
		for (const s of sub) {
			q += texto(fontes.mono, s, 17, yt, 13, { cor: COR.lilas });
			yt += 18;
		}
		if (m.nota) q += carimbo(PV - 16 - larguraCarimbo(m.nota.texto, 13), yt - 4, m.nota.texto, m.nota.cor || COR.menta, { tam: 13, rot: -4 });
		if (m.passo) q += numero(22, 20, m.passo, cor, 14);
		c += em(q, 20, y);
		y += h + 18;
	}
	if (rodape) {
		const r = narracao(PV, rodape);
		c += em(r.svg, 20, y + 4);
		y += r.alt + 12;
	}
	return svg(LV, y + 22, cab.svg + c);
}

// ============================================================ fluxo de etapas
// etapa: { titulo, sub, texto, icone, opcoes, desenho(w, h) => svg, cor, carimbo: [texto, cor], sfx: [texto, cor] }
export function fluxo({ numero: num, titulo, etapas, colunas = 3, rotulos = [], rodape, alturaDesenho = 150, numerar = true, vao = 58, abertura }) {
	const o = { rotulos, rodape, ah: alturaDesenho, numerar, vao, abertura };
	return { horizontal: fluxoH(num, titulo, etapas, colunas, o), vertical: fluxoV(num, titulo, etapas, o) };
}

// Rótulo de ligação entre etapas: texto curto (quebra em até 2 linhas) e, se houver, um ícone acima.
function rotuloLigacao(x, y, r, cor, larg) {
	const { texto: str, icone } = typeof r === 'string' ? { texto: r } : r;
	const linhas = quebrar(fontes.negrito, str, 16, larg);
	let s = linhas.map((l, i) => halo(fontes.negrito, l, x, y + i * 19, caber(fontes.negrito, l, 16, larg, 11), cor)).join('');
	if (icone) s = obj(icone, x, y - 72, 50) + s;
	return s;
}

function quadroEtapa(w, ah, e, i, numerar, hLegenda) {
	const cor = e.cor || COR.sys;
	const leg = legenda(w - 24, { titulo: e.titulo, sub: e.sub, texto: e.texto, cor });
	const h = ah + (hLegenda ?? leg.alt) + 24;
	let q = painel(w, h, cor);
	q += e.desenho ? e.desenho(w, ah) : obj(e.icone, w / 2, ah / 2 + 8, Math.min(ah - 20, 116), e.opcoes);
	if (e.sfx) q += sfx(w - 60, 40, e.sfx[0], { cor: e.sfx[1] || COR.ouro, tam: 22 });
	if (e.carimbo) q += carimbo(w - 14 - larguraCarimbo(e.carimbo[0], 12.5), ah - 22, e.carimbo[0], e.carimbo[1], { tam: 12.5 });
	q += em(leg.svg, 12, ah + 4);
	if (numerar) q += numero(22, 22, i + 1, cor, 15);
	return { svg: q, h, legAlt: leg.alt };
}

function fluxoH(num, titulo, etapas, colunas, { rotulos, rodape, ah, numerar, vao: G, abertura }) {
	const W = LH;
	const cab = cabecalho(num, titulo, W);
	const pw = (W - 40 - (colunas - 1) * G) / colunas;
	const linhas = [];
	for (let i = 0; i < etapas.length; i += colunas) linhas.push(etapas.slice(i, i + colunas));
	let y = cab.alt + 14;
	let c = '',
		setas = '';
	if (abertura) {
		const p = ponte(W - 40, abertura);
		c += em(p.svg, 20, y);
		y += p.alt + 22;
	}
	let anterior = null;
	linhas.forEach((linha, li) => {
		const hLeg = Math.max(...linha.map((e) => legenda(pw - 24, { titulo: e.titulo, sub: e.sub, texto: e.texto }).alt));
		const offset = (W - 40 - (linha.length * pw + (linha.length - 1) * G)) / 2;
		let hLinha = 0;
		linha.forEach((e, j) => {
			const i = li * colunas + j;
			const x = 20 + offset + j * (pw + G);
			const q = quadroEtapa(pw, ah, e, i, numerar, hLeg);
			c += em(q.svg, x, y);
			hLinha = q.h;
			if (anterior) {
				const cor = etapas[i - 1].cor || COR.sys;
				if (anterior.li === li) {
					const ym = y + ah / 2 + 8;
					setas += seta([anterior.x + pw - 12, ym], [anterior.x + pw + G / 2, ym - 8], [x + 12, ym], cor, { largura: 12 });
					if (rotulos[i - 1]) setas += rotuloLigacao(anterior.x + pw + G / 2, ym + 34, rotulos[i - 1], cor, G - 8);
				} else {
					const yMeio = anterior.yFim + 29;
					setas += trilha([[anterior.x + pw / 2, anterior.yFim + 4], [anterior.x + pw / 2, yMeio], [x + pw / 2, yMeio], [x + pw / 2, y - 6]], cor);
					if (rotulos[i - 1]) setas += rotuloLigacao((anterior.x + x + pw) / 2, yMeio + 6, rotulos[i - 1], cor, 200);
				}
			}
			anterior = { x, li, yFim: y + q.h };
		});
		y += hLinha + 58;
	});
	y -= 30;
	c += setas;
	if (rodape) {
		const r = narracao(W - 40, rodape);
		c += em(r.svg, 20, y + 4);
		y += r.alt + 14;
	}
	return svg(W, y + 22, cab.svg + c);
}

function fluxoV(num, titulo, etapas, { rotulos, rodape, ah, numerar, abertura }) {
	const cab = cabecalho(num, titulo, LV);
	let y = cab.alt + 18;
	let c = '';
	if (abertura) {
		const p = ponte(PV, abertura);
		c += em(p.svg, 20, y);
		y += p.alt + 18;
	}
	etapas.forEach((e, i) => {
		const q = quadroEtapa(PV, Math.min(ah, 140), e, i, numerar);
		c += em(q.svg, 20, y);
		y += q.h;
		if (i < etapas.length - 1) {
			const cor = e.cor || COR.sys;
			const r = rotulos[i];
			const comIcone = r && typeof r !== 'string' && r.icone;
			const hv = comIcone ? 78 : 62;
			c += seta([96, y - 4], [88, y + hv / 2 - 4], [100, y + hv - 4], cor, { largura: 12 });
			if (r) c += comIcone ? obj(r.icone, 150, y + hv / 2, 46) + rotuloLigacao(240, y + hv / 2 + 4, r.texto, cor, 150) : rotuloLigacao(210, y + 34, r, cor, 190);
			y += hv;
		}
	});
	if (rodape) {
		const r = narracao(PV, rodape);
		c += em(r.svg, 20, y + 26);
		y += r.alt + 34;
	}
	return svg(LV, y + 22, cab.svg + c);
}

// ============================================================ árvore (processos, pastas)
// no: { nome, nota, nivel, icone, opcoes, destaque: 'alerta' | 'ok' }
export function arvore({ numero: num, titulo, nos, rodape, sfx: onoma }) {
	return { horizontal: arvoreH(num, titulo, nos, rodape, onoma), vertical: arvoreV(num, titulo, nos, rodape, onoma) };
}

// Nomes longos demais quebram em duas linhas, num ponto, hífen ou barra perto do meio.
function partirNome(nome) {
	let melhor = -1;
	[...nome].forEach((ch, i) => {
		const custo = (k) => Math.abs(k - nome.length / 2) - (nome[k] === ' ' ? nome.length / 4 : 0);
		if ('.-/ '.includes(ch) && i > 0 && i < nome.length - 1 && (melhor < 0 || custo(i) < custo(melhor))) melhor = i;
	});
	return melhor < 0 ? [nome] : [nome.slice(0, melhor + 1).trimEnd(), nome.slice(melhor + 1).trimStart()];
}

function cartaoNo(no, tamNome, maxNome) {
	let linhas = [no.nome];
	if (largura(fontes.monoNegrito, no.nome, 11.5) > maxNome) linhas = partirNome(no.nome);
	const t = Math.min(...linhas.map((l) => caber(fontes.monoNegrito, l, tamNome, maxNome, 10)));
	const w = Math.max(...linhas.map((l) => largura(fontes.monoNegrito, l, t))) + 64;
	const h = linhas.length > 1 ? 44 + t + 6 : 44;
	const alerta = no.destaque === 'alerta';
	const borda = alerta ? COR.rubi : no.destaque === 'ok' ? COR.menta : COR.tinta;
	const y0 = h / 2 + t * 0.36 - ((linhas.length - 1) * (t + 6)) / 2;
	const svgC = `${alerta ? `<rect x="-6" y="-6" width="${n(w + 12)}" height="${h + 12}" rx="8" fill="${COR.rubi}" opacity=".35"/>` : ''}
	<rect x="4" y="5" width="${n(w)}" height="${n(h)}" rx="5" fill="${COR.tinta}"/>
	<rect width="${n(w)}" height="${n(h)}" rx="5" fill="${alerta ? '#3a1236' : '#1c2343'}" stroke="${borda}" stroke-width="${alerta ? 3.4 : 2.6}"/>
	${obj(no.icone || 'documento', 25, h / 2, 34, no.opcoes)}
	${linhas.map((l, i) => texto(fontes.monoNegrito, l, 48, y0 + i * (t + 6), t, { cor: alerta ? '#ffd1dc' : COR.papel })).join('')}`;
	return { svg: svgC, w, h };
}

function ligacoes(pos) {
	// pos: [{ x, y, nivel }] com x = início do cartão e y = centro vertical
	let d = '';
	pos.forEach((p, i) => {
		if (p.nivel === 0) return;
		for (let j = i - 1; j >= 0; j--) {
			if (pos[j].nivel === p.nivel - 1) {
				const xp = pos[j].x + 25;
				d += `M${n(xp)} ${n(pos[j].fundo)}V${n(p.y)}H${n(p.x - 2)}`;
				break;
			}
		}
	});
	return `<path d="${d}" fill="none" stroke="${COR.tinta}" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#6f7bb5" stroke-width="3" stroke-linejoin="round"/>`;
}

function arvoreH(num, titulo, nos, rodape, onoma) {
	const W = LH;
	const cab = cabecalho(num, titulo, W);
	const recuo = 50;
	const x0 = 46;
	const cartoes = nos.map((no) => cartaoNo(no, 18, 460 - no.nivel * recuo));
	const colNota = Math.min(W - 330, Math.max(...cartoes.map((c, i) => x0 + nos[i].nivel * recuo + c.w)) + 40);
	let y = cab.alt + 26;
	const pos = [];
	let c = '';
	nos.forEach((no, i) => {
		const notas = no.nota ? quebrar(fontes.corpo, no.nota, 16, W - colNota - 30) : [];
		const hc = cartoes[i].h;
		const h = Math.max(hc + 18, notas.length * 21 + 22);
		const x = x0 + no.nivel * recuo;
		pos.push({ x, y: y + hc / 2, fundo: y + hc, nivel: no.nivel });
		c += em(cartoes[i].svg, x, y);
		if (notas.length) {
			c += `<path d="M${n(x + cartoes[i].w + 10)} ${n(y + hc / 2)}H${n(colNota - 10)}" stroke="#4a568c" stroke-width="2" stroke-dasharray="3 5"/>`;
			c += notas.map((l, k) => texto(fontes.corpo, l, colNota, y + hc / 2 + 6 + k * 21 - ((notas.length - 1) * 21) / 2, 16, { cor: no.destaque === 'alerta' ? '#ff9db0' : COR.lilas })).join('');
		}
		if (no.destaque === 'alerta' && onoma) c += sfx(x + cartoes[i].w + 30, y - 4, onoma, { cor: COR.rubi, tam: 26, rot: -10 });
		y += h;
	});
	c = em(painel(W - 40, y - cab.alt + 4, COR.lilas, { brilho: false }), 20, cab.alt + 6) + ligacoes(pos) + c;
	y += 14;
	if (rodape) {
		const r = narracao(W - 40, rodape);
		c += em(r.svg, 20, y + 10);
		y += r.alt + 18;
	}
	return svg(W, y + 22, cab.svg + c);
}

function arvoreV(num, titulo, nos, rodape, onoma) {
	const cab = cabecalho(num, titulo, LV);
	const recuo = 22;
	const x0 = 26;
	let y = cab.alt + 26;
	const pos = [];
	let c = '';
	nos.forEach((no) => {
		const x = x0 + no.nivel * recuo;
		const cart = cartaoNo(no, 15, LV - x - 26 - 64);
		const notas = no.nota ? quebrar(fontes.corpo, no.nota, 14, LV - x - 66) : [];
		pos.push({ x, y: y + cart.h / 2, fundo: y + cart.h, nivel: no.nivel });
		c += em(cart.svg, x, y);
		if (no.destaque === 'alerta' && onoma) c += sfx(Math.min(LV - 40, x + cart.w + 6), y - 2, onoma, { cor: COR.rubi, tam: 22, rot: -10 });
		y += cart.h + 8;
		c += notas.map((l, k) => texto(fontes.corpo, l, x + 40, y + 12 + k * 19, 14, { cor: no.destaque === 'alerta' ? '#ff9db0' : COR.lilas })).join('');
		y += notas.length * 19 + (notas.length ? 18 : 10);
	});
	c = em(painel(LV - 24, y - cab.alt + 4, COR.lilas, { brilho: false }), 12, cab.alt + 6) + ligacoes(pos) + c;
	y += 14;
	if (rodape) {
		const r = narracao(PV, rodape);
		c += em(r.svg, 20, y + 8);
		y += r.alt + 16;
	}
	return svg(LV, y + 22, cab.svg + c);
}

// ============================================================ dissecar um texto
// partes: [{ trecho, rotulo, texto, cor }] — partes sem rótulo são só separadores.
export function dissecar({ numero: num, titulo, partes, rodape, fonteTam = 30 }) {
	return { horizontal: dissecarH(num, titulo, partes, rodape, fonteTam), vertical: dissecarV(num, titulo, partes, rodape) };
}

function dissecarH(num, titulo, partes, rodape, fonteTam) {
	const W = LH;
	const cab = cabecalho(num, titulo, W);
	const completo = partes.map((p) => p.trecho).join('');
	const tam = Math.min(fonteTam, ((W - 110) / largura(fontes.monoNegrito, completo, 1)) * 0.98);
	const larguraTexto = largura(fontes.monoNegrito, completo, tam);
	const y0 = cab.alt + 12;
	const hCod = tam + 86;
	let c = em(painel(W - 40, hCod, COR.sys, { brilho: false }), 20, y0);
	let x = (W - larguraTexto) / 2;
	const yt = y0 + 30 + tam;
	const marcas = [];
	partes.forEach((p) => {
		const w = largura(fontes.monoNegrito, p.trecho, tam);
		const cor = p.rotulo ? p.cor || COR.sys : '#8a93c4';
		c += texto(fontes.monoNegrito, p.trecho, x, yt, tam, { cor });
		if (p.rotulo) {
			const yb = yt + 14;
			c += `<path d="M${n(x + 2)} ${yb - 6}V${yb}H${n(x + w - 2)}V${yb - 6}" fill="none" stroke="${cor}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
			marcas.push({ cx: x + w / 2, yb, p, cor });
		}
		x += w;
	});
	const k = marcas.length;
	const G = 16;
	const bw = (W - 40 - (k - 1) * G) / k;
	const legs = marcas.map((m, i) => legenda(bw, { titulo: `${i + 1}. ${m.p.rotulo}`, texto: m.p.texto, cor: m.cor, tamTitulo: 18 }));
	const hb = Math.max(...legs.map((l) => l.alt));
	const yBox = y0 + hCod + 56;
	marcas.forEach((m, i) => {
		const bx = 20 + i * (bw + G);
		const alvo = bx + bw / 2;
		const yMeio = y0 + hCod + 24 + (i % 2) * 10;
		c += `<path d="M${n(m.cx)} ${m.yb}V${n(yMeio)}H${n(alvo)}V${yBox - 4}" fill="none" stroke="${COR.tinta}" stroke-width="7" stroke-linejoin="round"/>
		<path d="M${n(m.cx)} ${m.yb}V${n(yMeio)}H${n(alvo)}V${yBox - 4}" fill="none" stroke="${m.cor}" stroke-width="3" stroke-linejoin="round"/>
		<circle cx="${n(m.cx)}" cy="${m.yb}" r="4.5" fill="${m.cor}" stroke="${COR.tinta}" stroke-width="2"/>`;
		const leg = legenda(bw, { titulo: `${i + 1}. ${m.p.rotulo}`, texto: m.p.texto, cor: m.cor, tamTitulo: 18 });
		c += em(leg.svg.replace(/height="([\d.]+)"/g, (s, v) => (Math.abs(+v - leg.alt) < 0.5 ? `height="${n(hb)}"` : s)), bx, yBox);
	});
	let y = yBox + hb + 20;
	if (rodape) {
		const r = narracao(W - 40, rodape);
		c += em(r.svg, 20, y + 4);
		y += r.alt + 12;
	}
	return svg(W, y + 22, cab.svg + c);
}

function dissecarV(num, titulo, partes, rodape) {
	const cab = cabecalho(num, titulo, LV);
	let y = cab.alt + 14;
	let c = '';
	// O texto completo, quebrado entre as partes quando não cabe numa linha.
	const tam = 17;
	const linhasTxt = [[]];
	let wl = 0;
	for (const p of partes) {
		const w = largura(fontes.monoNegrito, p.trecho, tam);
		if (!p.trecho.trim() && wl + w > PV - 60) {
			linhasTxt.push([]);
			wl = 0;
			continue;
		}
		if (wl + w > PV - 30 && linhasTxt[linhasTxt.length - 1].length) {
			linhasTxt.push([]);
			wl = 0;
		}
		linhasTxt[linhasTxt.length - 1].push(p);
		wl += w;
	}
	const hCod = 30 + linhasTxt.length * 26;
	c += em(painel(PV, hCod, COR.sys, { brilho: false }), 20, y);
	linhasTxt.forEach((l, i) => {
		let x = 36;
		for (const p of l) {
			const t = caber(fontes.monoNegrito, p.trecho, tam, PV - 32, 10);
			c += texto(fontes.monoNegrito, p.trecho, x, y + 32 + i * 26, t, { cor: p.rotulo ? p.cor || COR.sys : '#8a93c4' });
			x += largura(fontes.monoNegrito, p.trecho, t);
		}
	});
	y += hCod + 22;
	let i = 0;
	for (const p of partes) {
		if (!p.rotulo) continue;
		i++;
		const cor = p.cor || COR.sys;
		const t = caber(fontes.monoNegrito, p.trecho, 17, PV - 40, 11);
		const leg = legenda(PV, { titulo: `${i}. ${p.rotulo}`, texto: p.texto, cor, tamTitulo: 17 });
		c += em(`<rect x="3" y="4" width="${n(largura(fontes.monoNegrito, p.trecho, t) + 24)}" height="32" fill="${COR.tinta}"/>
			<rect width="${n(largura(fontes.monoNegrito, p.trecho, t) + 24)}" height="32" fill="${COR.noite}" stroke="${cor}" stroke-width="2.4"/>
			${texto(fontes.monoNegrito, p.trecho, 12, 22, t, { cor })}`, 20, y);
		c += em(leg.svg, 20, y + 40);
		y += 40 + leg.alt + 20;
	}
	if (rodape) {
		const r = narracao(PV, rodape);
		c += em(r.svg, 20, y + 4);
		y += r.alt + 12;
	}
	return svg(LV, y + 22, cab.svg + c);
}

export { painel as quadroDeFundo, legenda, caber, halo, P };
