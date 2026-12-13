// Dados compartilhados do Cyber Grimoire (configuração, barra lateral e componentes).

export const repositorio = 'https://github.com/Just1cup/cyber-grimoire';

// Cada seção vira um grupo da barra lateral e uma página de índice (/<dir>/).
// O hanja e a cor aparecem na capa das páginas e nos cards da home.
export const secoes = [
	{ dir: 'comece-aqui', label: 'Comece aqui', kanji: '始', cor: 'var(--ouro)',
		descricao: 'Como o grimório funciona, como estudar com ele e o que se espera de quem trabalha num SOC.' },
	{ dir: 'fundamentos', label: 'Fundamentos', kanji: '基', cor: 'var(--sys)',
		descricao: 'A base de tudo: como redes, Windows, Linux e o Active Directory funcionam por dentro, explicados para quem defende.' },
	{ dir: 'ameacas', label: 'Ameaças e vulnerabilidades', kanji: '脅', cor: 'var(--rubi)',
		descricao: 'Quem ataca, como ataca e por onde entra: vulnerabilidades, inteligência de ameaças, caça a ameaças e casos reais.' },
	{ dir: 'deteccao', label: 'Ferramentas e detecção', kanji: '探', cor: 'var(--menta)',
		descricao: 'As ferramentas de um SOC (SIEM, EDR, XDR e outras), as linguagens para buscar nos logs e como criar regras que geram alertas.' },
	{ dir: 'investigacao', label: 'Investigação e resposta', kanji: '調', cor: 'var(--violeta)',
		descricao: 'O que fazer quando um alerta vira incidente: método de investigação, análise de malware, raciocínio crítico e relatórios.' },
	{ dir: 'nuvem-automacao', label: 'Nuvem e automação', kanji: '雲', cor: 'var(--sys-forte)',
		descricao: 'Onde ficam os registros na AWS, no Azure, no Google Cloud e no Microsoft 365, e scripts para automatizar o trabalho.' },
	{ dir: 'carreira', label: 'Carreira e prática', kanji: '道', cor: 'var(--ouro)',
		descricao: 'Plano de estudo, autoavaliação, certificações, onde continuar aprendendo e laboratórios para praticar.' },
	{ dir: 'referencia', label: 'Referência', kanji: '典', cor: 'var(--menta)',
		descricao: 'Glossário de siglas, fontes oficiais, como mantemos o conteúdo atualizado e o histórico de correções.' },
];

// Atalhos da "Consulta rápida" da home: o que mais se procura no dia a dia.
export const consultaRapida = [
	{ rotulo: 'Event IDs e LogonType', href: '/fundamentos/windows/#eventos-de-segurança-que-todo-analista-precisa-reconhecer' },
	{ rotulo: 'Sysmon', href: '/fundamentos/windows/#sysmon' },
	{ rotulo: 'Portas e protocolos', href: '/fundamentos/redes-e-protocolos/#modelos-osi-e-tcpip' },
	{ rotulo: 'Filtros do Wireshark', href: '/fundamentos/redes-e-protocolos/#análise-de-pacotes' },
	{ rotulo: 'Kerberos', href: '/fundamentos/active-directory/#kerberos' },
	{ rotulo: 'Abusos do AD', href: '/fundamentos/active-directory/#abusos-comuns-e-como-detectá-los' },
	{ rotulo: 'SPL', href: '/deteccao/linguagens-de-consulta/#spl-splunk' },
	{ rotulo: 'KQL', href: '/deteccao/linguagens-de-consulta/#kql-kusto-query-language-microsoft-sentinel--defender-xdr' },
	{ rotulo: 'ES|QL', href: '/deteccao/linguagens-de-consulta/#esql-elastic' },
	{ rotulo: 'Sigma', href: '/deteccao/linguagens-de-consulta/#sigma' },
	{ rotulo: 'YARA', href: '/deteccao/linguagens-de-consulta/#yara' },
	{ rotulo: 'Glossário', href: '/referencia/glossario/' },
];
