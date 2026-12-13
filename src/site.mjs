// Dados compartilhados do Cyber Grimoire (configuração, barra lateral e componentes).

export const repositorio = 'https://github.com/Just1cup/cyber-grimoire';

// Cada seção vira um grupo da barra lateral e uma página de índice (/<dir>/).
// O hanja e a cor aparecem na capa das páginas e nos cards da home.
export const secoes = [
	{ dir: 'comece-aqui', label: 'Comece aqui', kanji: '始', cor: 'var(--ouro)',
		descricao: 'Como o grimório funciona, como estudar com ele e o mapa de competências da área.' },
	{ dir: 'fundamentos', label: 'Fundamentos', kanji: '基', cor: 'var(--sys)',
		descricao: 'Redes e protocolos, Windows e Linux para quem defende, Active Directory, Kerberos, NTLM e Entra ID.' },
	{ dir: 'ameacas', label: 'Ameaças e vulnerabilidades', kanji: '脅', cor: 'var(--rubi)',
		descricao: 'CVE, CVSS, EPSS e KEV, MITRE ATT&CK, threat intel, threat hunting e casos reais documentados.' },
	{ dir: 'deteccao', label: 'Ferramentas e detecção', kanji: '探', cor: 'var(--menta)',
		descricao: 'SIEM, EDR, XDR, NDR e SOAR. SPL, KQL, ES|QL, AQL, Sigma e YARA, engenharia de detecção e tuning.' },
	{ dir: 'investigacao', label: 'Investigação e resposta', kanji: '調', cor: 'var(--violeta)',
		descricao: 'Resposta a incidentes (NIST SP 800-61r3), DFIR, análise de malware, vieses cognitivos e relatórios.' },
	{ dir: 'nuvem-automacao', label: 'Nuvem e automação', kanji: '雲', cor: 'var(--sys-forte)',
		descricao: 'Logs de auditoria em AWS, Azure, GCP, M365 e Kubernetes. Python, PowerShell, Bash e regex no dia a dia.' },
	{ dir: 'carreira', label: 'Carreira e prática', kanji: '道', cor: 'var(--ouro)',
		descricao: 'Roadmap, autoavaliação com perguntas e respostas, certificações, estudo contínuo e laboratórios.' },
	{ dir: 'referencia', label: 'Referência', kanji: '典', cor: 'var(--menta)',
		descricao: 'Glossário, referências oficiais, método de atualização e notas de revisão.' },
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
