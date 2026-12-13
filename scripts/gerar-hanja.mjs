// Gera src/hanja.mjs: o contorno vetorial (SVG) de cada hanja das seções (src/site.mjs),
// desenhado com a fonte de pincel Yuji Boku (SIL Open Font License). Assim os hanjas
// aparecem como pinceladas sem baixar a fonte inteira no site.
// Uso: npm run hanja   (rode de novo ao adicionar uma seção com hanja novo)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { secoes } from '../src/site.mjs';

const opentype = createRequire(import.meta.url)('opentype.js');
const PASTA = 'node_modules/@fontsource/yuji-boku/files';

// A Fontsource divide a fonte em pedaços por faixa Unicode; carregamos todos e
// procuramos em qual deles cada caractere está.
const fontes = readdirSync(PASTA)
	.filter((f) => /^yuji-boku-\d+-400-normal\.woff$/.test(f))
	.map((f) => {
		const b = readFileSync(`${PASTA}/${f}`);
		return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
	});

const caracteres = [...new Set(secoes.map((s) => s.kanji))];
const hanja = {};
for (const c of caracteres) {
	const fonte = fontes.find((f) => f.charToGlyph(c).unicodes?.includes(c.codePointAt(0)));
	if (!fonte) throw new Error(`Hanja ${c} não existe na Yuji Boku.`);
	const caminho = fonte.charToGlyph(c).getPath(0, 0, fonte.unitsPerEm);
	// Caixa justa no desenho, para todos os hanjas terem o mesmo tamanho visual.
	const { x1, y1, x2, y2 } = caminho.getBoundingBox();
	hanja[c] = {
		viewBox: [x1, y1, x2 - x1, y2 - y1].map(Math.round).join(' '),
		d: caminho.toPathData(0),
	};
}

writeFileSync(
	'src/hanja.mjs',
	`// Gerado por scripts/gerar-hanja.mjs a partir da fonte Yuji Boku (SIL Open Font License).\n` +
		`// Não edite à mão: rode \`npm run hanja\` depois de mudar os hanjas em src/site.mjs.\n` +
		`export const hanja = ${JSON.stringify(hanja, null, '\t')};\n`,
);
console.log(`✓ ${caracteres.length} hanjas gerados: ${caracteres.join(' ')}`);
