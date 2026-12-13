// Plugin do processador Sätteri: agrupa cada <h2> e o conteúdo até o próximo <h2>
// num <section class="painel">, para que as páginas sejam lidas como os quadros
// verticais de um webtoon.

export const ehH2 = (no) =>
	no.type === 'element' &&
	(no.tagName === 'h2' ||
		(no.tagName === 'div' && [].concat(no.properties?.className ?? []).includes('level-h2')));

export const paineis = {
	name: 'cyber-grimoire-paineis',
	after(raiz, ctx) {
		// A página inicial tem layout próprio.
		if (ctx.fileURL?.pathname.endsWith('/src/content/docs/index.mdx')) return;
		if (!raiz.children.some(ehH2)) return;

		const filhos = [];
		let painel = null;
		for (const no of raiz.children) {
			if (ehH2(no)) {
				painel = { type: 'element', tagName: 'section', properties: { className: ['painel'] }, children: [no] };
				filhos.push(painel);
			} else if (painel) {
				painel.children.push(no);
			} else {
				filhos.push(no);
			}
		}
		ctx.replaceNode(raiz, { type: 'root', children: filhos });
	},
};
