// Depois do build: confere se os atalhos da "Consulta rápida" (src/site.mjs) apontam
// para páginas e âncoras que existem. Um título renomeado num capítulo quebraria o atalho.
// Uso: npm run build && node scripts/validar-atalhos.mjs
import { existsSync, readFileSync } from 'node:fs';
import { consultaRapida } from '../src/site.mjs';

let erros = 0;
for (const { rotulo, href } of consultaRapida) {
	const [caminho, ancora] = href.split('#');
	const arquivo = `dist${caminho}index.html`;
	const ok = existsSync(arquivo) && (!ancora || readFileSync(arquivo, 'utf8').includes(`id="${ancora}"`));
	if (!ok) {
		erros++;
		console.log(`::error file=src/site.mjs::Atalho "${rotulo}" quebrado: ${href}`);
		console.log(`  ✗ ${rotulo} → ${href}`);
	}
}
if (erros) process.exit(1);
console.log(`✓ ${consultaRapida.length} atalhos da Consulta rápida conferidos.`);
