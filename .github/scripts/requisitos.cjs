// Regras que um PR ou uma issue precisam cumprir para entrar na fila de revisão.
// Usado pelo workflow .github/workflows/requisitos.yml, que roda sempre a partir do
// branch main. Não executa código de PRs: só lê a descrição e a lista de arquivos pela API.

const { SIMBOLOS, validarTitulo, tabela, doSimbolo } = require('./simbolos.cjs');

const URL = /https?:\/\/[^\s)>\]]+/i;
const CONTEUDO = /^src\/content\/docs\/.+\.mdx?$/;

const semComentarios = (texto) => texto.replace(/<!--[\s\S]*?-->/g, '');

// Divide o texto em seções a partir dos títulos Markdown (## ou ###).
function secoes(corpo) {
	const mapa = new Map();
	let atual = null;
	for (const linha of semComentarios(corpo).split(/\r?\n/)) {
		const titulo = linha.match(/^#{2,3}\s+(.+?)\s*$/);
		if (titulo) {
			atual = titulo[1].toLowerCase();
			mapa.set(atual, '');
		} else if (atual) {
			mapa.set(atual, mapa.get(atual) + linha + '\n');
		}
	}
	return mapa;
}

const preenchido = (texto = '') => texto.replace(/_No response_/g, '').trim();
const naoMarcados = (texto = '') =>
	[...texto.matchAll(/^\s*[-*]\s+\[ \]\s+(.+)$/gm)].map((m) => m[1].trim());

function validarPR({ titulo, corpo, arquivos }) {
	const s = secoes(corpo || '');
	const problemas = [];
	const ehConteudo = arquivos.some((a) => CONTEUDO.test(a));
	const t = validarTitulo(titulo, 'pr');
	if (t.problema) problemas.push(t.problema);

	if (!s.has('o que muda') || !s.has('checklist')) {
		problemas.push(
			'A descrição não segue o modelo de PR. Restaure as seções **O que muda**, **Fontes** e **Checklist** (o modelo aparece ao abrir um PR novo).',
		);
	}
	if (s.has('o que muda') && preenchido(s.get('o que muda')).length < 20) {
		problemas.push('Descreva em **O que muda** o que foi alterado e por quê (pelo menos uma frase).');
	}
	if (ehConteudo && !URL.test(s.get('fontes') || '')) {
		problemas.push(
			'Este PR altera conteúdo do grimório, então a seção **Fontes** precisa de pelo menos um link para uma fonte confiável (de preferência primária: documentação oficial, NIST, MITRE, CISA, relatório do caso).',
		);
	}
	const pendentes = naoMarcados(s.get('checklist'));
	if (pendentes.length) {
		problemas.push(
			'Marque todos os itens do **Checklist** (troque `[ ]` por `[x]`). Pendentes:\n' +
				pendentes.map((p) => `  - ${p}`).join('\n'),
		);
	}
	return { ok: problemas.length === 0, problemas, ehConteudo, simbolo: t.simbolo, tituloOk: !t.problema };
}

// Campo principal de cada formulário de issue (título da seção → nome exibido).
const CAMPOS = {
	'o que está errado': 'O que está errado',
	proposta: 'Proposta',
	'o que deve mudar': 'O que deve mudar',
	'o que você sugere': 'O que você sugere',
	'sua dúvida ou proposta': 'Sua dúvida ou proposta',
};

function validarIssue({ titulo, corpo }) {
	const s = secoes(corpo || '');
	const problemas = [];
	const t = validarTitulo(titulo, 'issue');
	if (t.problema) problemas.push(t.problema);

	const campo = Object.keys(CAMPOS).find((c) => s.has(c));
	if (!campo) {
		problemas.push(
			'Abra a issue por um dos formulários (**! Erro**, **~ Novo conteúdo**, **^ Atualização**, **\\* Melhoria no site** ou **? Dúvida**). Eles pedem as informações necessárias para a revisão, incluindo as fontes.',
		);
	} else {
		if (!preenchido(s.get(campo))) problemas.push(`Preencha **${CAMPOS[campo]}**.`);
		if (s.has('fontes')) {
			// Erro no site (bug, link quebrado) não precisa de fonte; erro de conteúdo precisa.
			const ehSite = /site/i.test(s.get('onde está o erro') || '');
			if (!ehSite && !URL.test(s.get('fontes'))) {
				problemas.push(
					'Inclua em **Fontes** pelo menos um link para uma fonte confiável (de preferência primária: documentação oficial, NIST, MITRE, CISA, relatório do caso).',
				);
			}
			if (naoMarcados(s.get('combinados')).length) {
				problemas.push('Confirme os **Combinados** (foco defensivo e nenhum dado sensível).');
			}
		}
	}
	return { ok: problemas.length === 0, problemas, simbolo: t.simbolo, tituloOk: !t.problema };
}

const MARCADOR = '<!-- cyber-grimoire:requisitos -->';

function comentario({ ok, problemas, tituloOk }, tipo, repoUrl, onde) {
	if (ok) {
		return `${MARCADOR}\n✅ **Tudo certo!** ${tipo} segue os combinados e entrou na fila de revisão (\`pronto-para-revisão\`). Ele será estudado e revisado antes de qualquer merge. Obrigado por contribuir!`;
	}
	return [
		MARCADOR,
		`⏳ **Faltam alguns ajustes antes da revisão.** ${tipo} recebeu o rótulo \`aguardando-ajustes\` e só entra na fila de revisão depois que estes pontos forem resolvidos:`,
		'',
		...problemas.map((p) => `- ${p}`),
		'',
		...(tituloOk === false ? ['**Símbolos de identificação** (vão no início do título):', '', tabela(onde), ''] : []),
		`Basta editar o título ou a descrição: a verificação roda de novo sozinha. Os combinados estão no [guia de contribuição](${repoUrl}/blob/main/CONTRIBUTING.md).`,
	].join('\n');
}

const ROTULOS = {
	'pronto-para-revisão': { color: '3dffb5', description: 'Segue os combinados; na fila de revisão' },
	'aguardando-ajustes': { color: 'ffcf5a', description: 'Falta algo dos combinados; ainda não entra na revisão' },
};

// Ponto de entrada do workflow (actions/github-script).
async function executar({ github, context, core }) {
	const { owner, repo } = context.repo;
	const repoUrl = context.payload.repository.html_url;

	// PR: o workflow "Requisitos (gatilho)" terminou para um commit. Achamos o PR aberto
	// cujo head é esse commit (workflow_run.pull_requests vem vazio para PRs de forks).
	let pr = null;
	if (context.eventName === 'workflow_run') {
		const sha = context.payload.workflow_run.head_sha;
		const abertos = await github.paginate(github.rest.pulls.list, { owner, repo, state: 'open', per_page: 100 });
		pr = abertos.find((p) => p.head.sha === sha);
		if (!pr) return core.info(`Nenhum PR aberto com o commit ${sha}.`);
	}
	const item = pr || context.payload.issue;
	if (item.user.type === 'Bot') return core.info('Autor é um bot; ignorando.');
	const numero = item.number;

	let resultado;
	if (pr) {
		const arquivos = await github.paginate(github.rest.pulls.listFiles, { owner, repo, pull_number: numero, per_page: 100 });
		resultado = validarPR({ titulo: pr.title, corpo: pr.body, arquivos: arquivos.map((a) => a.filename) });
	} else {
		resultado = validarIssue({ titulo: item.title, corpo: item.body });
	}
	const onde = pr ? 'pr' : 'issue';

	// Rótulos
	for (const [name, dados] of Object.entries(ROTULOS)) {
		try {
			await github.rest.issues.createLabel({ owner, repo, name, ...dados });
		} catch (e) {
			if (e.status !== 422) throw e;
		}
	}
	const certo = resultado.ok ? 'pronto-para-revisão' : 'aguardando-ajustes';
	const errado = resultado.ok ? 'aguardando-ajustes' : 'pronto-para-revisão';
	try {
		await github.rest.issues.removeLabel({ owner, repo, issue_number: numero, name: errado });
	} catch (e) {
		if (e.status !== 404) throw e;
	}
	await github.rest.issues.addLabels({ owner, repo, issue_number: numero, labels: [certo] });

	// Rótulo de tipo, a partir do símbolo do título (troca o anterior se o título mudou)
	const tipo = resultado.tituloOk ? doSimbolo(resultado.simbolo) : null;
	const atuais = (item.labels || []).map((l) => (typeof l === 'string' ? l : l.name));
	for (const r of atuais) {
		if (SIMBOLOS.some((s) => s.rotulo === r) && r !== tipo?.rotulo) {
			try {
				await github.rest.issues.removeLabel({ owner, repo, issue_number: numero, name: r });
			} catch (e) {
				if (e.status !== 404) throw e;
			}
		}
	}
	if (tipo && !atuais.includes(tipo.rotulo)) {
		try {
			await github.rest.issues.createLabel({ owner, repo, name: tipo.rotulo, color: tipo.cor, description: `${tipo.simbolo} ${tipo.descricao}` });
		} catch (e) {
			if (e.status !== 422) throw e;
		}
		await github.rest.issues.addLabels({ owner, repo, issue_number: numero, labels: [tipo.rotulo] });
	}

	// Comentário único, atualizado a cada execução
	const corpo = comentario(resultado, pr ? 'Este PR' : 'Esta issue', repoUrl, onde);
	const comentarios = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number: numero, per_page: 100 });
	const anterior = comentarios.find((c) => c.user.type === 'Bot' && c.body.includes(MARCADOR));
	if (anterior) {
		if (anterior.body !== corpo) await github.rest.issues.updateComment({ owner, repo, comment_id: anterior.id, body: corpo });
	} else if (!resultado.ok || pr) {
		await github.rest.issues.createComment({ owner, repo, issue_number: numero, body: corpo });
	}

	// Status no commit do PR: é ele que a proteção do main exige antes do merge
	if (pr) {
		await github.rest.repos.createCommitStatus({
			owner,
			repo,
			sha: pr.head.sha,
			context: 'cyber-grimoire/requisitos',
			state: resultado.ok ? 'success' : 'failure',
			description: resultado.ok ? 'Segue os combinados' : `${resultado.problemas.length} ajuste(s) pendente(s): veja o comentário`,
			target_url: `${repoUrl}/pull/${numero}`,
		});
	}

	core.info(`#${numero}: ${certo}`);
	if (!resultado.ok) core.setFailed(resultado.problemas.join('\n'));
}

module.exports = { validarPR, validarIssue, comentario, executar, MARCADOR };
