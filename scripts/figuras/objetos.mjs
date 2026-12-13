// Biblioteca de objetos desenhados para as figuras: cada um ocupa uma caixa de 100×100
// e é posicionado com obj(nome, x, y, tamanho, opções). Traço de tinta, cor chapada,
// sombra em bloco e um fio de luz, como na capa.
import { COR, fontes, texto, n } from './base.mjs';

const K = COR.tinta;
const t = (d, fill, sw = 3.5, extra = '') => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const linha = (d, cor, sw = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sombra = (cx = 50, cy = 94, rx = 36) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="#000" opacity=".35"/>`;

const OBJETOS = {
	computador: ({ tela = COR.sys } = {}) => `${sombra()}
		${t('M42 70h16l4 16H38z', '#2b3456')}
		${t('M26 86h48l4 7H22z', '#1c2343')}
		${t('M8 14h84v58H8z', '#1c2343')}
		<rect x="14" y="20" width="72" height="45" fill="#07142b"/>
		${linha('M22 32h22M22 41h36M22 50h16', tela, 3.4)}
		<path d="M54 60l26-26" stroke="#fff" stroke-width="7" opacity=".08"/>
		${linha('M12 17h76', '#3d4a80', 2)}`,

	notebook: ({ tela = COR.sys } = {}) => `${sombra(50, 92, 42)}
		${t('M18 22h64v44H18z', '#1c2343')}
		<rect x="23" y="27" width="54" height="34" fill="#07142b"/>
		${linha('M29 37h20M29 45h30M29 53h14', tela, 3.2)}
		${t('M8 68h84l-7 14H15z', '#2b3456')}
		${linha('M24 73h52', '#4a568c', 2.4)}`,

	servidor: ({ led = COR.menta } = {}) => `${sombra(52, 95, 30)}
		${t('M30 10l8-6h36l-8 6z', '#2b3456', 3)}
		${t('M66 10l8-6v82l-8 6z', '#10162c', 3)}
		${t('M30 10h36v82H30z', '#1c2343')}
		${[20, 42, 64].map((y) => `${t(`M35 ${y}h26v14H35z`, '#2b3456', 2.2)}<circle cx="56" cy="${y + 7}" r="2.6" fill="${led}"/>${linha(`M39 ${y + 5}h10M39 ${y + 9}h10`, '#4a568c', 1.8)}`).join('')}`,

	dc: () => `${sombra(52, 95, 30)}
		${t('M30 26l8-6h36l-8 6z', '#2b3456', 3)}
		${t('M66 26l8-6v68l-8 6z', '#10162c', 3)}
		${t('M30 26h36v68H30z', '#1c2343')}
		${[34, 52, 70].map((y) => `${t(`M35 ${y}h26v12H35z`, '#2b3456', 2.2)}<circle cx="56" cy="${y + 6}" r="2.5" fill="${COR.menta}"/>`).join('')}
		${t('M30 20l3-15 9 8 8-12 8 12 9-8 3 15z', COR.ouro, 3)}
		<circle cx="50" cy="10" r="2.6" fill="${COR.rubi}"/>`,

	firewall: () => `${sombra(50, 95, 42)}
		${t('M30 46c-6-12 2-20 6-30 4 8 10 10 8 20 6-6 4-14 10-22 8 10 14 18 10 32z', '#ff7a3d', 3)}
		${t('M40 46c-2-8 2-12 4-18 4 6 8 6 6 12 4-2 4-8 6-10 6 6 6 12 4 16z', COR.ouro, 2.2)}
		${t('M8 44h84v48H8z', '#a8324a')}
		${linha('M8 56h84M8 68h84M8 80h84M30 44v12M60 44v12M18 56v12M46 56v12M76 56v12M30 68v12M62 68v12M20 80v12M48 80v12M78 80v12', '#5c1426', 2.6)}
		${linha('M11 47h78', '#e0607a', 2)}`,

	nuvem: ({ cor = '#c9d2f0' } = {}) => `${sombra(50, 92, 38)}
		${t('M24 78a18 18 0 0 1-2-36a22 22 0 0 1 40-12a20 20 0 0 1 30 18a16 16 0 0 1-6 30z', cor)}
		<path d="M24 78a18 18 0 0 1-12-12h76a16 16 0 0 1-2 12z" fill="#8f99c9" opacity=".7"/>
		${t('M24 78a18 18 0 0 1-2-36a22 22 0 0 1 40-12a20 20 0 0 1 30 18a16 16 0 0 1-6 30z', 'none')}
		${linha('M30 40a14 14 0 0 1 12-8', '#fff', 2.6)}`,

	globo: () => `${sombra(50, 95, 34)}
		<circle cx="50" cy="48" r="40" fill="#12305e" stroke="${K}" stroke-width="3.5"/>
		<path d="M24 30c8 4 10 12 18 10s4 12 12 14 4 14-4 18c-6-6-14-2-16-12s-12-10-10-30zM62 18c6 4 14 4 18 12s-2 12-8 10-6-12-10-22z" fill="#2b8a6e" stroke="${K}" stroke-width="2.4"/>
		${linha('M10 48h80M14 30h72M14 66h72', COR.sys, 1.8)}
		<ellipse cx="50" cy="48" rx="18" ry="40" fill="none" stroke="${COR.sys}" stroke-width="1.8"/>
		<path d="M34 16a40 40 0 0 0-14 18" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`,

	documento: ({ conteudo = 'linhas', cor = '#8a93c4' } = {}) => {
		const miolo =
			conteudo === 'hex'
				? [30, 44, 58, 72].map((y, i) => texto(fontes.monoNegrito, ['9f 3a', 'c1 07', 'e4 5b', 'd2 18'][i], 48, y + 4, 13, { ancora: 'middle', cor: '#5a64a0' })).join('')
				: linha('M30 38h40M30 50h40M30 62h40M30 74h26', cor, 3.2);
		return `${sombra(50, 95, 30)}
		${t('M22 8h40l16 16v70H22z', COR.papel)}
		${t('M62 8v16h16', '#c9d2f0', 3)}
		${miolo}`;
	},

	pasta: ({ cor = '#f2b94b' } = {}) => `${sombra(50, 94, 42)}
		${t('M10 24h28l7 8h45v56H10z', '#c98a22')}
		${t('M10 38h80v50H10z', cor)}
		${linha('M14 42h72', '#ffe39a', 2.4)}`,

	cadeado: ({ cor = COR.ouro } = {}) => `${sombra(50, 95, 30)}
		<path d="M32 46V32a18 18 0 0 1 36 0v14" fill="none" stroke="${K}" stroke-width="13"/>
		<path d="M32 46V32a18 18 0 0 1 36 0v14" fill="none" stroke="#aab4dc" stroke-width="7"/>
		${t('M20 44h60v46H20z', cor)}
		${t('M46 62a5 5 0 1 1 8 0l2 14H44z', K, 1)}
		${linha('M24 48h52', '#fff3c4', 2.4)}`,

	chave: ({ cor = COR.ouro } = {}) => `${sombra(50, 82, 38)}
		${t('M44 46h46v10h-8v10h-8v-10h-6v8h-8v-8H44z', cor)}
		<circle cx="30" cy="51" r="20" fill="${cor}" stroke="${K}" stroke-width="3.5"/>
		<circle cx="26" cy="51" r="6" fill="${COR.noite}" stroke="${K}" stroke-width="2.4"/>
		${linha('M18 40a16 16 0 0 1 12-6', '#fff', 2.6)}`,

	certificado: ({ cor = COR.rubi } = {}) => `${sombra(50, 92, 42)}
		${t('M8 16h84v62H8z', COR.papel)}
		<rect x="14" y="22" width="72" height="50" fill="none" stroke="#c9a14a" stroke-width="2"/>
		${linha('M22 34h40M22 44h48M22 54h30', '#8a93c4', 3)}
		${t('M62 70l-6 22 10-6 6 8 2-24z', cor, 2.4)}
		<circle cx="70" cy="64" r="13" fill="${cor}" stroke="${K}" stroke-width="3"/>
		<circle cx="70" cy="64" r="7" fill="none" stroke="#fff" stroke-width="2"/>`,

	escudo: ({ cor = COR.menta, marca = 'check' } = {}) => `${sombra(50, 96, 30)}
		${t('M50 6l36 12v28c0 24-16 38-36 46-20-8-36-22-36-46V18z', cor)}
		<path d="M50 14l28 9v23c0 19-12 30-28 37z" fill="#000" opacity=".15"/>
		${marca === 'check' ? linha('M34 48l11 11 21-23', COR.noite, 7) : linha('M50 30v22M50 64v2', COR.noite, 8)}`,

	lupa: () => `${sombra(50, 95, 30)}
		${t('M58 62l8-8 26 26-8 8z', '#2b3456')}
		<circle cx="40" cy="40" r="28" fill="#9fe6ff" fill-opacity=".3" stroke="${K}" stroke-width="12"/>
		<circle cx="40" cy="40" r="28" fill="none" stroke="#aab4dc" stroke-width="6"/>
		<path d="M24 32a18 18 0 0 1 12-12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,

	pessoa: ({ roupa = '#3b62c4', cabelo = '#2b2140', fone = false } = {}) => `${sombra(50, 97, 34)}
		${t('M14 96c0-24 14-32 36-32s36 8 36 32z', roupa)}
		<path d="M50 64c-12 0-22 4-28 12 8 6 18 8 28 8z" fill="#000" opacity=".15"/>
		${t('M42 56h16v10H42z', '#e0b088', 3)}
		<circle cx="50" cy="38" r="21" fill="#f2c9a0" stroke="${K}" stroke-width="3.5"/>
		${t('M28 38c-2-16 8-26 22-26s26 8 22 26c-4-8-10-12-20-12s-18 4-24 12z', cabelo, 3)}
		${linha('M42 42v4M58 42v4', K, 3)}
		${fone ? `${linha('M27 40a23 23 0 0 1 46 0', K, 6)}${linha('M27 40a23 23 0 0 1 46 0', '#4a568c', 3)}${t('M22 36h8v14h-8z', '#4a568c', 2.6)}${t('M70 36h8v14h-8z', '#4a568c', 2.6)}${linha('M26 50c0 8 8 12 16 12', K, 2.6)}` : ''}`,

	atacante: () => `${sombra(50, 97, 36)}
		${t('M50 8c-26 0-38 22-38 46v42h76V54c0-24-12-46-38-46z', '#1a1530')}
		<path d="M50 8c26 0 38 22 38 46v42H66V54C66 30 62 12 50 8z" fill="#000" opacity=".3"/>
		<ellipse cx="50" cy="52" rx="17" ry="21" fill="#050308" stroke="${K}" stroke-width="3"/>
		${t('M38 48l9 3-1 3-8-2z', COR.rubi, 1.2)}
		${t('M62 48l-9 3 1 3 8-2z', COR.rubi, 1.2)}
		<circle cx="43" cy="51" r="6" fill="${COR.rubi}" opacity=".25"/><circle cx="57" cy="51" r="6" fill="${COR.rubi}" opacity=".25"/>`,

	robo: () => `${sombra(50, 95, 32)}
		${linha('M50 24V10', K, 4)}<circle cx="50" cy="9" r="5" fill="${COR.rubi}" stroke="${K}" stroke-width="2.6"/>
		${t('M14 44h8v20h-8zM78 44h8v20h-8z', '#7d87b8', 3)}
		${t('M22 24h56v52H22z', '#aab4dc')}
		<path d="M22 60h56v16H22z" fill="#000" opacity=".12"/>
		<circle cx="38" cy="46" r="8" fill="${COR.sys}" stroke="${K}" stroke-width="3"/><circle cx="62" cy="46" r="8" fill="${COR.sys}" stroke="${K}" stroke-width="3"/>
		${t('M36 62h28v8H36z', '#2b3456', 2.4)}
		${linha('M43 62v8M50 62v8M57 62v8', '#7d87b8', 1.8)}
		${t('M34 78h32v14H34z', '#7d87b8', 3)}`,

	sirene: () => `${sombra(50, 95, 30)}
		${linha('M14 30l-8-6M86 30l8-6M10 52H2M90 52h8M24 14l-4-8M76 14l4-8', COR.ouro, 4)}
		${t('M26 76h48v14H26z', '#2b3456')}
		${t('M32 76V50a18 18 0 0 1 36 0v26z', COR.rubi)}
		<path d="M38 72V50a12 12 0 0 1 8-11" fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>`,

	banco: ({ cor = '#2b6fb3' } = {}) => `${sombra(50, 95, 34)}
		${t('M18 22v58a32 10 0 0 0 64 0V22z', cor)}
		<path d="M64 26v62a32 10 0 0 0 18-8V22z" fill="#000" opacity=".2"/>
		${linha('M18 42a32 10 0 0 0 64 0M18 61a32 10 0 0 0 64 0', K, 3)}
		<ellipse cx="50" cy="22" rx="32" ry="10" fill="#6fb4ef" stroke="${K}" stroke-width="3.5"/>
		<circle cx="70" cy="52" r="2.6" fill="${COR.menta}"/><circle cx="70" cy="71" r="2.6" fill="${COR.menta}"/>`,

	envelope: () => `${sombra(50, 92, 40)}
		${t('M10 24h80v56H10z', COR.papel)}
		${linha('M10 24l40 32 40-32', K, 3.5)}
		${linha('M10 80l30-26M90 80L60 54', '#8a93c4', 2.4)}`,

	codigo: ({ bug = false } = {}) => `${sombra(50, 94, 40)}
		${t('M8 14h84v72H8z', '#1c2343')}
		${t('M8 14h84v12H8z', '#2b3456', 3)}
		<circle cx="16" cy="20" r="2.4" fill="${COR.rubi}"/><circle cx="24" cy="20" r="2.4" fill="${COR.ouro}"/>
		${linha('M18 38h24M18 48h40M24 58h30M24 68h18M18 78h28', COR.sys, 3.2)}
		${
			bug
				? `<g transform="translate(66 64)">${t('M-9 -2a9 11 0 0 1 18 0v6a9 9 0 0 1-18 0z', COR.rubi, 2.6)}${linha('M-9 0h-6M9 0h6M-8 8l-6 4M8 8l6 4M-6 -10l-4-5M6 -10l4-5', K, 2.4)}${linha('M0 -6v15', K, 2)}</g>`
				: ''
		}`,

	megafone: () => `${sombra(50, 92, 36)}
		${linha('M74 30l12-8M78 48h14M74 66l12 8', COR.ouro, 4)}
		${t('M18 40h12l34-18v52L30 56H18z', '#e9ecff')}
		${t('M30 40v16', 'none', 3)}
		${t('M22 56h10l6 18h-10z', '#7d87b8', 3)}
		<path d="M64 22v52l-8-4V27z" fill="#000" opacity=".15"/>`,

	curativo: () => `${sombra(50, 90, 38)}
		<g transform="rotate(-30 50 50)">
			${t('M12 38h76a12 12 0 0 1 0 24H12a12 12 0 0 1 0-24z', '#f2c48f')}
			${t('M36 38h28v24H36z', '#e8a96a', 2.6)}
			${[42, 50, 58].map((x) => `<circle cx="${x}" cy="45" r="1.6" fill="#a8693a"/><circle cx="${x}" cy="55" r="1.6" fill="#a8693a"/>`).join('')}
		</g>`,

	roteador: () => `${sombra(50, 94, 40)}
		${linha('M26 50V22M74 50V22', K, 5)}${linha('M26 50V22M74 50V22', '#7d87b8', 2.6)}
		${t('M10 50h80v28H10z', '#1c2343')}
		${[22, 34, 46].map((x) => `<circle cx="${x}" cy="64" r="3" fill="${COR.menta}"/>`).join('')}
		${linha('M58 64h22', '#4a568c', 4)}
		${linha('M38 26a16 16 0 0 1 24 0M30 18a28 28 0 0 1 40 0', COR.sys, 3)}`,

	terminal: () => `${sombra(50, 94, 40)}
		${t('M8 14h84v72H8z', '#07142b')}
		${t('M8 14h84v12H8z', '#2b3456', 3)}
		<circle cx="16" cy="20" r="2.4" fill="${COR.rubi}"/><circle cx="24" cy="20" r="2.4" fill="${COR.ouro}"/>
		${linha('M18 40l9 7-9 7', COR.menta, 3.6)}${linha('M32 56h18', COR.menta, 3.6)}`,

	engrenagem: ({ cor = '#aab4dc' } = {}) => {
		const pts = [];
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * Math.PI * 2;
			const r = i % 2 ? 30 : 40;
			pts.push(`${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r)}`);
		}
		return `${sombra(50, 95, 30)}${t('M' + pts.join('L') + 'Z', cor)}<circle cx="50" cy="50" r="12" fill="${COR.noite}" stroke="${K}" stroke-width="3.5"/>`;
	},

	cofre: () => `${sombra(50, 96, 40)}
		${t('M10 12h80v78H10z', '#4a568c')}
		${t('M18 20h64v62H18z', '#2b3456', 3)}
		<circle cx="50" cy="51" r="17" fill="#aab4dc" stroke="${K}" stroke-width="3.5"/>
		${linha('M50 38v6M50 58v6M37 51h6M57 51h6', K, 2.6)}
		${t('M78 40h8v22h-8z', '#aab4dc', 2.6)}`,

	ticket: ({ cor = COR.ouro, rotulo = '' } = {}) => `${sombra(50, 86, 40)}
		<g transform="rotate(-8 50 50)">
			${t('M8 28h84v12a8 8 0 0 0 0 16v12H8V56a8 8 0 0 0 0-16z', cor)}
			${linha('M28 30v36', K, 2)}
			<path d="M28 32v32" stroke="${COR.papel}" stroke-width="1.4" stroke-dasharray="3 3"/>
			${rotulo ? texto(fontes.titulo, rotulo, 60, 55, rotulo.length > 4 ? 13 : 18, { ancora: 'middle', cor: COR.noite }) : ''}
		</g>`,

	wifi: () => `${sombra(50, 94, 30)}
		${linha('M22 44a40 40 0 0 1 56 0M32 56a26 26 0 0 1 36 0M42 68a12 12 0 0 1 16 0', K, 9)}
		${linha('M22 44a40 40 0 0 1 56 0M32 56a26 26 0 0 1 36 0M42 68a12 12 0 0 1 16 0', COR.sys, 5)}
		<circle cx="50" cy="80" r="6" fill="${COR.sys}" stroke="${K}" stroke-width="3"/>`,

	caixa: () => `${sombra(50, 94, 42)}
		${t('M10 34l40-14 40 14-40 14z', '#e0b072', 3)}
		${t('M10 34v44l40 14V48z', '#c48a48')}
		${t('M90 34v44L50 92V48z', '#a36e34')}
		${linha('M30 27l40 14v14', '#8a5a26', 4)}
		${t('M56 62h22v12H56z', COR.papel, 2)}`,

	caminhao: () => `${sombra(50, 92, 44)}
		${t('M4 26h58v48H4z', '#e9ecff')}
		<path d="M44 26h18v48H44z" fill="#000" opacity=".1"/>
		${t('M62 40h18l14 16v18H62z', COR.sys)}
		${t('M68 45h11l8 10H68z', '#07142b', 2.4)}
		${[22, 76].map((x) => `<circle cx="${x}" cy="78" r="9" fill="#2b3456" stroke="${K}" stroke-width="3.5"/><circle cx="${x}" cy="78" r="3" fill="#aab4dc"/>`).join('')}
		${linha('M10 34h30', '#aab4dc', 2.6)}`,

	chip: ({ cor = '#2b3456' } = {}) => `${sombra(50, 94, 34)}
		${linha('M30 8v12M44 8v12M58 8v12M72 8v12M30 80v12M44 80v12M58 80v12M72 80v12M8 30h12M8 44h12M8 58h12M8 72h12M80 30h12M80 44h12M80 58h12M80 72h12', K, 6)}
		${linha('M30 8v12M44 8v12M58 8v12M72 8v12M30 80v12M44 80v12M58 80v12M72 80v12M8 30h12M8 44h12M8 58h12M8 72h12M80 30h12M80 44h12M80 58h12M80 72h12', COR.ouro, 3)}
		${t('M20 20h60v60H20z', cor)}
		${t('M34 34h32v32H34z', '#1c2343', 2.6)}
		${linha('M24 24h52', '#4a568c', 2)}`,

	painel: () => `${sombra(50, 94, 42)}
		${t('M6 14h88v64H6z', '#1c2343')}
		<rect x="12" y="20" width="76" height="52" fill="#07142b"/>
		${t('M18 64V48h8v16zM30 64V36h8v28zM42 64V52h8v12z', COR.sys, 2)}
		${linha('M58 58l8-10 8 6 8-14', COR.ouro, 3)}
		${t('M40 78h20l4 10H36z', '#2b3456', 3)}`,
};

export const objetos = Object.keys(OBJETOS);

export function obj(nome, x, y, tam = 100, opcoes = {}) {
	const f = OBJETOS[nome];
	if (!f) throw new Error(`Objeto desconhecido: ${nome}`);
	const s = tam / 100;
	return `<g transform="translate(${n(x - tam / 2)} ${n(y - tam / 2)}) scale(${n(s * 1000) / 1000})" filter="url(#tinta-leve)">${f(opcoes)}</g>`;
}
