// Regras que um PR ou uma issue precisam cumprir para entrar na fila de revisão.
// Usado pelo workflow .github/workflows/requisitos.yml. Não executa código de PRs:
// só lê o texto da descrição e a lista de arquivos alterados.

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

function validarPR({ corpo, arquivos }) {
	const s = secoes(corpo || '');
	const problemas = [];
	const ehConteudo = arquivos.some((a) => CONTEUDO.test(a));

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
			'Este PR altera conteúdo do acervo, então a seção **Fontes** precisa de pelo menos um link para uma fonte confiável (de preferência primária: documentação oficial, NIST, MITRE, CISA, relatório do caso).',
		);
	}
	const pendentes = naoMarcados(s.get('checklist'));
	if (pendentes.length) {
		problemas.push(
			'Marque todos os itens do **Checklist** (troque `[ ]` por `[x]`). Pendentes:\n' +
				pendentes.map((p) => `  - ${p}`).join('\n'),
		);
	}
	return { ok: problemas.length === 0, problemas, ehConteudo };
}

function validarIssue({ corpo }) {
	const s = secoes(corpo || '');
	const problemas = [];

	if (s.has('fontes')) {
		// Formulário "Conteúdo"
		if (!preenchido(s.get('o que deve mudar'))) problemas.push('Descreva **o que deve mudar**.');
		if (!URL.test(s.get('fontes'))) {
			problemas.push(
				'Inclua em **Fontes** pelo menos um link para uma fonte confiável (de preferência primária: documentação oficial, NIST, MITRE, CISA, relatório do caso).',
			);
		}
		if (naoMarcados(s.get('combinados')).length) {
			problemas.push('Confirme os **Combinados** (foco defensivo e nenhum dado sensível).');
		}
	} else if (s.has('o que acontece')) {
		// Formulário "Problema no site"
		if (!preenchido(s.get('o que acontece'))) problemas.push('Descreva **o que acontece**.');
	} else {
		problemas.push(
			'Abra a issue por um dos formulários (**Conteúdo** ou **Problema no site**). Eles pedem as informações necessárias para a revisão, incluindo as fontes.',
		);
	}
	return { ok: problemas.length === 0, problemas };
}

const MARCADOR = '<!-- cyber-grimoire:requisitos -->';

function comentario({ ok, problemas }, tipo, repoUrl) {
	if (ok) {
		return `${MARCADOR}\n✅ **Tudo certo!** ${tipo} segue os combinados e entrou na fila de revisão (\`pronto-para-revisão\`). Ele será estudado e revisado antes de qualquer merge. Obrigado por contribuir!`;
	}
	return [
		MARCADOR,
		`⏳ **Faltam alguns ajustes antes da revisão.** ${tipo} recebeu o rótulo \`aguardando-ajustes\` e só entra na fila de revisão depois que estes pontos forem resolvidos:`,
		'',
		...problemas.map((p) => `- ${p}`),
		'',
		`Basta editar a descrição: a verificação roda de novo sozinha. Os combinados estão no [guia de contribuição](${repoUrl}/blob/main/CONTRIBUTING.md).`,
	].join('\n');
}

module.exports = { validarPR, validarIssue, comentario, MARCADOR };
