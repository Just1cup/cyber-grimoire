// Mapa da rede da Hanabi Pay (Comece aqui).
import { COR, n, fontes, texto, svg, em, cabecalho, carimbo, larguraCarimbo } from '../base.mjs';
import { painel, caber, LH, LV } from '../moldes.mjs';
import { obj } from '../objetos.mjs';

const PV = LV - 40;

const ZONAS = {
	dmz: { nome: 'DMZ', rede: '172.16.50.0/24', icone: 'globo', cor: COR.ouro, hosts: [['WEB01', '.20', 'o site']] },
	wifi: { nome: 'Wi-Fi visitantes', rede: '10.20.99.0/24', icone: 'wifi', cor: COR.lilas, hosts: [], carimbo: 'ISOLADA' },
	estacoes: { nome: 'Estações', vlan: 'VLAN 10', rede: '10.20.10.0/24', icone: 'computador', cor: COR.sys, hosts: [['HNB-WS-042', '.42', 'Marina'], ['...', '', 'demais estações']] },
	servidores: {
		nome: 'Servidores',
		vlan: 'VLAN 20',
		rede: '10.20.20.0/24',
		icone: 'servidor',
		cor: COR.menta,
		hosts: [['PROXY01', '.5'], ['DC01', '.10'], ['DC02', '.11'], ['FS01', '.30'], ['SQL01', '.40'], ['SRV-API01', '.60']],
	},
	ti: { nome: 'TI e segurança', vlan: 'VLAN 30', rede: '10.20.30.0/24', icone: 'painel', cor: COR.rubi, hosts: [['HNB-IT-07', '.7', 'Rafael'], ['SIEM01', '.50']] },
};

// Quadro de uma zona: cabeçalho com ícone, nome e faixa; depois um host por linha.
function zona(z, w, { compacto = false } = {}) {
	const tNome = compacto ? 16 : 18;
	const hCab = 70;
	const hl = compacto ? 25 : 27;
	const selo = z.carimbo && compacto;
	const h = hCab + z.hosts.length * hl + (z.hosts.length ? 14 : 0) + (selo ? 30 : 0);
	let s = painel(w, h, z.cor);
	s += obj(z.icone, 36, 36, 50);
	s += texto(fontes.titulo, z.nome, 70, 30, caber(fontes.titulo, z.nome, tNome, w - 80 - (z.vlan ? 70 : 0)), { cor: COR.papel });
	s += texto(fontes.monoNegrito, z.rede, 70, 52, caber(fontes.monoNegrito, z.rede, 14, w - 82, 10), { cor: z.cor });
	if (z.vlan) s += texto(fontes.titulo, z.vlan, w - 12, 26, 12.5, { ancora: 'end', cor: z.cor, espaco: 0.8 });
	if (z.carimbo) s += carimbo(w - 14 - larguraCarimbo(z.carimbo, 12.5), selo ? 64 : 40, z.carimbo, COR.rubi, { tam: 12.5 });
	z.hosts.forEach(([nome, ip, quem], i) => {
		const y = hCab + 8 + i * hl;
		s += `<rect x="10" y="${y}" width="${w - 20}" height="${hl - 4}" rx="3" fill="${COR.noite}" fill-opacity=".7"/>`;
		const t = compacto ? 13 : 14.5;
		s += texto(fontes.monoNegrito, nome, 20, y + hl / 2 + 3, t, { cor: COR.papel });
		if (ip) s += texto(fontes.monoNegrito, ip, w - 20, y + hl / 2 + 3, t, { ancora: 'end', cor: z.cor });
		if (quem) s += texto(fontes.corpo, quem, nome === '...' ? 50 : 20 + (fontes.monoNegrito.getAdvanceWidth(nome, t) + 10), y + hl / 2 + 3, compacto ? 12.5 : 13.5, { cor: '#aab4dc' });
	});
	return { svg: s, h };
}

const fio = (d, cor = '#8a93c4', larg = 5) => `<path d="${d}" fill="none" stroke="${COR.tinta}" stroke-width="${larg + 5}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linejoin="round"/>`;

function firewall(w) {
	let s = painel(w, 96, COR.rubi);
	s += obj('firewall', 48, 48, 70);
	s += texto(fontes.titulo, 'FW01', 96, 40, 22, { cor: COR.papel, espaco: 1 });
	s += texto(fontes.negrito, 'firewall', 96 + fontes.titulo.getAdvanceWidth('FW01', 22) + 14, 40, 15, { cor: '#ffb3c1' });
	s += texto(fontes.corpo, 'IP público de saída:', 96, 66, 14.5, { cor: '#dfe5ff' });
	s += texto(fontes.monoNegrito, '198.51.100.10', 96 + fontes.corpo.getAdvanceWidth('IP público de saída:', 14.5) + 8, 66, 14.5, { cor: COR.ouro });
	return s;
}

export function mapa() {
	// Horizontal
	const cabH = cabecalho(1, 'A rede da Hanabi Pay', LH);
	let y = cabH.alt + 4;
	let c = '';
	const cx = LH / 2;
	// Internet
	c += obj('globo', cx, y + 40, 74);
	c += texto(fontes.titulo, 'INTERNET', cx + 52, y + 46, 18, { cor: COR.papel, espaco: 1.5 });
	const yFw = y + 98;
	const wFw = 440;
	// Zonas do meio
	const dmz = zona(ZONAS.dmz, 280);
	const wifi = zona(ZONAS.wifi, 280);
	const yZ = yFw + 96 + 46;
	// Rede interna
	const wv = (LH - 80 - 24) / 3;
	const vlans = [zona(ZONAS.estacoes, wv), zona(ZONAS.servidores, wv), zona(ZONAS.ti, wv)];
	const hv = Math.max(...vlans.map((v) => v.h));
	const yI = yZ + Math.max(dmz.h, wifi.h) + 40;
	const hI = 52 + hv + 20;
	// fios
	c += fio(`M${cx} ${y + 78}V${yFw}`);
	c += fio(`M${cx - 150} ${yFw + 96}V${yZ + dmz.h / 2}H${20 + 280 + 10}`, COR.ouro);
	c += fio(`M${cx + 150} ${yFw + 96}V${yZ + wifi.h / 2}H${LH - 20 - 280 - 10}`, COR.lilas);
	c += fio(`M${cx} ${yFw + 96}V${yI}`, COR.sys);
	// caixa da rede interna
	let ri = painel(LH - 40, hI, COR.sys, { brilho: false });
	ri += texto(fontes.titulo, 'REDE INTERNA', 20, 34, 18, { cor: COR.sys, espaco: 1.2 });
	ri += texto(fontes.monoNegrito, '10.20.0.0/16', 20 + fontes.titulo.getAdvanceWidth('REDE INTERNA', 18) + 12 * 1.2 + 16, 34, 16, { cor: COR.papel });
	vlans.forEach((v, i) => (ri += em(v.svg, 20 + i * (wv + 12), 52)));
	c += em(ri, 20, yI);
	c += em(dmz.svg, 20, yZ) + em(wifi.svg, LH - 20 - 280, yZ);
	c += em(firewall(wFw), cx - wFw / 2, yFw);
	const horizontal = svg(LH, yI + hI + 26, cabH.svg + c);

	// Vertical: tronco à esquerda, zonas empilhadas
	const cabV = cabecalho(1, 'A rede da Hanabi Pay', LV);
	y = cabV.alt + 4;
	c = '';
	c += obj('globo', 60, y + 36, 64);
	c += texto(fontes.titulo, 'INTERNET', 102, y + 42, 17, { cor: COR.papel, espaco: 1.4 });
	let yv = y + 84;
	const blocos = [];
	const fw = painel(PV, 104, COR.rubi) + obj('firewall', 44, 52, 62) + texto(fontes.titulo, 'FW01', 86, 40, 20, { cor: COR.papel, espaco: 1 }) + texto(fontes.corpo, 'firewall; IP público de saída:', 86, 64, 13, { cor: '#dfe5ff' }) + texto(fontes.monoNegrito, '198.51.100.10', 86, 86, 15, { cor: COR.ouro });
	blocos.push({ svg: fw, h: 104, x: 20 });
	const recuo = 38;
	const wz = LV - 20 - recuo - 20;
	for (const k of ['dmz', 'wifi']) blocos.push({ ...zona(ZONAS[k], wz, { compacto: true }), x: 20 + recuo });
	const hRot = 50;
	blocos.push({ rotulo: true, h: hRot, x: 20 + recuo });
	for (const k of ['estacoes', 'servidores', 'ti']) blocos.push({ ...zona(ZONAS[k], wz - 16, { compacto: true }), x: 20 + recuo + 16 });
	c += fio(`M60 ${y + 72}V${yv}`);
	let pos = [];
	for (const b of blocos) {
		pos.push({ ...b, y: yv });
		yv += b.h + (b.rotulo ? 6 : 16);
	}
	// tronco do firewall até a última zona e o sub-tronco da rede interna
	const ultimaExterna = pos[2];
	const rotulo = pos[3];
	const ultima = pos[pos.length - 1];
	c += fio(`M40 ${pos[0].y + 104}V${rotulo.y + 26}H${20 + recuo}`, COR.sys);
	c += fio(`M40 ${pos[1].y + 35}H${20 + recuo}M40 ${ultimaExterna.y + 35}H${20 + recuo}`, '#8a93c4');
	c += fio(`M${20 + recuo + 6} ${rotulo.y + 40}V${ultima.y + 35}`, COR.sys, 4);
	for (const b of pos.slice(4)) c += fio(`M${20 + recuo + 6} ${b.y + 35}H${b.x}`, COR.sys, 4);
	for (const b of pos) {
		if (b.rotulo) {
			c += em(
				`<rect x="0" y="4" width="${wz}" height="36" fill="${COR.noite}" stroke="${COR.sys}" stroke-width="2.4"/>
				${texto(fontes.titulo, 'REDE INTERNA', 12, 28, 15, { cor: COR.sys, espaco: 1 })}
				${texto(fontes.monoNegrito, '10.20.0.0/16', wz - 12, 28, 13.5, { ancora: 'end', cor: COR.papel })}`,
				b.x,
				b.y,
			);
		} else c += em(b.svg, b.x, b.y);
	}
	const vertical = svg(LV, yv + 12, cabV.svg + c);
	return { horizontal, vertical };
}

export { n };
