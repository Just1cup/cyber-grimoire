// Figuras de Sistemas operacionais (Parte II).
import { COR, n, fontes, texto, quebrar, svg, em, cabecalho, narracao, carimbo, larguraCarimbo, seta, sfx } from '../base.mjs';
import { arvore, dissecar, painel, caber, LH, LV } from '../moldes.mjs';
import { obj } from '../objetos.mjs';

const PV = LV - 40;

const FAIXAS = [
	{ nome: 'Espaço do usuário', frase: 'navegador, Excel, PowerShell', icones: ['globo', 'documento', 'terminal'], acesso: 'ACESSO LIMITADO', corAcesso: COR.ouro, cor: COR.sys },
	{ nome: 'Núcleo (kernel)', frase: 'processos, memória, arquivos, rede, drivers', icones: ['engrenagem', 'cadeado'], acesso: 'ACESSO TOTAL', corAcesso: COR.rubi, cor: COR.ouro },
	{ nome: 'Hardware', frase: 'processador, memória, disco, placa de rede', icones: ['chip', 'roteador'], cor: COR.menta },
];

export function camadas() {
	const rodape = { itens: [{ texto: 'Um programa comum não toca no hardware: ele pede ao núcleo, por uma chamada de sistema ("abra este arquivo", "envie estes dados"), e o núcleo decide se atende.', cor: COR.ouro }] };
	const montar = (W, larga) => {
		let s = '';
		let y = 0;
		const hF = larga ? 128 : 150;
		FAIXAS.forEach((f, i) => {
			let q = painel(W, hF, f.cor);
			const tamNome = larga ? 24 : 18;
			if (larga) {
				f.icones.forEach((ic, k) => (q += obj(ic, 60 + k * 74, hF / 2 + 4, 64)));
				const xt = 60 + f.icones.length * 74;
				q += texto(fontes.titulo, f.nome.toUpperCase(), xt, 54, tamNome, { cor: COR.papel, espaco: 0.6 });
				q += texto(fontes.corpo, f.frase, xt, 84, 17, { cor: '#dfe5ff' });
				if (f.acesso) q += carimbo(W - 22 - larguraCarimbo(f.acesso, 14), hF - 44, f.acesso, f.corAcesso, { tam: 14 });
			} else {
				f.icones.forEach((ic, k) => (q += obj(ic, 34 + k * 50, 40, 44)));
				q += texto(fontes.titulo, f.nome.toUpperCase(), 16, 92, caber(fontes.titulo, f.nome.toUpperCase(), tamNome, W - 30), { cor: COR.papel, espaco: 0.4 });
				q += quebrar(fontes.corpo, f.frase, 14.5, W - 30).map((l, k) => texto(fontes.corpo, l, 16, 116 + k * 19, 14.5, { cor: '#dfe5ff' })).join('');
				if (f.acesso) q += carimbo(W - 12 - larguraCarimbo(f.acesso, 11), 14, f.acesso, f.corAcesso, { tam: 11 });
			}
			s += em(q, 0, y);
			y += hF;
			if (i === 0) {
				// a fronteira: chamadas de sistema
				const hB = larga ? 78 : 84;
				const meio = y + hB / 2;
				s += `<path d="M0 ${n(meio)}H${W}" stroke="${COR.ouro}" stroke-width="3" stroke-dasharray="12 8"/>`;
				const xs = larga ? [120, 260, W - 260, W - 120] : [44, W - 44];
				xs.forEach((x, k) => (s += seta([x, y + 4], [x + (k % 2 ? 6 : -6), meio], [x, y + hB - 6], COR.ouro, { largura: 10, duasPontas: true })));
				const rot = 'CHAMADAS DE SISTEMA';
				const tr = larga ? 18 : 14;
				s += `<rect x="${n(W / 2 - (larga ? 150 : 96))}" y="${n(meio - 17)}" width="${larga ? 300 : 192}" height="34" fill="${COR.noite}" stroke="${COR.ouro}" stroke-width="2.4"/>`;
				s += texto(fontes.titulo, rot, W / 2, meio + tr * 0.36, tr, { ancora: 'middle', cor: COR.ouro, espaco: 1 });
				y += hB;
			} else if (i === 1) {
				const hB = 40;
				const xs = larga ? [W / 2 - 90, W / 2 + 90] : [W / 2 - 50, W / 2 + 50];
				xs.forEach((x) => (s += seta([x, y + 2], [x - 4, y + hB / 2], [x, y + hB - 4], COR.menta, { largura: 9, duasPontas: true })));
				y += hB;
			}
		});
		return { svg: s, h: y };
	};
	const cabH = cabecalho(1, 'As camadas de um sistema operacional', LH);
	const mh = montar(LH - 40, true);
	const rH = narracao(LH - 40, rodape);
	const yH = cabH.alt + 12;
	const horizontal = svg(LH, yH + mh.h + 26 + rH.alt + 22, cabH.svg + em(mh.svg, 20, yH) + em(rH.svg, 20, yH + mh.h + 26));
	const cabV = cabecalho(1, 'As camadas de um sistema operacional', LV);
	const mv = montar(PV, false);
	const rV = narracao(PV, rodape);
	const yV = cabV.alt + 12;
	const vertical = svg(LV, yV + mv.h + 24 + rV.alt + 22, cabV.svg + em(mv.svg, 20, yV) + em(rV.svg, 20, yV + mv.h + 24));
	return { horizontal, vertical };
}

export const arvoreNormal = () =>
	arvore({
		numero: 2,
		titulo: 'Uma árvore de processos comum',
		nos: [
			{ nome: 'wininit.exe', nivel: 0, icone: 'engrenagem' },
			{ nome: 'services.exe', nivel: 1, icone: 'engrenagem', nota: 'gerencia os serviços' },
			{ nome: 'svchost.exe', nivel: 2, icone: 'engrenagem', nota: 'hospeda serviços do Windows' },
			{ nome: 'explorer.exe', nivel: 0, icone: 'pasta', nota: 'área de trabalho da Marina' },
			{ nome: 'EXCEL.EXE', nivel: 1, icone: 'documento' },
			{ nome: 'msedge.exe', nivel: 1, icone: 'globo' },
			{ nome: 'msedge.exe', nivel: 2, icone: 'globo', nota: 'abas do navegador' },
			{ nome: 'OUTLOOK.EXE', nivel: 1, icone: 'envelope' },
		],
	});

export const arvoreSuspeita = () =>
	arvore({
		numero: 3,
		titulo: 'Uma árvore de processos suspeita',
		sfx: '?!',
		nos: [
			{ nome: 'explorer.exe', nivel: 0, icone: 'pasta' },
			{ nome: 'OUTLOOK.EXE', nivel: 1, icone: 'envelope' },
			{ nome: 'WINWORD.EXE', nivel: 2, icone: 'documento', nota: 'abriu um anexo' },
			{ nome: 'powershell.exe -enc JABjAD0A...', nivel: 3, icone: 'terminal', destaque: 'alerta', nota: 'o Word abrindo um PowerShell com comando codificado' },
		],
		rodape: { itens: [{ texto: 'A árvore não prova nada sozinha (existem macros legítimas), mas é um indicador forte.', cor: COR.rubi }] },
	});

export const comandoPs = () =>
	dissecar({
		numero: 4,
		titulo: 'As partes de um comando',
		fonteTam: 36,
		partes: [
			{ trecho: 'ps', rotulo: 'programa', texto: 'O programa a executar.', cor: COR.menta },
			{ trecho: ' ' },
			{ trecho: '-o pid,ppid,user,cmd', rotulo: 'opção com valor', texto: 'Quais colunas mostrar.', cor: COR.ouro },
			{ trecho: ' ' },
			{ trecho: '-u rafael', rotulo: 'outra opção', texto: 'Com seu valor: só os processos do usuário rafael.', cor: COR.sys },
		],
	});

// Exercício: a árvore vai sem destaque, para não entregar a resposta.
export const arvoreExercicio = () =>
	arvore({
		numero: 5,
		titulo: 'Exercício: o que chama a atenção?',
		nos: [
			{ nome: 'services.exe', nivel: 0, icone: 'engrenagem' },
			{ nome: 'sqlservr.exe', nivel: 1, icone: 'banco' },
			{ nome: 'cmd.exe /c whoami', nivel: 2, icone: 'terminal' },
		],
	});
