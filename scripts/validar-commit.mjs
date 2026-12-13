// Hook commit-msg: a primeira linha do commit precisa começar com um símbolo de
// identificação (veja .github/scripts/simbolos.cjs e o CONTRIBUTING.md).
// Ativado por `npm install` (script "prepare", que aponta o git para .githooks).
// Uso manual: node scripts/validar-commit.mjs <arquivo-da-mensagem>
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { validarTitulo, aceitos } = createRequire(import.meta.url)('../.github/scripts/simbolos.cjs');

const primeira = readFileSync(process.argv[2], 'utf8')
	.split(/\r?\n/)
	.find((l) => l.trim() && !l.startsWith('#'));

// Mensagens geradas pelo próprio git ficam de fora.
if (!primeira || /^(Merge |fixup! |squash! |amend! )/.test(primeira)) process.exit(0);

const { problema } = validarTitulo(primeira, 'commit');
if (problema) {
	const texto = problema.replace(/\*\*/g, '').replace(/`/g, "'");
	console.error(`\n✗ Mensagem de commit fora do padrão: "${primeira}"\n  ${texto}\n`);
	console.error('  Símbolos para commits:');
	for (const s of aceitos('commit')) console.error(`    ${s.simbolo.padEnd(3)} ${s.descricao}`);
	console.error('\n  Exemplo: !~ Corrige o LogonType 9 na tabela de eventos\n');
	process.exit(1);
}
