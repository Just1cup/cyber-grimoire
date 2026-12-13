// Figuras da Parte II (Computação).
import { semente, n } from '../../arte.mjs';
import { COR, P, iso, caixa, seta, rotulo, quadro, linhasDeAcao, QH, fontes, texto, svg, em, cabecalho, narracao, ponte } from '../base.mjs';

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
export function figuraComputador() {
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

	const caminho = (w) =>
		narracao(w, {
			titulo: 'O caminho de um programa',
			tam: 18,
			itens: [
				{ numero: 1, cor: COR.menta, texto: 'O programa fica guardado no armazenamento.' },
				{ numero: 2, cor: COR.ouro, texto: 'Ao ser aberto, ele é copiado para a memória.' },
				{ numero: 3, cor: COR.sys, texto: 'O processador executa as instruções, uma a uma.' },
			],
			alerta: 'Desligou? A memória se apaga.',
			alertaSub: 'Por isso a perícia coleta a RAM antes de desligar.',
		});

	// Montagem horizontal: memória no centro, ligada a todas as outras peças.
	const H = quadros();
	const cabH = cabecalho(1, 'As peças de um computador', 1010);
	const passoH = caminho(310);
	const horizontal = svg(
		1010,
		840,
		`${cabH.svg}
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
${seta([748, 500], [710, 430], [626, 392], COR.ouro, { largura: 12, duasPontas: true })}`,
	);

	// Montagem vertical (celular): um quadro por tira, lido de cima para baixo, como um webtoon.
	const V = quadros();
	const cabV = cabecalho(1, 'As peças de um computador', 336);
	const passoV = caminho(296);
	let y = cabV.alt + 22;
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
	const p = ponte(296, 'E a memória também troca dados com:');
	pecas.push(em(p.svg, 20, y));
	y += p.alt + 26;
	coloca(V.es);
	y += 34;
	coloca(V.rede);
	y += 40;
	pecas.push(em(passoV.svg, 20, y));
	const vertical = svg(
		336,
		y + passoV.alt + 30,
		`${cabV.svg}
${pecas.join('\n')}
${seta([120, yArm + QH - 6], [112, yArm + QH + 36], [140, yMem + 12], COR.ouro, { largura: 14 })}
${rotulo(226, yArm + QH + 38, 'carrega', COR.ouro)}
${seta([140, yMem + QH - 6], [124, yMem + QH + 36], [140, yCpu + 12], COR.sys, { largura: 14, duasPontas: true })}
${rotulo(226, yMem + QH + 38, 'executa', COR.sys)}`,
	);
	return { horizontal, vertical };
}
