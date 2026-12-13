// Figuras da Parte de Redes.
import { COR, n, fontes, texto, quebrar, largura, svg, em, cabecalho, narracao, carimbo, larguraCarimbo, seta } from '../base.mjs';
import { sequencia, dissecar, painel, caber, LH, LV } from '../moldes.mjs';
import { obj } from '../objetos.mjs';

const PV = LV - 40;

// ------------------------------------------------------------ jornada de uma requisição
export const url = () =>
	dissecar({
		numero: 1,
		titulo: 'As partes de uma URL',
		partes: [
			{ trecho: 'https', rotulo: 'esquema', texto: 'O protocolo: https é HTTP sobre TLS, porta 443 por padrão.', cor: COR.menta },
			{ trecho: '://' },
			{ trecho: 'www.fornecedor.example', rotulo: 'host', texto: 'O nome do servidor, que precisa virar um IP.', cor: COR.ouro },
			{ trecho: '/faturas', rotulo: 'caminho', texto: 'Qual recurso dentro do site.', cor: COR.sys },
			{ trecho: '?mes=11', rotulo: 'consulta (query)', texto: 'Parâmetros extras.', cor: COR.rubi },
		],
	});

export const dnsRecursivo = () =>
	sequencia({
		numero: 2,
		titulo: 'A busca recursiva do DNS',
		atores: [
			{ nome: 'Notebook da Marina', icone: 'notebook', cor: COR.sys },
			{ nome: 'Resolvedor', sub: 'do provedor', icone: 'roteador', cor: COR.lilas },
			{ nome: 'Raiz', sub: 'servidor raiz', icone: 'servidor', cor: COR.ouro },
			{ nome: 'TLD .example', icone: 'servidor', cor: COR.ouro },
			{ nome: 'Autoritativo', sub: 'fornecedor.example', icone: 'servidor', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'A de www.fornecedor.example?', passo: 1, cor: COR.sys },
			{ de: 1, para: 2, texto: 'quem cuida de .example?', passo: 2, cor: COR.ouro },
			{ de: 2, para: 1, texto: 'pergunte ao servidor X', cor: COR.ouro },
			{ de: 1, para: 3, texto: 'quem cuida de fornecedor.example?', passo: 3, cor: COR.ouro },
			{ de: 3, para: 1, texto: 'pergunte ao servidor Y', cor: COR.ouro },
			{ de: 1, para: 4, texto: 'A de www.fornecedor.example?', passo: 4, cor: COR.menta },
			{ de: 4, para: 1, texto: '203.0.113.10 (TTL 300)', cor: COR.menta, nota: { texto: 'RESPOSTA FINAL', ator: 4 } },
			{ de: 1, para: 0, texto: '203.0.113.10', passo: 5, cor: COR.sys, nota: { texto: 'GUARDA EM CACHE', ator: 1, cor: COR.ouro } },
		],
		rodape: { itens: [{ texto: 'O notebook faz uma pergunta só. Quem corre atrás das respostas é o resolvedor, que guarda o resultado em cache pelo TTL (300 segundos).', cor: COR.sys }] },
	});

export const tcpSimples = () =>
	sequencia({
		numero: 3,
		titulo: 'O aperto de mão TCP',
		atores: [
			{ nome: 'Notebook da Marina', sub: '192.168.0.15:52143', icone: 'notebook', cor: COR.sys },
			{ nome: 'Site do fornecedor', sub: '203.0.113.10:443', icone: 'servidor', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'SYN', passo: 1, cor: COR.sys },
			{ de: 1, para: 0, texto: 'SYN-ACK', passo: 2, cor: COR.menta },
			{ de: 0, para: 1, texto: 'ACK', passo: 3, cor: COR.sys, nota: { texto: 'CONEXÃO ABERTA', ator: 1, cor: COR.ouro } },
		],
	});

export const proxy = () =>
	sequencia({
		numero: 4,
		titulo: 'A jornada com um proxy no meio',
		atores: [
			{ nome: 'HNB-WS-042', sub: '10.20.10.42', icone: 'computador', cor: COR.sys },
			{ nome: 'DC01', sub: 'DNS interno', icone: 'dc', cor: COR.lilas },
			{ nome: 'PROXY01', sub: '10.20.20.5', icone: 'servidor', cor: COR.ouro },
			{ nome: 'FW01 (NAT)', sub: '198.51.100.10', icone: 'firewall', cor: COR.rubi },
			{ nome: 'Site', sub: '203.0.113.10', icone: 'globo', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'DNS: proxy01?', passo: 1, cor: COR.sys },
			{ de: 1, para: 0, texto: '10.20.20.5', cor: COR.sys },
			{ de: 0, para: 2, texto: 'TCP + CONNECT www.fornecedor.example:443', passo: 2, cor: COR.ouro },
			{ de: 2, para: 1, texto: 'DNS: www.fornecedor.example?', passo: 3, cor: COR.lilas },
			{ de: 2, para: 3, texto: 'TCP de 10.20.20.5:40877', passo: 4, cor: COR.ouro },
			{ de: 3, para: 4, texto: 'sai como 198.51.100.10:40211', cor: COR.rubi, nota: { texto: 'NAT', ator: 3, cor: COR.rubi } },
			{ tipo: 'tunel', de: 0, para: 4, texto: 'túnel TLS fim a fim (estação ↔ site)', sub: 'O proxy transporta os bytes, mas não lê o conteúdo cifrado.', passo: 5, cor: COR.menta },
		],
		rodape: { itens: [{ texto: 'A estação não resolve o nome do site: quem faz isso é o proxy. No log do proxy ficam o nome do site, o horário e o volume.', cor: COR.ouro }] },
	});

// ------------------------------------------------------------ redes do zero
export const nat = () =>
	sequencia({
		numero: 1,
		titulo: 'NAT: muitos computadores, um endereço',
		atores: [
			{ nome: 'Estação da Marina', sub: '10.20.10.42:52143', icone: 'computador', cor: COR.sys },
			{ nome: 'FW01 (NAT)', sub: '198.51.100.10', icone: 'firewall', cor: COR.ouro },
			{ nome: 'Site na internet', sub: '203.0.113.10:443', icone: 'globo', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'origem 10.20.10.42:52143', passo: 1, cor: COR.sys },
			{ de: 1, para: 2, texto: 'origem trocada: 198.51.100.10:40211', passo: 2, cor: COR.ouro, nota: { texto: 'ANOTA A TROCA', ator: 1, cor: COR.ouro } },
			{ de: 2, para: 1, texto: 'resposta para 198.51.100.10:40211', passo: 3, cor: COR.menta },
			{ de: 1, para: 0, texto: 'devolve para 10.20.10.42:52143', passo: 4, cor: COR.sys, nota: { texto: 'CONSULTA A TABELA', ator: 1, cor: COR.ouro } },
		],
		rodape: { itens: [{ texto: 'Para a internet, a empresa inteira tem um IP só. Quem estava por trás de uma conexão, naquele minuto, só os registros de NAT do firewall dizem.', cor: COR.rubi }] },
	});

// ------------------------------------------------------------ modelos e protocolos
const BLOCO = {
	dados: { rot: 'dados', curto: 'dados', sub: 'GET /index.html', cor: '#e9ecff' },
	tcp: { rot: 'Cab. TCP', curto: 'TCP', sub: 'portas', cor: COR.sys },
	ip: { rot: 'Cab. IP', curto: 'IP', sub: 'IPs', cor: COR.ouro },
	eth: { rot: 'Cab. Ethernet', curto: 'ETH', sub: 'MACs', cor: COR.menta },
	fcs: { rot: 'FCS', curto: 'FCS', cor: COR.menta },
};
const CAMADAS = [
	{ nome: 'Aplicação', analogia: 'a carta', icone: 'documento', pdu: 'DADOS', cor: COR.lilas, blocos: ['dados'], frase: 'O programa produz os dados: o pedido GET /index.html.' },
	{ nome: 'Transporte', analogia: 'o envelope', icone: 'envelope', pdu: 'SEGMENTO', cor: COR.sys, blocos: ['tcp', 'dados'], frase: 'Põe na frente o cabeçalho TCP, com as portas.' },
	{ nome: 'Rede', analogia: 'a caixa', icone: 'caixa', pdu: 'PACOTE', cor: COR.ouro, blocos: ['ip', 'tcp', 'dados'], frase: 'Põe na frente o cabeçalho IP, com os endereços IP.' },
	{ nome: 'Enlace', analogia: 'o caminhão', icone: 'caminhao', pdu: 'QUADRO', cor: COR.menta, blocos: ['eth', 'ip', 'tcp', 'dados', 'fcs'], frase: 'Põe o cabeçalho Ethernet (MACs) e o FCS no fim.' },
];

// Barra de blocos alinhada à direita em `direita`.
function barra(blocos, larguras, direita, y, h, curto) {
	let x = direita - blocos.reduce((s, b) => s + larguras[b], 0);
	let s = `<rect x="${n(x + 4)}" y="${y + 5}" width="${n(direita - x)}" height="${h}" fill="${COR.tinta}"/>`;
	for (const b of blocos) {
		const B = BLOCO[b];
		const w = larguras[b];
		s += `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${h}" fill="${B.cor}" stroke="${COR.tinta}" stroke-width="2.6"/>`;
		const rot = curto ? B.curto : B.rot;
		if (curto || !B.sub) s += texto(fontes.titulo, rot, x + w / 2, y + h / 2 + 5, caber(fontes.titulo, rot, curto ? 13 : 16, w - 8, 9), { ancora: 'middle', cor: COR.noite });
		else {
			s += texto(fontes.titulo, rot, x + w / 2, y + h / 2 - 2, caber(fontes.titulo, rot, 16, w - 10, 10), { ancora: 'middle', cor: COR.noite });
			s += texto(fontes.mono, B.sub, x + w / 2, y + h / 2 + 15, caber(fontes.mono, B.sub, 12.5, w - 10, 9), { ancora: 'middle', cor: '#1b1f3a' });
		}
		x += w;
	}
	return s;
}

export function encapsulamento() {
	const rodape = { itens: [{ texto: 'No destino, o caminho se inverte (desencapsulamento): cada camada lê e remove o seu cabeçalho e entrega o resto para a camada de cima.', cor: COR.menta }] };
	// Horizontal
	const cabH = cabecalho(1, 'Encapsulamento: dados embrulhados em camadas', LH);
	const LGH = { eth: 150, ip: 118, tcp: 130, dados: 236, fcs: 62 };
	let y = cabH.alt + 12;
	let c = '';
	CAMADAS.forEach((k, i) => {
		const h = 124;
		let q = painel(LH - 40, h, k.cor);
		q += obj(k.icone, 58, 62, 74);
		q += texto(fontes.titulo, k.nome.toUpperCase(), 108, 50, 22, { cor: COR.papel, espaco: 0.6 });
		q += texto(fontes.negrito, `como ${k.analogia}`, 108, 74, 16, { cor: k.cor === COR.lilas ? '#c9d0ff' : k.cor });
		q += carimbo(108, 84, k.pdu, k.cor === COR.lilas ? COR.lilas : k.cor, { tam: 12.5, rot: -3 });
		q += barra(k.blocos, LGH, LH - 70, 18, 56, false);
		q += texto(fontes.corpo, k.frase, LH - 70, 104, 16, { ancora: 'end', cor: '#dfe5ff' });
		c += em(q, 20, y);
		y += h;
		if (i < CAMADAS.length - 1) {
			c += seta([62, y + 2], [56, y + 18], [64, y + 34], COR.papel, { largura: 9 });
			y += 36;
		}
	});
	const r = narracao(LH - 40, rodape);
	c += em(r.svg, 20, y + 24);
	const horizontal = svg(LH, y + 24 + r.alt + 22, cabH.svg + c);

	// Vertical
	const cabV = cabecalho(1, 'Encapsulamento: dados embrulhados em camadas', LV);
	const LGV = { eth: 50, ip: 40, tcp: 46, fcs: 34, dados: 102 };
	y = cabV.alt + 14;
	c = '';
	CAMADAS.forEach((k, i) => {
		const frase = quebrar(fontes.corpo, k.frase, 14.5, PV - 28);
		const h = 140 + frase.length * 19;
		let q = painel(PV, h, k.cor);
		q += obj(k.icone, 38, 40, 54);
		q += texto(fontes.titulo, k.nome.toUpperCase(), 74, 36, 18, { cor: COR.papel, espaco: 0.4 });
		q += texto(fontes.negrito, `como ${k.analogia}`, 74, 57, 14, { cor: k.cor === COR.lilas ? '#c9d0ff' : k.cor });
		q += carimbo(PV - 14 - larguraCarimbo(k.pdu, 11), 12, k.pdu, k.cor, { tam: 11, rot: -3 });
		q += barra(k.blocos, LGV, PV - 14, 78, 40, true);
		q += frase.map((l, j) => texto(fontes.corpo, l, 14, 146 + j * 19, 14.5, { cor: '#dfe5ff' })).join('');
		c += em(q, 20, y);
		y += h;
		if (i < CAMADAS.length - 1) {
			c += seta([64, y + 2], [58, y + 16], [66, y + 30], COR.papel, { largura: 9 });
			y += 32;
		}
	});
	const rv = narracao(PV, rodape);
	c += em(rv.svg, 20, y + 22);
	const vertical = svg(LV, y + 22 + rv.alt + 22, cabV.svg + c);
	return { horizontal, vertical };
}

const OSI = ['Aplicação', 'Apresentação', 'Sessão', 'Transporte', 'Rede', 'Enlace', 'Física'];
const TCPIP = [
	{ nome: 'Aplicação', de: 0, ate: 2, protos: ['HTTP', 'DNS', 'SMB', 'TLS'], cor: COR.lilas },
	{ nome: 'Transporte', de: 3, ate: 3, protos: ['TCP', 'UDP'], cor: COR.sys },
	{ nome: 'Internet', de: 4, ate: 4, protos: ['IP', 'ICMP'], cor: COR.ouro },
	{ nome: 'Acesso à rede', sub: '(enlace)', de: 5, ate: 6, protos: ['Ethernet', 'Wi-Fi'], cor: COR.menta },
];
const grupoDe = (i) => TCPIP.find((g) => i >= g.de && i <= g.ate);

function chip(x, y, str, cor, tam = 15) {
	const w = largura(fontes.monoNegrito, str, tam) + 18;
	return {
		w,
		svg: `<rect x="${n(x + 3)}" y="${y + 4}" width="${n(w)}" height="${tam + 15}" rx="4" fill="${COR.tinta}"/>
		<rect x="${n(x)}" y="${y}" width="${n(w)}" height="${tam + 15}" rx="4" fill="${COR.noite}" stroke="${cor}" stroke-width="2.2"/>
		${texto(fontes.monoNegrito, str, x + 9, y + tam + 4, tam, { cor })}`,
	};
}

export function osi() {
	const modelo = (W, { x1, w1, x2, w2, rh, gap, tamOsi, tamTcp, protosDentro }) => {
		let s = '';
		const yRow = (i) => 44 + i * (rh + gap);
		s += texto(fontes.titulo, 'OSI', x1 + w1 / 2, 30, 18, { ancora: 'middle', cor: COR.ouro, espaco: 2 });
		s += texto(fontes.titulo, 'TCP/IP', x2 + w2 / 2, 30, 18, { ancora: 'middle', cor: COR.ouro, espaco: 2 });
		OSI.forEach((nome, i) => {
			const g = grupoDe(i);
			const y = yRow(i);
			const rot = `${7 - i} ${nome}`;
			s += `<rect x="${x1 + 3}" y="${y + 4}" width="${w1}" height="${rh}" fill="${COR.tinta}"/>
			<rect x="${x1}" y="${y}" width="${w1}" height="${rh}" fill="#1c2343" stroke="${g.cor}" stroke-width="2.4"/>
			<rect x="${x1}" y="${y}" width="7" height="${rh}" fill="${g.cor}"/>`;
			s += texto(fontes.titulo, rot, x1 + 18, y + rh / 2 + tamOsi * 0.36, caber(fontes.titulo, rot, tamOsi, w1 - 26, 10), { cor: COR.papel });
		});
		TCPIP.forEach((g) => {
			const y0 = yRow(g.de),
				y1 = yRow(g.ate) + rh;
			const h = y1 - y0;
			s += `<rect x="${x2 + 4}" y="${y0 + 5}" width="${w2}" height="${h}" fill="${COR.tinta}"/>
			<rect x="${x2}" y="${y0}" width="${w2}" height="${h}" fill="${g.cor}" stroke="${COR.tinta}" stroke-width="2.8"/>
			<rect x="${x2 + 6}" y="${y0 + 5}" width="${w2 - 12}" height="4" fill="#fff" opacity=".35"/>`;
			const linhasNome = [g.nome, g.sub].filter(Boolean);
			const extra = protosDentro ? 1 : 0;
			const total = (linhasNome.length + extra) * (tamTcp + 4);
			let yt = y0 + h / 2 - total / 2 + tamTcp;
			for (const l of linhasNome) {
				s += texto(l === g.sub ? fontes.negrito : fontes.titulo, l, x2 + w2 / 2, yt, caber(fontes.titulo, l, l === g.sub ? tamTcp - 3 : tamTcp, w2 - 12, 10), { ancora: 'middle', cor: COR.noite });
				yt += tamTcp + 4;
			}
			if (protosDentro) {
				const p = g.protos.join(', ');
				s += texto(fontes.monoNegrito, p, x2 + w2 / 2, yt - 2, caber(fontes.monoNegrito, p, 11.5, w2 - 10, 8), { ancora: 'middle', cor: '#1b1f3a' });
			}
			const ym = (y0 + y1) / 2;
			s += seta([x1 + w1 + 6, ym], [(x1 + w1 + x2) / 2, ym - 5], [x2 - 6, ym], g.cor, { largura: protosDentro ? 7 : 11 });
			if (!protosDentro) {
				let cx = x2 + w2 + 26;
				let cy = ym - 15;
				const larg = W - 20 - cx;
				const chips = g.protos.map((p) => chip(0, 0, p, g.cor));
				const total2 = chips.reduce((a, ch) => a + ch.w + 8, -8);
				if (total2 > larg) cy -= 17;
				for (const p of g.protos) {
					const ch = chip(cx, cy, p, g.cor);
					if (cx + ch.w > W - 20) {
						cx = x2 + w2 + 26;
						cy += 36;
					}
					s += chip(cx, cy, p, g.cor).svg;
					cx += ch.w + 8;
				}
			}
		});
		return { svg: s, h: yRow(6) + rh + 26 };
	};
	const rodape = { itens: [{ texto: 'O OSI tem sete camadas e serve de vocabulário ("um ataque na camada 7"). O TCP/IP, com quatro, é o que a internet usa de fato.', cor: COR.ouro }] };
	const cabH = cabecalho(2, 'Modelo OSI e modelo TCP/IP', LH);
	const mh = modelo(LH - 40, { x1: 40, w1: 250, x2: 420, w2: 250, rh: 50, gap: 8, tamOsi: 19, tamTcp: 22 });
	const rH = narracao(LH - 40, rodape);
	const yH = cabH.alt + 12;
	const horizontal = svg(LH, yH + mh.h + 24 + rH.alt + 22, cabH.svg + em(painel(LH - 40, mh.h, COR.lilas, { brilho: false }) + mh.svg, 20, yH) + em(rH.svg, 20, yH + mh.h + 24));

	const cabV = cabecalho(2, 'Modelo OSI e modelo TCP/IP', LV);
	const mv = modelo(PV, { x1: 12, w1: 126, x2: 160, w2: 124, rh: 46, gap: 6, tamOsi: 14.5, tamTcp: 15.5, protosDentro: true });
	const rV = narracao(PV, rodape);
	const yV = cabV.alt + 12;
	const vertical = svg(LV, yV + mv.h + 22 + rV.alt + 22, cabV.svg + em(painel(PV, mv.h, COR.lilas, { brilho: false }) + mv.svg, 20, yV) + em(rV.svg, 20, yV + mv.h + 22));
	return { horizontal, vertical };
}

export const tcpCompleto = () =>
	sequencia({
		numero: 3,
		titulo: 'Uma conexão TCP do começo ao fim',
		atores: [
			{ nome: 'Estação', sub: '10.20.10.42:52143', icone: 'computador', cor: COR.sys },
			{ nome: 'Servidor', sub: '203.0.113.10:443', icone: 'servidor', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'SYN', sub: 'quero conversar; meu número inicial é x', passo: 1, cor: COR.sys },
			{ de: 1, para: 0, texto: 'SYN-ACK', sub: 'aceito; o meu é y; recebi até x', passo: 2, cor: COR.menta },
			{ de: 0, para: 1, texto: 'ACK', sub: 'recebi o seu y; vamos lá', passo: 3, cor: COR.sys },
			{ tipo: 'tunel', de: 0, para: 1, texto: 'dados nos dois sentidos', cor: COR.ouro },
			{ de: 0, para: 1, texto: 'FIN', sub: 'terminei', passo: 4, cor: COR.rubi },
			{ de: 1, para: 0, texto: 'ACK, FIN', cor: COR.rubi },
			{ de: 0, para: 1, texto: 'ACK', cor: COR.rubi, nota: { texto: 'CONEXÃO ENCERRADA', ator: 1, cor: COR.rubi } },
		],
	});

export const nomeDns = () =>
	dissecar({
		numero: 4,
		titulo: 'As partes de um nome DNS',
		fonteTam: 42,
		partes: [
			{ trecho: 'www', rotulo: 'host', texto: 'O nome de um host dentro do domínio.', cor: COR.sys },
			{ trecho: '.' },
			{ trecho: 'hanabipay', rotulo: 'domínio', texto: 'Junto com o TLD, forma o domínio hanabipay.example.', cor: COR.ouro },
			{ trecho: '.' },
			{ trecho: 'example', rotulo: 'domínio de topo (TLD)', texto: 'Como .example, .com e .br.', cor: COR.menta },
			{ trecho: '.', rotulo: 'raiz', texto: 'O ponto final, quase sempre omitido.', cor: COR.rubi },
		],
		rodape: { itens: [{ texto: 'A leitura é da direita para a esquerda: da raiz para o TLD, do TLD para o domínio, do domínio para o host. É a mesma ordem da busca recursiva.', cor: COR.sys }] },
	});

// ------------------------------------------------------------ pacotes e tráfego
const PACOTE = [
	{ titulo: 'Quadro Ethernet', tam: '14 bytes de cabeçalho', cor: COR.menta, fundo: '#0b2a2c', campos: [['MAC destino', 'bc:24:11:00:20:40'], ['MAC origem', 'bc:24:11:00:20:60'], ['EtherType', '0x0800 (IPv4)']] },
	{ titulo: 'Pacote IPv4', tam: '20 bytes de cabeçalho', cor: COR.ouro, fundo: '#2a2238', campos: [['Versão', '4'], ['Tamanho total', '140'], ['TTL', '64'], ['Protocolo', '6 (TCP)'], ['Origem', '10.20.20.60'], ['Destino', '10.20.20.40']] },
	{ titulo: 'Segmento TCP', tam: '20 bytes de cabeçalho', cor: COR.sys, fundo: '#0f2442', campos: [['Porta origem', '45210'], ['Porta destino', '8080'], ['Seq', '1001'], ['Ack', '5001'], ['Flags', '[PSH, ACK]'], ['Janela', '502']] },
	{ titulo: 'Carga útil: HTTP', tam: '100 bytes', cor: COR.lilas, fundo: '#1a1640', linhas: ['GET /cotacao?moeda=USD HTTP/1.1', 'Host: 10.20.20.40:8080', 'User-Agent: hanabi-api/2.4', 'Accept: */*'] },
];

function caixaPacote(w, i, o) {
	const k = PACOTE[i];
	const T = k.titulo.toUpperCase();
	const tT = caber(fontes.titulo, T, o.tamTitulo, w - 24, 11);
	const umaLinha = largura(fontes.titulo, T, tT) + largura(fontes.negrito, k.tam, o.tamTam) + 40 < w;
	const hb = umaLinha ? o.tamTitulo + 18 : o.tamTitulo + o.tamTam + 24;
	let s = '';
	let y = hb + o.pad;
	// campos em "fichas" que quebram linha
	if (k.campos) {
		let x = o.pad;
		const hc = o.tamValor + o.tamRot + 22;
		for (const [rot, val] of k.campos) {
			const tv = caber(fontes.monoNegrito, val, o.tamValor, w - 2 * o.pad - 20, 9);
			const wc = Math.max(largura(fontes.corpo, rot, o.tamRot), largura(fontes.monoNegrito, val, tv)) + 20;
			if (x + wc > w - o.pad) {
				x = o.pad;
				y += hc + 8;
			}
			s += `<rect x="${n(x)}" y="${n(y)}" width="${n(wc)}" height="${hc}" rx="4" fill="${COR.noite}" stroke="${k.cor}" stroke-opacity=".55" stroke-width="1.6"/>
			${texto(fontes.corpo, rot, x + 10, y + o.tamRot + 6, o.tamRot, { cor: '#aab4dc' })}
			${texto(fontes.monoNegrito, val, x + 10, y + o.tamRot + o.tamValor + 11, tv, { cor: k.cor })}`;
			x += wc + 8;
		}
		y += hc + o.pad;
	}
	if (k.linhas) {
		const tl = Math.min(...k.linhas.map((l) => caber(fontes.monoNegrito, l, o.tamMono, w - 2 * o.pad - 24, 8)));
		const hl = k.linhas.length * (tl + 7) + 16;
		s += `<rect x="${o.pad}" y="${n(y)}" width="${n(w - 2 * o.pad)}" height="${n(hl)}" fill="#07091a" stroke="${k.cor}" stroke-opacity=".55" stroke-width="1.6"/>`;
		s += k.linhas.map((l, j) => texto(fontes.monoNegrito, l, o.pad + 12, y + 10 + tl + j * (tl + 7), tl, { cor: j === 0 ? COR.papel : '#c3cde8' })).join('');
		y += hl + o.pad;
	}
	if (i + 1 < PACOTE.length) {
		const dentro = caixaPacote(w - 2 * o.pad, i + 1, o);
		s += em(dentro.svg, o.pad, y);
		y += dentro.h + o.pad;
	}
	const h = y;
	const barra = umaLinha
		? `${texto(fontes.titulo, T, 14, hb / 2 + tT * 0.36, tT, { cor: COR.noite, espaco: 0.4 })}${texto(fontes.negrito, k.tam, w - 14, hb / 2 + o.tamTam * 0.36, o.tamTam, { ancora: 'end', cor: COR.noite })}`
		: `${texto(fontes.titulo, T, 12, o.tamTitulo + 6, tT, { cor: COR.noite, espaco: 0.3 })}${texto(fontes.negrito, k.tam, 12, o.tamTitulo + o.tamTam + 13, o.tamTam, { cor: COR.noite })}`;
	return {
		h,
		svg: `<rect x="4" y="5" width="${n(w)}" height="${n(h)}" fill="${COR.tinta}"/>
		<rect width="${n(w)}" height="${n(h)}" fill="${k.fundo}" stroke="${COR.tinta}" stroke-width="3"/>
		<rect width="${n(w)}" height="${hb}" fill="${k.cor}" stroke="${COR.tinta}" stroke-width="3"/>
		${barra}${s}`,
	};
}

export function pacote() {
	const rodape = { itens: [{ texto: 'Cada camada só lê o próprio cabeçalho: o Ethernet leva o quadro até a próxima placa, o IP leva o pacote até 10.20.20.40, o TCP entrega na porta 8080 e o HTTP diz o que se quer.', cor: COR.sys }] };
	const cabH = cabecalho(1, 'Um pacote dissecado, camada por camada', LH);
	const ph = caixaPacote(LH - 40, 0, { pad: 16, tamTitulo: 19, tamTam: 15, tamValor: 17, tamRot: 13.5, tamMono: 17 });
	const rH = narracao(LH - 40, rodape);
	let y = cabH.alt + 12;
	const horizontal = svg(LH, y + ph.h + 26 + rH.alt + 22, cabH.svg + em(ph.svg, 20, y) + em(rH.svg, 20, y + ph.h + 26));
	const cabV = cabecalho(1, 'Um pacote dissecado, camada por camada', LV);
	const pv = caixaPacote(PV, 0, { pad: 7, tamTitulo: 15, tamTam: 12.5, tamValor: 14, tamRot: 11.5, tamMono: 13 });
	const rV = narracao(PV, rodape);
	y = cabV.alt + 12;
	const vertical = svg(LV, y + pv.h + 24 + rV.alt + 22, cabV.svg + em(pv.svg, 20, y) + em(rV.svg, 20, y + pv.h + 24));
	return { horizontal, vertical };
}
