// Dados da autoavaliação de prontidão (carreira/autoavaliacao): as competências da matriz
// N1 vs N2 e as perguntas de verificação, com alternativas, resposta comentada e capítulo
// para revisar. Trechos entre crases viram <code> na página.

export interface Competencia {
	id: string;
	nome: string;
	iniciante: string;
	n1: string;
	n2: string;
	revisar: { titulo: string; href: string };
}

export interface Pergunta {
	id: string;
	rotulo: string;
	enunciado: string;
	opcoes: string[];
	correta: number;
	comentario: string;
	revisar: { titulo: string; href: string };
}

export const ESCALA = [
	{ nota: 0, nome: 'Nunca vi' },
	{ nota: 1, nome: 'Conheço o termo' },
	{ nota: 2, nome: 'Entendo o conceito' },
	{ nota: 3, nome: 'Aplico com apoio' },
	{ nota: 4, nome: 'Aplico com autonomia' },
	{ nota: 5, nome: 'Ensino e melhoro o processo' },
];

export const COMPETENCIAS: Competencia[] = [
	{
		id: 'triagem',
		nome: 'Monitoramento e triagem',
		iniciante: 'Explica a diferença entre evento, alerta e incidente e lê um alerta sem tirar conclusões além dos dados.',
		n1: 'Interpreta alertas pré-definidos e aplica o playbook.',
		n2: 'Cria e ajusta regras, define limiares e critérios de severidade.',
		revisar: { titulo: 'Do log ao alerta', href: '/logs/do-log-ao-alerta/' },
	},
	{
		id: 'logs',
		nome: 'Análise de logs',
		iniciante: 'Desmonta um log campo a campo, reconstrói o evento em palavras e diz o que ele prova e o que não prova.',
		n1: 'Busca indicadores simples (IP, hash, usuário, domínio).',
		n2: 'Correlaciona várias fontes e reconstrói a sequência de TTPs do atacante.',
		revisar: { titulo: 'Logs, eventos e telemetria', href: '/logs/logs-e-telemetria/' },
	},
	{
		id: 'redes',
		nome: 'Redes e protocolos',
		iniciante: 'Explica endereço IP, porta, DNS, o handshake TCP e o caminho de uma requisição até um site.',
		n1: 'Conhece IP, TCP/UDP, DNS e HTTP no nível básico.',
		n2: 'Analisa tráfego em detalhe (PCAP, Zeek, TLS/SNI, JA3/JA4), reconhece C2 e exfiltração.',
		revisar: { titulo: 'Redes do zero', href: '/redes/redes-do-zero/' },
	},
	{
		id: 'so',
		nome: 'Sistemas operacionais',
		iniciante: 'Usa a linha de comando do Windows e do Linux, entende processos, permissões e onde ficam os logs.',
		n1: 'Lê alertas de EDR e conhece o básico de Windows e Linux.',
		n2: 'Domina artefatos do Windows (eventos, registro, Sysmon) e do Linux.',
		revisar: { titulo: 'Sistemas operacionais', href: '/computacao/sistemas-operacionais/' },
	},
	{
		id: 'identidade',
		nome: 'Identidade',
		iniciante: 'Explica autenticação, autorização, MFA e o básico de Kerberos e do Active Directory.',
		n1: 'Reconhece eventos de logon e falha de autenticação.',
		n2: 'Investiga abusos de Kerberos (Kerberoasting, Golden/Silver Ticket), DCSync, AD CS e Entra ID.',
		revisar: { titulo: 'Identidade e autenticação', href: '/fundamentos/identidade-e-autenticacao/' },
	},
	{
		id: 'vulnerabilidades',
		nome: 'Vulnerabilidades',
		iniciante: 'Explica vulnerabilidade, exploit, CVE e CVSS, e por que CVSS não é risco.',
		n1: 'Usa CVSS e o boletim do fornecedor para priorizar.',
		n2: 'Combina CVSS, EPSS e KEV com o contexto do ativo e cria detecções para exploração.',
		revisar: { titulo: 'Vulnerabilidades e classes de falhas', href: '/ameacas/vulnerabilidades/' },
	},
	{
		id: 'ferramentas',
		nome: 'Ferramentas do SOC',
		iniciante: 'Sabe o que fazem SIEM, EDR, NDR e SOAR, e o que cada um enxerga.',
		n1: 'Opera SIEM e EDR conforme a rotina.',
		n2: 'Integra novas fontes de log, constrói dashboards e consultas avançadas.',
		revisar: { titulo: 'SIEM, EDR, XDR, NDR, SOAR e UEBA', href: '/deteccao/panorama/' },
	},
	{
		id: 'deteccao',
		nome: 'Detecção',
		iniciante: 'Lê uma consulta simples linha por linha e entende falso positivo e falso negativo.',
		n1: 'Aplica regras Sigma e consultas existentes.',
		n2: 'Escreve detecções (SPL, KQL, ES|QL, AQL, Sigma), testa e mede falsos positivos.',
		revisar: { titulo: 'Engenharia de detecção e tuning', href: '/deteccao/engenharia-de-deteccao/' },
	},
	{
		id: 'hunting',
		nome: 'Hunting e CTI',
		iniciante: 'Conhece o ATT&CK e a Pirâmide da Dor; sabe consultar um indicador em fontes públicas sem expor dados.',
		n1: 'Verifica IOCs recebidos.',
		n2: 'Conduz caçadas baseadas em hipóteses, mapeadas em ATT&CK, e transforma achados em detecções.',
		revisar: { titulo: 'Threat intelligence e threat hunting', href: '/ameacas/threat-intel-e-hunting/' },
	},
	{
		id: 'dfir',
		nome: 'Malware e DFIR',
		iniciante: 'Sabe por que não executar arquivos suspeitos, o que é um hash e o que é a ordem de volatilidade.',
		n1: 'Identifica malware comum pelo EDR.',
		n2: 'Faz análise estática e dinâmica básica, coleta evidências e monta linhas do tempo.',
		revisar: { titulo: 'Análise de malware e DFIR', href: '/investigacao/malware-e-dfir/' },
	},
	{
		id: 'nuvem',
		nome: 'Nuvem',
		iniciante: 'Explica responsabilidade compartilhada e plano de controle e de dados.',
		n1: 'Acompanha alertas de serviços de nuvem.',
		n2: 'Investiga CloudTrail, Activity Log, Entra ID e audit logs de Kubernetes.',
		revisar: { titulo: 'Segurança em nuvem', href: '/nuvem-automacao/nuvem/' },
	},
	{
		id: 'automacao',
		nome: 'Automação',
		iniciante: 'Escreve um script curto em Bash ou Python que lê um arquivo e conta algo.',
		n1: 'Executa scripts prontos.',
		n2: 'Escreve automações (APIs de EDR/SIEM, parsers, enriquecimento de IOC).',
		revisar: { titulo: 'Automação no SOC', href: '/nuvem-automacao/automacao/' },
	},
	{
		id: 'raciocinio',
		nome: 'Raciocínio investigativo',
		iniciante: 'Separa observação, hipótese, evidência e conclusão.',
		n1: 'Considera mais de uma explicação antes de fechar um alerta.',
		n2: 'Usa técnicas estruturadas (ACH), declara o nível de confiança e as lacunas.',
		revisar: { titulo: 'Raciocínio analítico e vieses', href: '/investigacao/raciocinio-e-vieses/' },
	},
	{
		id: 'comunicacao',
		nome: 'Comunicação',
		iniciante: 'Escreve um resumo claro, separando fato de inferência.',
		n1: 'Registra o caso seguindo o template.',
		n2: 'Escreve relatórios técnicos e executivos e comunica risco à gestão.',
		revisar: { titulo: 'Comunicação e relatórios técnicos', href: '/investigacao/relatorios/' },
	},
];

const AD = { titulo: 'Active Directory e identidade', href: '/fundamentos/active-directory/' };

export const BLOCOS: { id: string; titulo: string; para: string; perguntas: Pergunta[] }[] = [
	{
		id: 'base',
		titulo: 'Perguntas de verificação: base',
		para: 'Para quem está terminando as Partes II a V.',
		perguntas: [
			{
				id: 'base-a',
				rotulo: 'A',
				enunciado: 'O que este registro prova, e o que não prova? `Dec 13 10:32:45 FW01 action=deny src=10.20.10.42 dst=203.0.113.10 sport=52143 dport=443 proto=TCP`',
				opcoes: [
					'Que a estação `10.20.10.42` está infectada e tentou falar com um servidor de comando e controle.',
					'Que o `FW01` bloqueou uma conexão TCP de saída para `203.0.113.10:443`; não prova intrusão nem diz quem ou qual programa tentou.',
					'Que o servidor `203.0.113.10` atacou a rede da empresa pela porta 443 e foi barrado.',
					'Que a pessoa da estação acessou um site proibido e precisa ser advertida.',
				],
				correta: 1,
				comentario:
					'Prova que o firewall `FW01` bloqueou uma tentativa de conexão TCP de saída, do IP interno `10.20.10.42` para o IP externo `203.0.113.10`, na porta 443, às 10h32min45s no fuso do equipamento. Não prova intrusão, infecção, que o destino é malicioso, qual pessoa ou programa fez a tentativa, nem que não houve outro caminho permitido.',
				revisar: { titulo: 'Logs, eventos e telemetria', href: '/logs/logs-e-telemetria/#desmontando-um-log-de-firewall' },
			},
			{
				id: 'base-b',
				rotulo: 'B',
				enunciado: 'Qual a diferença entre TCP e UDP, e por que o DNS usa principalmente UDP?',
				opcoes: [
					'O TCP é mais rápido e o UDP é mais seguro; o DNS usa UDP por segurança.',
					'O UDP cifra os dados e o TCP não; o DNS usa UDP para manter as consultas em sigilo.',
					'O TCP abre conexão e garante entrega e ordem; o UDP não. Consultas DNS são pequenas, e repetir uma pergunta custa menos que abrir uma conexão.',
					'Não há diferença prática; o DNS usa UDP só por tradição.',
				],
				correta: 2,
				comentario:
					'O TCP estabelece uma conexão (handshake), garante a entrega e a ordem e retransmite o que se perde; o UDP envia datagramas sem conexão e sem garantia. O DNS usa UDP porque as consultas são pequenas e rápidas: abrir uma conexão para cada pergunta custaria mais do que repetir a pergunta se a resposta não chegar. Respostas grandes e transferências de zona usam TCP.',
				revisar: { titulo: 'Modelos de camadas e protocolos', href: '/redes/modelos-e-protocolos/' },
			},
			{
				id: 'base-c',
				rotulo: 'C',
				enunciado: 'Base64 é criptografia?',
				opcoes: [
					'Sim: é uma cifra simétrica com uma chave fixa conhecida.',
					'Não: é uma codificação, e qualquer pessoa decodifica sem chave.',
					'Sim, mas fraca, porque a chave tem só 64 bits.',
					'Não: é um hash, e por isso não dá para voltar ao original.',
				],
				correta: 1,
				comentario:
					'Não. É uma **codificação**: transforma bytes em texto usando 64 caracteres, e qualquer pessoa decodifica sem chave. Atacantes a usam para esconder comandos de olhares rápidos e de filtros simples, não para protegê-los.',
				revisar: { titulo: 'Dados, codificação e hashes', href: '/computacao/dados-e-codificacao/' },
			},
			{
				id: 'base-d',
				rotulo: 'D',
				enunciado: 'O que significa um evento 4624 com LogonType 10?',
				opcoes: [
					'Um login interativo, feito no teclado da própria máquina.',
					'Um login de rede, como o acesso a uma pasta compartilhada.',
					'Uma falha de login por senha errada.',
					'Um login bem-sucedido por Área de Trabalho Remota (RDP).',
				],
				correta: 3,
				comentario:
					'Um login bem-sucedido por Área de Trabalho Remota (RDP). O tipo 3 seria um login de rede (acesso a uma pasta compartilhada, por exemplo), e o tipo 2, um login interativo no teclado da máquina. Falhas de login geram o evento 4625.',
				revisar: { titulo: 'Windows para defensores', href: '/fundamentos/windows/' },
			},
			{
				id: 'base-e',
				rotulo: 'E',
				enunciado: 'Um alerta é o mesmo que um incidente?',
				opcoes: [
					'Não: o alerta é uma notificação de uma regra; incidente é o que de fato compromete, ou ameaça de forma iminente, a segurança.',
					'Sim: todo alerta é um incidente até que se prove o contrário.',
					'Sim, quando o alerta tem severidade alta ou crítica.',
					'Não: incidente é só o que precisa ser comunicado à ANPD.',
				],
				correta: 0,
				comentario:
					'Não. Um alerta é uma notificação gerada por uma regra; a maioria, depois de analisada, revela atividade legítima ou erro da regra. Um incidente é uma ocorrência que de fato compromete, ou ameaça de forma iminente, a confidencialidade, a integridade ou a disponibilidade.',
				revisar: { titulo: 'Logs, eventos e telemetria', href: '/logs/logs-e-telemetria/#evento-alerta-e-incidente' },
			},
			{
				id: 'base-f',
				rotulo: 'F',
				enunciado: 'Por que, antes de montar uma linha do tempo com várias fontes, é preciso converter todos os horários para UTC?',
				opcoes: [
					'Porque o SIEM só aceita horários em UTC.',
					'Porque o UTC é mais preciso que o horário local.',
					'Porque cada fonte pode registrar num fuso diferente; sem converter, os eventos ficam fora de ordem.',
					'Porque a LGPD exige registros em UTC.',
				],
				correta: 2,
				comentario:
					'Porque cada fonte pode registrar num fuso diferente, e a mesma hora escrita em fusos diferentes representa instantes diferentes. Sem conversão, eventos aparecem fora de ordem, às vezes com a consequência antes da causa.',
				revisar: { titulo: 'Do log ao alerta', href: '/logs/do-log-ao-alerta/#montar-uma-linha-do-tempo' },
			},
		],
	},
	{
		id: 'soc',
		titulo: 'Perguntas de verificação: SOC',
		para: 'Para quem já terminou as Partes VI a IX ou trabalha como N1.',
		perguntas: [
			{
				id: 'soc-1',
				rotulo: '1',
				enunciado: 'O que é um Golden Ticket e por que redefinir a senha da `krbtgt` uma vez não basta?',
				opcoes: [
					'Um ticket de serviço forjado com o hash de uma conta de serviço; basta trocar a senha dessa conta.',
					'Um TGT forjado com o hash da `krbtgt`; o AD aceita a senha atual e a anterior, então é preciso redefinir duas vezes.',
					'Um ticket roubado da memória de um administrador; basta o administrador fazer logoff.',
					'Um ticket que dá acesso direto ao DC; basta reiniciar o controlador de domínio.',
				],
				correta: 1,
				comentario:
					'É um TGT forjado com o hash da conta `krbtgt`, que permite se passar por qualquer usuário do domínio. O AD guarda a senha atual e a anterior da `krbtgt` para validar tickets, então é preciso redefinir **duas vezes**, respeitando o intervalo de replicação e o tempo de vida dos tickets entre as redefinições, para invalidar o hash comprometido. (O ticket de serviço forjado é o Silver Ticket.)',
				revisar: AD,
			},
			{
				id: 'soc-2',
				rotulo: '2',
				enunciado: 'Você vê muitos eventos 4769 com TicketEncryptionType 0x17 vindos de uma única conta, para SPNs diferentes. O que suspeita?',
				opcoes: [
					'Password spraying; os eventos de falha 4625 confirmam.',
					'Golden Ticket; é preciso redefinir a `krbtgt` imediatamente.',
					'Comportamento normal do Kerberos; não há o que verificar.',
					'Kerberoasting; verifico se a conta e o host são esperados, que ferramenta rodou e quais contas de serviço foram alvo.',
				],
				correta: 3,
				comentario:
					'Kerberoasting (T1558.003). Verifique: a conta e o host de origem são esperados? Há uma ferramenta conhecida (Rubeus, Impacket) em execução nesse host? Quais contas de serviço tiveram tickets pedidos (algumas são privilegiadas)? Houve logon dessas contas depois, a partir de origens incomuns? Mitigações: senhas longas (ou gMSA) nas contas de serviço e remoção do RC4.',
				revisar: AD,
			},
			{
				id: 'soc-3',
				rotulo: '3',
				enunciado: 'Por que uma CVE com CVSS 9.8 pode ser menos urgente que uma com CVSS 7.5?',
				opcoes: [
					'Porque o CVSS mede severidade técnica, não risco: a de 7.5 pode estar sendo explorada e afetar um ativo exposto.',
					'Não pode: a maior nota sempre vem primeiro.',
					'Porque notas acima de 9 costumam ser exageradas pelos fabricantes.',
					'Porque a CVE mais recente sempre tem prioridade.',
				],
				correta: 0,
				comentario:
					'Porque CVSS mede severidade técnica, não risco. A de 7.5 pode estar no catálogo KEV (exploração ativa), ter EPSS alto e afetar um ativo exposto à internet, enquanto a de 9.8 pode afetar um componente que não existe no ambiente, ou só é alcançável por rede interna segmentada.',
				revisar: { titulo: 'Vulnerabilidades e classes de falhas', href: '/ameacas/vulnerabilidades/' },
			},
			{
				id: 'soc-4',
				rotulo: '4',
				enunciado: 'Um alerta mostra `${jndi:ldap://...}` no log de acesso de um servidor web. O servidor foi comprometido?',
				opcoes: [
					'Sim: o payload no log prova que o código foi executado.',
					'Sim, se o servidor respondeu com status 200.',
					'Não necessariamente: prova uma tentativa de Log4Shell; é preciso procurar as consequências.',
					'Não: o Log4Shell só afeta servidores Windows.',
				],
				correta: 2,
				comentario:
					'Não necessariamente: isso prova uma tentativa de Log4Shell. Para afirmar comprometimento, procure consequências: o servidor usa Log4j vulnerável? Houve conexão de saída (LDAP/RMI/DNS) para o destino do payload? O processo Java gerou processos filhos inesperados? Surgiram arquivos ou contas novas?',
				revisar: { titulo: 'Casos reais documentados', href: '/ameacas/casos-reais/' },
			},
			{
				id: 'soc-5',
				rotulo: '5',
				enunciado: 'Qual a diferença entre a KQL do Microsoft Sentinel e a KQL do Kibana?',
				opcoes: [
					'São a mesma linguagem; o Kibana implementa a da Microsoft.',
					'São linguagens diferentes com a mesma sigla: a do Sentinel é completa, com pipes e agregações; a do Kibana é só filtro.',
					'A do Kibana é a completa; a do Sentinel só filtra.',
					'Só muda a forma de escrever datas.',
				],
				correta: 1,
				comentario:
					'São linguagens diferentes com a mesma sigla. Kusto Query Language (Microsoft) é uma linguagem completa de pipes, com filtros, agregações e joins. Kibana Query Language (Elastic) é apenas uma sintaxe de filtro. No Elastic, agregações são feitas com ES|QL, e sequências com EQL.',
				revisar: { titulo: 'Linguagens de consulta', href: '/deteccao/linguagens-de-consulta/' },
			},
			{
				id: 'soc-6',
				rotulo: '6',
				enunciado: 'Em que ordem você coleta evidências de um servidor Windows comprometido que ainda está ligado?',
				opcoes: [
					'Desliga o servidor para preservar o disco e depois copia tudo.',
					'Logs centralizados primeiro, porque são os mais confiáveis.',
					'Imagem de disco primeiro; a memória pode ficar para depois.',
					'Pela ordem de volatilidade: memória e estado de rede primeiro, depois disco, por fim logs centralizados e backups.',
				],
				correta: 3,
				comentario:
					'Pela ordem de volatilidade (RFC 3227): memória RAM e estado de rede (conexões, processos) primeiro; depois artefatos de disco (ou imagem completa); por fim, logs que já estão centralizados e backups. Calcule o hash de cada evidência e registre a cadeia de custódia. Evite desligar o host antes de coletar a memória.',
				revisar: { titulo: 'Metodologia de investigação', href: '/investigacao/metodologia/' },
			},
			{
				id: 'soc-7',
				rotulo: '7',
				enunciado: 'O que é DCSync e qual evento ajuda a detectá-lo?',
				opcoes: [
					'A sincronização de horário entre controladores de domínio; o evento 4616.',
					'Uma conta usa o protocolo de replicação, como se fosse um DC, para obter hashes de senha; o evento 4662 com os GUIDs de replicação.',
					'A cópia do NTDS.dit por Volume Shadow Copy; o evento 4624.',
					'Força bruta contra o DC; o evento 4625.',
				],
				correta: 1,
				comentario:
					'Uma conta com direitos de replicação do domínio usa o protocolo DRSUAPI, como se fosse um controlador de domínio, para obter hashes de senha (inclusive da `krbtgt`). Detecção: evento 4662 com os GUIDs de replicação (`1131f6aa-...` e `1131f6ad-...`) vindo de uma conta que não é DC, ou tráfego DRSUAPI saindo de um host que não é DC.',
				revisar: AD,
			},
			{
				id: 'soc-8',
				rotulo: '8',
				enunciado: 'Uma regra de "PowerShell codificado" dispara 300 vezes por dia, quase tudo do agente de gerenciamento. Como você ajusta?',
				opcoes: [
					'Excluo o `powershell.exe` da regra.',
					'Crio uma exceção específica para o agente (processo pai, caminho, assinatura, conta), documento e comparo o volume.',
					'Desativo a regra até a próxima revisão.',
					'Aumento o limiar para disparar só acima de 300 por dia.',
				],
				correta: 1,
				comentario:
					'Crie uma exceção específica: processo pai = binário do agente, caminho e assinatura esperados, conta de serviço do agente e, se possível, o padrão do comando. Não exclua `powershell.exe` de forma genérica. Documente a exceção (quem, por quê, revisão em X meses) e compare o volume de alertas antes e depois.',
				revisar: { titulo: 'Engenharia de detecção e tuning', href: '/deteccao/engenharia-de-deteccao/' },
			},
			{
				id: 'soc-9',
				rotulo: '9',
				enunciado: '"Não encontramos evidência de exfiltração." Quando essa frase é honesta e quando é enganosa?',
				opcoes: [
					'É sempre honesta, desde que a equipe tenha procurado.',
					'É honesta se o EDR não gerou nenhum alerta.',
					'É sempre enganosa, porque nunca dá para provar uma ausência.',
					'É honesta quando havia telemetria capaz de mostrar a exfiltração e ela foi analisada; é enganosa quando essa telemetria não existia.',
				],
				correta: 3,
				comentario:
					'É honesta quando havia telemetria capaz de mostrar a exfiltração (proxy, firewall com volume, logs de nuvem) e ela foi analisada. É enganosa quando essa telemetria não existia: nesse caso, o correto é dizer que não é possível determinar se houve exfiltração por falta de logs.',
				revisar: { titulo: 'Raciocínio analítico e vieses', href: '/investigacao/raciocinio-e-vieses/' },
			},
			{
				id: 'soc-10',
				rotulo: '10',
				enunciado: 'O que você procura nos logs de auditoria para identificar um BEC (comprometimento de e-mail corporativo) no Microsoft 365?',
				opcoes: [
					'Logon suspeito, novo método de MFA, regras de caixa de correio que encaminham ou apagam mensagens e consentimento a aplicativos OAuth.',
					'Só os alertas de antivírus das caixas de correio.',
					'O volume de e-mails enviados por dia.',
					'Os logs do firewall de borda.',
				],
				correta: 0,
				comentario:
					'Logon suspeito (país/ASN incomum, viagem impossível, sucesso após falhas), novo método de MFA, criação de regras de caixa de correio (`New-InboxRule`/`Set-InboxRule`) que encaminham, movem ou apagam mensagens, consentimento a aplicativos OAuth e `MailItemsAccessed` para dimensionar o que foi lido.',
				revisar: { titulo: 'Segurança em nuvem', href: '/nuvem-automacao/nuvem/' },
			},
		],
	},
];
