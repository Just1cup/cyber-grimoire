// Dados compartilhados do Cyber Grimoire (configuração, barra lateral e componentes).

export const repositorio = 'https://github.com/Just1cup/cyber-grimoire';

// Cada seção vira um grupo da barra lateral e uma página de índice (/<dir>/).
// O hanja e a cor aparecem na capa das páginas e nos cards da home.
export const secoes = [
	{ dir: 'comece-aqui', label: 'Comece aqui', kanji: '始', cor: 'var(--ouro)',
		descricao: 'Como o grimório funciona, a trilha de estudo, a empresa fictícia que acompanha o livro e o jeito de pensar de quem investiga.' },
	{ dir: 'computacao', label: 'Computação', kanji: '機', cor: 'var(--sys)',
		descricao: 'O que acontece dentro de um computador: bits e bytes, processos, memória, arquivos, sistemas operacionais e como os dados são representados.' },
	{ dir: 'redes', label: 'Redes', kanji: '網', cor: 'var(--violeta)',
		descricao: 'Como computadores conversam: endereços, portas, protocolos e camadas, o caminho de uma requisição, a análise de pacotes e a segurança da rede.' },
	{ dir: 'fundamentos', label: 'Sistemas e identidade', kanji: '基', cor: 'var(--menta)',
		descricao: 'Identidade, autenticação e criptografia, e como Windows, Linux e o Active Directory funcionam por dentro, explicados para quem defende.' },
	{ dir: 'logs', label: 'Logs e telemetria', kanji: '録', cor: 'var(--sys-forte)',
		descricao: 'O que é um log, como ler cada campo, o que um registro prova e o que não prova, e como eventos viram alertas num SIEM.' },
	{ dir: 'ameacas', label: 'Ameaças e vulnerabilidades', kanji: '脅', cor: 'var(--rubi)',
		descricao: 'Como ataques acontecem, o que são vulnerabilidades, como estudar quem ataca, caçar ameaças e aprender com casos reais.' },
	{ dir: 'deteccao', label: 'Ferramentas e detecção', kanji: '探', cor: 'var(--menta)',
		descricao: 'As ferramentas de um SOC (SIEM, EDR, XDR, NDR), as linguagens para buscar nos logs e como criar regras que geram alertas.' },
	{ dir: 'investigacao', label: 'Investigação e resposta', kanji: '調', cor: 'var(--violeta)',
		descricao: 'O que fazer quando um alerta vira incidente: método de investigação, raciocínio crítico, análise de malware, forense e relatórios.' },
	{ dir: 'nuvem-automacao', label: 'Nuvem e automação', kanji: '雲', cor: 'var(--sys-forte)',
		descricao: 'Programação do zero para analistas, scripts que automatizam o trabalho e onde ficam os registros na AWS, no Azure, no Google Cloud e no Microsoft 365.' },
	{ dir: 'carreira', label: 'Carreira e prática', kanji: '道', cor: 'var(--ouro)',
		descricao: 'Plano de estudo, os níveis de um SOC, autoavaliação, laboratórios para praticar e onde continuar aprendendo.' },
	{ dir: 'referencia', label: 'Referência', kanji: '典', cor: 'var(--sys)',
		descricao: 'Glossário de siglas, fontes oficiais, como mantemos o conteúdo atualizado e o histórico de correções.' },
];

// Atalhos da "Consulta rápida" da home: o que mais se procura no dia a dia.
export const consultaRapida = [
	{ rotulo: 'Event IDs e LogonType', href: '/fundamentos/windows/#eventos-de-segurança-que-todo-analista-precisa-reconhecer' },
	{ rotulo: 'Sysmon', href: '/fundamentos/windows/#sysmon-mais-olhos-no-windows' },
	{ rotulo: 'Portas e protocolos', href: '/redes/modelos-e-protocolos/#resumo-protocolos-portas-e-camadas' },
	{ rotulo: 'Filtros do Wireshark', href: '/redes/pacotes-e-trafego/#degrau-6-filtros-básicos' },
	{ rotulo: 'Kerberos', href: '/fundamentos/active-directory/#kerberos' },
	{ rotulo: 'Abusos do AD', href: '/fundamentos/active-directory/#abusos-comuns-e-como-detectá-los' },
	{ rotulo: 'SPL', href: '/deteccao/linguagens-de-consulta/#spl-splunk' },
	{ rotulo: 'KQL', href: '/deteccao/linguagens-de-consulta/#kql-kusto-query-language-microsoft-sentinel--defender-xdr' },
	{ rotulo: 'ES|QL', href: '/deteccao/linguagens-de-consulta/#esql-elastic' },
	{ rotulo: 'Sigma', href: '/deteccao/linguagens-de-consulta/#sigma' },
	{ rotulo: 'YARA', href: '/deteccao/linguagens-de-consulta/#yara' },
	{ rotulo: 'Glossário', href: '/referencia/glossario/' },
];
