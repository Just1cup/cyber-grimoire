// Gera as figuras ilustradas dos capítulos em public/figuras/, no estilo manhwa da capa:
// quadros com borda de tinta, retícula, sombreamento chapado, caixas de narração e onomatopeias.
// Cada figura sai, em geral, em duas montagens: horizontal (telas largas) e vertical, em tiras
// (celular); o capítulo escolhe entre elas com <picture>. As peças ficam em scripts/figuras/.
// Uso: npm run figuras
import { mkdirSync, writeFileSync } from 'node:fs';
import { figuras } from './figuras/catalogo/index.mjs';

const DESTINO = new URL('../public/figuras/', import.meta.url);
mkdirSync(DESTINO, { recursive: true });

const medida = (s) => s.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
const manifesto = {};
for (const [nome, gerar] of Object.entries(figuras)) {
	const { horizontal, vertical } = gerar();
	writeFileSync(new URL(`${nome}.svg`, DESTINO), horizontal);
	manifesto[nome] = { horizontal: medida(horizontal) };
	if (vertical) {
		writeFileSync(new URL(`${nome}-vertical.svg`, DESTINO), vertical);
		manifesto[nome].vertical = medida(vertical);
	}
}
writeFileSync(new URL('manifesto.json', DESTINO), JSON.stringify(manifesto, null, '\t') + '\n');
console.log(`✓ ${Object.keys(figuras).length} figuras geradas em public/figuras/`);
