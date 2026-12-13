// Checa os capítulos em src/content/docs antes do build:
// - frontmatter com title e description;
// - links internos apontando para páginas que existem;
// - nenhum segredo com cara de real (chaves privadas, tokens de nuvem/GitHub/Slack);
// - nível válido em todo capítulo das partes do livro e pré-requisitos que existem
//   e aparecem ANTES do capítulo na ordem de leitura (o livro não exige o que ainda não ensinou).
// Uso: node scripts/validar-conteudo.mjs  (sai com código 1 se houver erro)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { secoes } from '../src/site.mjs';

const RAIZ = 'src/content/docs';

function listar(dir) {
	return readdirSync(dir).flatMap((nome) => {
		const caminho = join(dir, nome);
		if (statSync(caminho).isDirectory()) return listar(caminho);
		return /\.mdx?$/.test(nome) ? [caminho] : [];
	});
}

const arquivos = listar(RAIZ);

// Rotas existentes: "fundamentos/windows", "" para a home, os sumários das partes ("redes") etc.
const idDe = (f) => relative(RAIZ, f).replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
const rotas = new Set([...arquivos.map(idDe), ...secoes.map((s) => s.dir)]);

// Frontmatter mínimo de que a validação precisa.
function lerFrontmatter(texto) {
	const fm = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	const ordem = Number(fm.match(/^\s+order:\s*(\d+)/m)?.[1] ?? Infinity);
	const nivel = fm.match(/^nivel:\s*(\S+)/m)?.[1];
	const bloco = fm.match(/^prerequisitos:\s*\n((?:\s+-\s*.+\n?)+)/m)?.[1] ?? '';
	const prerequisitos = [...bloco.matchAll(/-\s*['"]?([^'"\n]+?)['"]?\s*$/gm)].map((m) => m[1]);
	return { ordem, nivel, prerequisitos };
}

// Posição de cada capítulo no livro: parte (ordem em site.mjs) e depois sidebar.order.
const NIVEIS = ['fundamental', 'basico', 'intermediario', 'avancado', 'especializado'];
const ficha = new Map(arquivos.map((f) => [idDe(f), { arquivo: f, ...lerFrontmatter(readFileSync(f, 'utf8')) }]));
const posicao = (id) => {
	const parte = secoes.findIndex((s) => id.startsWith(`${s.dir}/`));
	return parte < 0 ? null : [parte, ficha.get(id)?.ordem ?? Infinity];
};
const antes = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

const SEGREDOS = [
	[/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
	[/\bAKIA[0-9A-Z]{16}\b/, 'chave de acesso da AWS'],
	[/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'token do GitHub'],
	[/\bgithub_pat_[A-Za-z0-9_]{60,}\b/, 'token do GitHub'],
	[/\bxox[abposr]-[A-Za-z0-9-]{10,}\b/, 'token do Slack'],
	[/\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}\b/, 'chave de API (OpenAI/Anthropic)'],
	[/\bAIza[0-9A-Za-z_-]{35}\b/, 'chave de API do Google'],
];
// Exemplos oficiais de documentação são permitidos.
const EXEMPLO = /EXAMPLE|exemplo|example|xxxx|XXXX|\.\.\./;

let erros = 0;
function erro(arquivo, linha, msg) {
	erros++;
	console.log(`::error file=${arquivo},line=${linha}::${msg}`);
	console.log(`  ✗ ${arquivo}:${linha}  ${msg}`);
}

for (const arquivo of arquivos) {
	const texto = readFileSync(arquivo, 'utf8');
	const linhas = texto.split(/\r?\n/);

	// Frontmatter
	const fm = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!fm) {
		erro(arquivo, 1, 'Falta o frontmatter (bloco --- no início com title e description).');
	} else {
		for (const campo of ['title', 'description']) {
			if (!new RegExp(`^${campo}:\\s*\\S`, 'm').test(fm[1])) {
				erro(arquivo, 1, `Falta o campo "${campo}" no frontmatter.`);
			}
		}
	}

	let emCodigo = false;
	linhas.forEach((linha, i) => {
		if (/^\s*(```|~~~)/.test(linha)) emCodigo = !emCodigo;

		// Links internos (fora de blocos de código)
		if (!emCodigo) {
			for (const m of linha.matchAll(/\]\((\/[^)\s]*)\)|href="(\/[^"]*)"/g)) {
				const alvo = (m[1] || m[2]).split('#')[0];
				if (/\.[a-z0-9]+$/i.test(alvo)) continue; // arquivos estáticos (imagens, pdf)
				const rota = alvo.replace(/^\/|\/$/g, '');
				if (!rotas.has(rota)) erro(arquivo, i + 1, `Link interno quebrado: ${alvo}`);
			}
		}

		// Segredos (inclusive dentro de blocos de código)
		for (const [regex, tipo] of SEGREDOS) {
			const achado = linha.match(regex);
			if (achado && !EXEMPLO.test(achado[0])) {
				erro(arquivo, i + 1, `Possível ${tipo} no texto. Remova ou troque por um valor fictício (ex.: AKIAIOSFODNN7EXAMPLE).`);
			}
		}
	});
}

// Nível e pré-requisitos
for (const [id, { arquivo, nivel, prerequisitos }] of ficha) {
	const minha = posicao(id);
	if (!minha) continue; // páginas fora das partes (home, sobre)
	if (!nivel) erro(arquivo, 1, `Falta o campo "nivel" no frontmatter (${NIVEIS.join(', ')}).`);
	else if (!NIVEIS.includes(nivel)) erro(arquivo, 1, `Nível "${nivel}" inválido. Use: ${NIVEIS.join(', ')}.`);
	for (const req of prerequisitos) {
		const dele = posicao(req);
		if (!ficha.has(req) || !dele) erro(arquivo, 1, `Pré-requisito inexistente: ${req}`);
		else if (!antes(dele, minha)) erro(arquivo, 1, `Pré-requisito "${req}" aparece depois deste capítulo no livro. Mova um dos dois ou revise a dependência.`);
	}
}

if (erros) {
	console.log(`\n${erros} problema(s) encontrado(s) em ${RAIZ}.`);
	process.exit(1);
}
console.log(`✓ ${arquivos.length} capítulos conferidos: frontmatter, links internos e segredos.`);
