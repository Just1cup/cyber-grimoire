// Símbolos de identificação: o título de toda issue, PR e commit começa com um deles,
// seguido de espaço. Inspirado no Conventional Commits (fix:, feat:, docs:...), com
// símbolos curtos no lugar das palavras. Fonte única usada pela verificação de PRs e
// issues (requisitos.cjs), pelo hook de commit (scripts/validar-commit.mjs) e pelos
// rótulos automáticos.
//
// Formato:  <símbolo> [escopo opcional] descrição   (espaço após o símbolo recomendado)
// Exemplos: !~ Corrige o LogonType 9 na tabela de eventos
//           ~ [deteccao] Adiciona exemplos de ES|QL para beaconing

const TODOS = ['issue', 'pr', 'commit'];

// A ordem importa: "!~" precisa ser testado antes de "!".
const SIMBOLOS = [
	{ simbolo: '!~', nome: 'Correção', rotulo: 'correção', cor: '3dffb5', convencional: 'fix', em: ['pr', 'commit'],
		descricao: 'Corrige um erro, bug ou informação incorreta' },
	{ simbolo: '!', nome: 'Erro', rotulo: 'erro', cor: 'ff3b5c', convencional: 'bug report', em: ['issue'],
		descricao: 'Relata um erro, bug ou informação incorreta' },
	{ simbolo: '~', nome: 'Inclusão', rotulo: 'conteúdo', cor: '4cc9ff', convencional: 'feat', em: TODOS,
		descricao: 'Pede ou inclui conteúdo novo' },
	{ simbolo: '^', nome: 'Atualização', rotulo: 'atualização', cor: '9fe6ff', convencional: 'docs / refactor', em: TODOS,
		descricao: 'Atualiza ou melhora conteúdo existente (algo mudou, texto mais claro, exemplo melhor)' },
	{ simbolo: '-', nome: 'Remoção', rotulo: 'remoção', cor: 'c3cde8', convencional: 'remove', em: TODOS,
		descricao: 'Remove conteúdo obsoleto, duplicado ou fora do escopo' },
	{ simbolo: '*', nome: 'Site', rotulo: 'site', cor: '8b6cff', convencional: 'style / feat(ui)', em: TODOS,
		descricao: 'Visual, layout, componentes ou funcionalidades do site' },
	{ simbolo: '$', nome: 'Infra', rotulo: 'ci-cd', cor: 'ffcf5a', convencional: 'ci / build / chore', em: TODOS,
		descricao: 'Build, CI/CD, dependências ou configuração' },
	{ simbolo: '<', nome: 'Reversão', rotulo: 'reversão', cor: 'ff8fa3', convencional: 'revert', em: ['pr', 'commit'],
		descricao: 'Desfaz uma mudança anterior' },
	{ simbolo: '?', nome: 'Dúvida', rotulo: 'dúvida', cor: 'd876e3', convencional: 'question', em: ['issue'],
		descricao: 'Dúvida, discussão ou proposta' },
];

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const FORMATO = new RegExp(`^(${SIMBOLOS.map((s) => escapar(s.simbolo)).join('|')}) ?(\\[[^\\]]+\\] ?)?(.*)$`);

const NOMES = { issue: 'issues', pr: 'PRs', commit: 'commits' };
const EXEMPLOS = { issue: '! LogonType 9 descrito como RDP', pr: '!~ Corrige o LogonType 9', commit: '!~ Corrige o LogonType 9' };

// Dicas para os enganos mais prováveis.
const DICAS = {
	'pr:!': 'O `!` serve para **relatar** um erro numa issue. No PR que corrige, use `!~`.',
	'commit:!': 'O `!` serve para **relatar** um erro numa issue. No commit que corrige, use `!~`.',
	'issue:!~': 'O `!~` marca o PR ou commit que **corrige**. Para relatar o erro, use `!`.',
	'issue:<': 'O `<` marca o PR ou commit que **desfaz** uma mudança. Numa issue, use `!` para relatar o problema.',
	'pr:?': 'O `?` é só para issues. Num PR, escolha o símbolo do tipo de mudança.',
	'commit:?': 'O `?` é só para issues. Num commit, escolha o símbolo do tipo de mudança.',
};

const doSimbolo = (simbolo) => SIMBOLOS.find((s) => s.simbolo === simbolo);
const aceitos = (onde) => SIMBOLOS.filter((s) => s.em.includes(onde));

// Retorna { simbolo, problema }: problema é null quando o título está certo.
function validarTitulo(titulo, onde) {
	const m = (titulo || '').trim().match(FORMATO);
	const lista = aceitos(onde).map((s) => `\`${s.simbolo}\``).join(' ');
	if (!m) {
		return {
			simbolo: null,
			problema: `O título precisa começar com um símbolo de identificação seguido de espaço, por exemplo \`${EXEMPLOS[onde]}\`. Símbolos aceitos em ${NOMES[onde]}: ${lista}.`,
		};
	}
	const [, simbolo, , descricao] = m;
	if (!doSimbolo(simbolo).em.includes(onde)) {
		return {
			simbolo,
			problema: DICAS[`${onde}:${simbolo}`] || `O símbolo \`${simbolo}\` não é usado em ${NOMES[onde]}. Aceitos: ${lista}.`,
		};
	}
	if (descricao.trim().length < 5) {
		return { simbolo, problema: 'Depois do símbolo, descreva a mudança em poucas palavras (ex.: `^ Atualiza nomes do Microsoft Sentinel`).' };
	}
	return { simbolo, problema: null };
}

// Tabela Markdown com os símbolos aceitos num tipo de item (para comentários).
function tabela(onde) {
	return [
		'| Símbolo | Significado |',
		'|---|---|',
		...aceitos(onde).map((s) => `| \`${s.simbolo}\` | ${s.descricao} |`),
	].join('\n');
}

module.exports = { SIMBOLOS, validarTitulo, tabela, doSimbolo, aceitos };
