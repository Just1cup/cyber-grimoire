// Figuras das partes de Logs, Detecção, Investigação e Automação.
import { COR, n, fontes, texto, quebrar, svg, em, cabecalho, narracao, seta, trilha, ponte } from '../base.mjs';
import { sequencia, fluxo, arvore, painel, caber, legenda, LH, LV } from '../moldes.mjs';
import { obj } from '../objetos.mjs';

const PV = LV - 40;

// ------------------------------------------------------------ logs: o caminho de um log
export const caminhoDoLog = () =>
	fluxo({
		numero: 1,
		titulo: 'O caminho de um log',
		colunas: 3,
		alturaDesenho: 130,
		etapas: [
			{ titulo: 'Fontes', sub: 'quem gera os registros', texto: 'Windows, Linux, firewall, nuvem, EDR.', icone: 'servidor', cor: COR.lilas },
			{ titulo: 'Coleta', sub: 'quem leva os registros', texto: 'Agentes, syslog, APIs.', icone: 'caminhao', cor: COR.sys },
			{ titulo: 'Processamento', sub: 'arrumar antes de guardar', texto: 'Parsing → normalização → enriquecimento.', icone: 'engrenagem', cor: COR.ouro },
			{ titulo: 'Armazenamento', sub: 'SIEM (índices)', texto: 'Guardado pelo período da retenção.', icone: 'banco', cor: COR.menta },
			{ titulo: 'Uso', sub: 'onde a defesa trabalha', texto: 'Busca, correlação, regras → alertas, painéis, caçadas.', icone: 'painel', cor: COR.rubi },
		],
	});

// ------------------------------------------------------------ detecção: panorama das ferramentas
const FONTES = [
	{ nome: 'Endpoints', ex: 'EDR/Sysmon', icone: 'computador', cor: COR.sys },
	{ nome: 'Rede', ex: 'Zeek/Suricata', icone: 'roteador', cor: COR.sys },
	{ nome: 'Identidade', ex: 'AD/Entra', icone: 'dc', cor: COR.ouro },
	{ nome: 'Nuvem e SaaS', ex: 'logs das plataformas', icone: 'nuvem', cor: COR.lilas },
];
const ETAPAS = [
	{ nome: 'Alertas', icone: 'sirene', cor: COR.rubi },
	{ nome: 'Analista', icone: 'pessoa', opcoes: { fone: true }, cor: COR.ouro },
	{ nome: 'SOAR', sub: 'resposta automatizada', icone: 'robo', cor: COR.menta },
];

export function panorama() {
	const rodape = { itens: [{ texto: 'Visibilidade vem antes de detecção: se o log não chega ao SIEM, nenhuma regra resolve.', cor: COR.sys }] };
	// Horizontal
	const cabH = cabecalho(1, 'Como as ferramentas se encaixam', LH);
	const y0 = cabH.alt + 14;
	let c = '';
	const hc = 78,
		gc = 12;
	FONTES.forEach((f, i) => {
		const y = y0 + i * (hc + gc);
		let q = painel(232, hc, f.cor, { brilho: false });
		q += obj(f.icone, 40, hc / 2, 52);
		q += texto(fontes.titulo, f.nome, 76, 34, caber(fontes.titulo, f.nome, 18, 146), { cor: COR.papel });
		q += texto(fontes.mono, f.ex, 76, 56, caber(fontes.mono, f.ex, 13, 146, 10), { cor: '#aab4dc' });
		c += em(q, 20, y);
	});
	const hFontes = 4 * hc + 3 * gc;
	const meio = y0 + hFontes / 2;
	// funil: cada fonte desemboca no SIEM
	const xs = 330;
	FONTES.forEach((f, i) => {
		const y = y0 + i * (hc + gc) + hc / 2;
		c += `<path d="M256 ${n(y)}C290 ${n(y)} 286 ${n(meio)} ${xs - 14} ${n(meio)}" fill="none" stroke="${COR.tinta}" stroke-width="10" stroke-linecap="round"/>
		<path d="M256 ${n(y)}C290 ${n(y)} 286 ${n(meio)} ${xs - 14} ${n(meio)}" fill="none" stroke="${f.cor}" stroke-width="5" stroke-linecap="round"/>`;
	});
	c += seta([xs - 26, meio], [xs - 18, meio - 2], [xs - 4, meio], COR.sys, { largura: 10 });
	const hs = 230;
	let siem = painel(170, hs, COR.sys);
	siem += obj('banco', 85, 86, 110);
	siem += texto(fontes.titulo, 'SIEM / XDR', 85, 178, 21, { ancora: 'middle', cor: COR.papel, espaco: 0.8 });
	siem += texto(fontes.corpo, 'junta e correlaciona', 85, 202, 14.5, { ancora: 'middle', cor: '#aab4dc' });
	c += em(siem, xs, meio - hs / 2);
	let x = xs + 170 + 36;
	const we = 124,
		he = 186;
	ETAPAS.forEach((e, i) => {
		let q = painel(we, he, e.cor);
		q += obj(e.icone, we / 2, 76, 96, e.opcoes);
		q += texto(fontes.titulo, e.nome, we / 2, 150, 19, { ancora: 'middle', cor: COR.papel });
		if (e.sub) q += quebrar(fontes.corpo, e.sub, 13.5, we - 16).map((l, k) => texto(fontes.corpo, l, we / 2, 170 + k * 16, 13.5, { ancora: 'middle', cor: '#aab4dc' })).join('');
		c += em(q, x, meio - he / 2);
		const xa = i === 0 ? xs + 170 : x - 36;
		c += seta([xa + 6, meio], [xa + 22, meio - 6], [x - 6, meio], e.cor, { largura: 11 });
		x += we + 36;
	});
	// UEBA e threat intel enriquecem o SIEM, por baixo
	const yU = y0 + hFontes + 34;
	let u = painel(460, 76, COR.ouro, { brilho: false });
	u += obj('lupa', 42, 38, 50) + obj('globo', 92, 38, 50);
	u += texto(fontes.titulo, 'UEBA e threat intel', 130, 34, 19, { cor: COR.papel });
	u += texto(fontes.corpo, 'enriquecem os dados com contexto', 130, 56, 15, { cor: '#aab4dc' });
	c += em(u, xs - 60, yU);
	c += seta([xs + 85, yU - 4], [xs + 79, (yU + meio + hs / 2) / 2], [xs + 85, meio + hs / 2 + 6], COR.ouro, { largura: 11 });
	let y = yU + 76 + 26;
	const rH = narracao(LH - 40, rodape);
	c += em(rH.svg, 20, y);
	const horizontal = svg(LH, y + rH.alt + 22, cabH.svg + c);

	// Vertical
	const cabV = cabecalho(1, 'Como as ferramentas se encaixam', LV);
	y = cabV.alt + 14;
	c = '';
	const wq = (PV - 12) / 2,
		hq = 112;
	FONTES.forEach((f, i) => {
		const xq = 20 + (i % 2) * (wq + 12);
		const yq = y + Math.floor(i / 2) * (hq + 12);
		let q = painel(wq, hq, f.cor, { brilho: false });
		q += obj(f.icone, wq / 2, 40, 50);
		q += texto(fontes.titulo, f.nome, wq / 2, 84, caber(fontes.titulo, f.nome, 15, wq - 14), { ancora: 'middle', cor: COR.papel });
		q += texto(fontes.mono, f.ex, wq / 2, 102, caber(fontes.mono, f.ex, 11.5, wq - 12, 9), { ancora: 'middle', cor: '#aab4dc' });
		c += em(q, xq, yq);
	});
	y += 2 * hq + 12;
	c += trilha([[20 + wq / 2, y + 2], [20 + wq / 2, y + 22], [LV / 2, y + 22], [LV / 2, y + 48]], COR.sys, { largura: 6 });
	c += trilha([[20 + wq * 1.5 + 12, y + 2], [20 + wq * 1.5 + 12, y + 22], [LV / 2, y + 22], [LV / 2, y + 48]], COR.sys, { largura: 6 });
	y += 54;
	let sv = painel(PV, 110, COR.sys);
	sv += obj('banco', 56, 55, 80);
	sv += texto(fontes.titulo, 'SIEM / XDR', 108, 52, 20, { cor: COR.papel, espaco: 0.6 });
	sv += texto(fontes.corpo, 'junta e correlaciona', 108, 76, 14.5, { cor: '#aab4dc' });
	c += em(sv, 20, y);
	y += 110 + 14;
	const p = ponte(PV, 'UEBA e threat intel enriquecem os dados do SIEM com contexto.');
	c += em(p.svg, 20, y);
	y += p.alt + 10;
	ETAPAS.forEach((e) => {
		c += seta([LV / 2, y + 2], [LV / 2 - 6, y + 20], [LV / 2, y + 40], e.cor, { largura: 11 });
		y += 44;
		let q = painel(PV, 92, e.cor);
		q += obj(e.icone, 50, 46, 70, e.opcoes);
		q += texto(fontes.titulo, e.nome, 100, e.sub ? 42 : 54, 20, { cor: COR.papel });
		if (e.sub) q += texto(fontes.corpo, e.sub, 100, 66, 14.5, { cor: '#aab4dc' });
		c += em(q, 20, y);
		y += 92;
	});
	const rV = narracao(PV, rodape);
	c += em(rV.svg, 20, y + 24);
	const vertical = svg(LV, y + 24 + rV.alt + 22, cabV.svg + c);
	return { horizontal, vertical };
}

// ------------------------------------------------------------ engenharia de detecção: o repositório
export const repositorio = () =>
	arvore({
		numero: 1,
		titulo: 'Um repositório de detecções',
		nos: [
			{ nome: 'deteccoes/', nivel: 0, icone: 'pasta' },
			{ nome: 'regras/', nivel: 1, icone: 'pasta' },
			{ nome: 'm365/', nivel: 2, icone: 'pasta' },
			{ nome: 'encaminhamento-externo.yml', nivel: 3, icone: 'documento', nota: 'a regra (Sigma ou formato nativo)' },
			{ nome: 'testes/', nivel: 1, icone: 'pasta' },
			{ nome: 'm365/', nivel: 2, icone: 'pasta' },
			{ nome: 'encaminhamento-externo.positivo.json', nivel: 3, icone: 'documento', destaque: 'ok', nota: 'evento que DEVE disparar' },
			{ nome: 'encaminhamento-externo.negativo.json', nivel: 3, icone: 'documento', nota: 'encaminhamento interno: NÃO deve disparar' },
			{ nome: '.github/workflows/validar.yml', nivel: 1, icone: 'engrenagem', nota: 'roda os testes a cada mudança' },
		],
	});

// ------------------------------------------------------------ investigação: Diamond Model
const VERTICES = [
	{ nome: 'Adversário', sub: 'quem ataca', icone: 'atacante', cor: COR.rubi },
	{ nome: 'Infraestrutura', sub: 'domínios, IPs, servidores', icone: 'servidor', cor: COR.sys },
	{ nome: 'Capacidade', sub: 'malware, kits, técnicas', icone: 'codigo', opcoes: { bug: true }, cor: COR.ouro },
	{ nome: 'Vítima', sub: 'pessoa, conta, empresa', icone: 'pessoa', cor: COR.menta },
];

export function diamante() {
	const rodape = { itens: [{ texto: 'Cada ligação é um caminho de investigação: de um vértice conhecido (um domínio, um IP), procure os vizinhos, como as vítimas e as capacidades ligadas a ele.', cor: COR.ouro }] };
	const montar = (W, larga) => {
		const wc = larga ? 230 : 118,
			hc = larga ? 150 : 150;
		const H = larga ? 520 : 600;
		const pts = larga
			? [[W / 2, 20 + hc / 2], [30 + wc / 2, H / 2], [W - 30 - wc / 2, H / 2], [W / 2, H - 20 - hc / 2]]
			: [[W / 2, 16 + hc / 2], [4 + wc / 2, H / 2], [W - 4 - wc / 2, H / 2], [W / 2, H - 16 - hc / 2]];
		let s = painel(W, H, COR.lilas, { brilho: false });
		// losango de fundo
		s += `<path d="M${pts[0].join(' ')}L${pts[2].join(' ')}L${pts[3].join(' ')}L${pts[1].join(' ')}Z" fill="${COR.lilas}" fill-opacity=".07" stroke="${COR.lilas}" stroke-opacity=".25" stroke-width="2" stroke-dasharray="8 8"/>`;
		const borda = (a, b, cor) => {
			const [x0, y0] = pts[a],
				[x1, y1] = pts[b];
			const dx = x1 - x0,
				dy = y1 - y0;
			const L = Math.hypot(dx, dy);
			const k0 = (larga ? 0.36 : 0.42) * (Math.abs(dx) > Math.abs(dy) * 2 ? 1 : 1);
			const ini = [x0 + dx * k0, y0 + dy * k0],
				fim = [x1 - dx * k0, y1 - dy * k0];
			if (Math.abs(dy) < 1) {
				ini[0] = x0 + wc / 2 + (larga ? 10 : 4);
				fim[0] = x1 - wc / 2 - (larga ? 10 : 4);
			}
			const meio = [(ini[0] + fim[0]) / 2 - (dy / L) * 8, (ini[1] + fim[1]) / 2 + (dx / L) * 8];
			return seta(ini, meio, fim, cor, { largura: larga ? 11 : 8, duasPontas: true });
		};
		s += borda(0, 1, COR.lilas) + borda(0, 2, COR.lilas) + borda(1, 2, COR.lilas) + borda(1, 3, COR.lilas) + borda(2, 3, COR.lilas);
		VERTICES.forEach((v, i) => {
			const [cx, cy] = pts[i];
			let q = painel(wc, hc, v.cor);
			q += obj(v.icone, wc / 2, 52, larga ? 80 : 70, v.opcoes);
			q += texto(fontes.titulo, v.nome, wc / 2, 112, caber(fontes.titulo, v.nome, larga ? 20 : 15.5, wc - 14), { ancora: 'middle', cor: COR.papel });
			const sub = quebrar(fontes.corpo, v.sub, larga ? 14.5 : 12.5, wc - 14);
			q += sub.map((l, k) => texto(fontes.corpo, l, wc / 2, 132 + k * 15, larga ? 14.5 : 12.5, { ancora: 'middle', cor: '#c3cde8' })).join('');
			s += em(q, cx - wc / 2, cy - hc / 2);
		});
		return { svg: s, h: H };
	};
	const cabH = cabecalho(1, 'Diamond Model: os quatro vértices de uma intrusão', LH);
	const mh = montar(LH - 40, true);
	const rH = narracao(LH - 40, rodape);
	const yH = cabH.alt + 12;
	const horizontal = svg(LH, yH + mh.h + 26 + rH.alt + 22, cabH.svg + em(mh.svg, 20, yH) + em(rH.svg, 20, yH + mh.h + 26));
	const cabV = cabecalho(1, 'Diamond Model: os quatro vértices de uma intrusão', LV);
	const mv = montar(PV, false);
	const rV = narracao(PV, rodape);
	const yV = cabV.alt + 12;
	const vertical = svg(LV, yV + mv.h + 24 + rV.alt + 22, cabV.svg + em(mv.svg, 20, yV) + em(rV.svg, 20, yV + mv.h + 24));
	return { horizontal, vertical };
}

// ------------------------------------------------------------ automação: API e playbook
export const api = () =>
	sequencia({
		numero: 1,
		titulo: 'Uma chamada de API REST',
		atores: [
			{ nome: 'Seu script', icone: 'terminal', cor: COR.sys },
			{ nome: 'Serviço', sub: 'API REST', icone: 'nuvem', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'GET /api/v3/files/<hash>', sub: 'Cabeçalho: x-apikey: <sua chave>', passo: 1, cor: COR.sys },
			{ de: 1, para: 0, texto: '200 OK + resposta em JSON', sub: '{"data": {"attributes": {...}}}', passo: 2, cor: COR.menta },
		],
	});

export const playbook = () =>
	fluxo({
		numero: 2,
		titulo: 'Um playbook de SOAR para phishing',
		colunas: 4,
		alturaDesenho: 118,
		abertura: 'Começa quando alguém usa o botão "Reportar phishing".',
		rotulos: [, , , , , 'sim'],
		etapas: [
			{ titulo: 'Extrair', texto: 'Remetente, assunto, links e anexos (hashes).', icone: 'envelope', cor: COR.sys, carimbo: ['AUTOMÁTICO', COR.menta] },
			{ titulo: 'Enriquecer', texto: 'Reputação dos domínios e hashes; idade dos domínios (RDAP).', icone: 'lupa', cor: COR.sys, carimbo: ['AUTOMÁTICO', COR.menta] },
			{ titulo: 'Buscar no Microsoft 365', texto: 'Quem mais recebeu o mesmo e-mail?', icone: 'nuvem', cor: COR.sys, carimbo: ['AUTOMÁTICO', COR.menta] },
			{ titulo: 'Buscar no proxy', texto: 'Alguém acessou os links?', icone: 'servidor', cor: COR.sys, carimbo: ['AUTOMÁTICO', COR.menta] },
			{ titulo: 'Abrir o caso', texto: 'Monta o resumo e abre o caso para o N1.', icone: 'ticket', opcoes: { rotulo: 'N1' }, cor: COR.sys, carimbo: ['AUTOMÁTICO', COR.menta] },
			{ titulo: 'É phishing?', texto: 'Não: fechar o caso e agradecer ao funcionário. Sim: segue.', icone: 'pessoa', opcoes: { fone: true }, cor: COR.ouro, carimbo: ['HUMANO', COR.ouro] },
			{ titulo: 'Remover e bloquear', texto: 'Tira o e-mail de todas as caixas; bloqueia remetente e domínios.', icone: 'escudo', cor: COR.ouro, carimbo: ['HUMANO', COR.ouro] },
			{ titulo: 'Conta comprometida?', texto: 'Se alguém acessou os links (passo 4), abre o caso de conta comprometida.', icone: 'sirene', cor: COR.rubi },
		],
		rodape: { itens: [{ texto: 'Os passos 1 a 5 levam segundos para a automação e de 15 a 30 minutos para uma pessoa. O 6 e o 7 continuam humanos: um erro de classificação apagaria e-mails legítimos de toda a empresa.', cor: COR.ouro }] },
	});

export { legenda };
