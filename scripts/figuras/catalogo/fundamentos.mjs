// Figuras de Fundamentos (Active Directory e criptografia) e da vida de uma vulnerabilidade.
import { COR } from '../base.mjs';
import { sequencia, fluxo } from '../moldes.mjs';

export const kerberos = () =>
	sequencia({
		numero: 1,
		titulo: 'Kerberos: do login ao arquivo',
		atores: [
			{ nome: 'Estação da Marina', sub: 'HNB-WS-042', icone: 'computador', cor: COR.sys },
			{ nome: 'DC01 (KDC)', sub: 'controlador de domínio', icone: 'dc', cor: COR.ouro },
			{ nome: 'FS01 (serviço)', sub: 'servidor de arquivos', icone: 'servidor', cor: COR.menta },
		],
		mensagens: [
			{ de: 0, para: 1, texto: 'AS-REQ: "sou a marina"', passo: 1, cor: COR.ouro },
			{ de: 1, para: 0, texto: 'AS-REP: toma o TGT (a pulseira)', cor: COR.ouro, nota: { texto: 'EVENTO 4768', ator: 1 } },
			{ de: 0, para: 1, texto: 'TGS-REQ: TGT + "quero cifs/FS01"', passo: 2, cor: COR.sys },
			{ de: 1, para: 0, texto: 'TGS-REP: ticket de serviço (o bilhete)', cor: COR.sys, nota: { texto: 'EVENTO 4769', ator: 1 } },
			{ de: 0, para: 2, texto: 'AP-REQ: apresenta o ticket de serviço', passo: 3, cor: COR.menta },
			{ de: 2, para: 0, texto: 'acesso liberado', cor: COR.menta, nota: { texto: 'EVENTO 4624 NO FS01', ator: 2 } },
		],
		rodape: { itens: [{ texto: 'O FS01 valida o ticket sozinho, sem consultar o DC. Quem falsifica ou rouba um ticket entra se passando pela vítima.', cor: COR.rubi }] },
	});

export const aes = () =>
	fluxo({
		numero: 1,
		titulo: 'Criptografia simétrica: a mesma chave nos dois sentidos',
		colunas: 3,
		vao: 130,
		numerar: false,
		alturaDesenho: 140,
		rotulos: [
			{ texto: 'AES + chave K', icone: 'chave' },
			{ texto: 'AES + chave K', icone: 'chave' },
		],
		etapas: [
			{ titulo: '"fatura 1234"', sub: 'texto claro', texto: 'A mensagem original.', icone: 'documento', cor: COR.menta },
			{ titulo: '9f 3a c1 07 ...', sub: 'texto cifrado', texto: 'Parece lixo aleatório.', icone: 'documento', opcoes: { conteudo: 'hex' }, cor: COR.rubi, carimbo: ['ILEGÍVEL', COR.rubi] },
			{ titulo: '"fatura 1234"', sub: 'texto claro', texto: 'Com a mesma chave, o processo se inverte.', icone: 'documento', cor: COR.menta },
		],
	});

export const cadeia = () =>
	fluxo({
		numero: 2,
		titulo: 'A cadeia de confiança dos certificados',
		colunas: 3,
		vao: 110,
		numerar: false,
		alturaDesenho: 140,
		rotulos: ['assina', 'assina'],
		etapas: [
			{ titulo: 'AC Raiz', sub: 'já vem instalada no sistema', texto: 'Fica guardada offline.', icone: 'cofre', cor: COR.ouro },
			{ titulo: 'AC Intermediária', sub: 'trabalha no dia a dia', texto: 'Emite os certificados dos sites.', icone: 'certificado', opcoes: { cor: COR.ouro }, cor: COR.sys },
			{ titulo: 'www.hanabipay.example', sub: 'o certificado do site', texto: 'Apresentado pelo servidor.', icone: 'certificado', opcoes: { cor: COR.menta }, cor: COR.menta },
		],
		rodape: { itens: [{ texto: 'O navegador confere de trás para a frente: o certificado do site foi assinado pela intermediária, que foi assinada por uma raiz do repositório de confiança.', cor: COR.ouro }] },
	});

export const vulnerabilidade = () =>
	fluxo({
		numero: 1,
		titulo: 'A vida de uma vulnerabilidade',
		colunas: 3,
		etapas: [
			{ titulo: 'Introdução', sub: 'no código', texto: 'Alguém escreve um código com um erro, às vezes anos antes de ele ser notado.', icone: 'codigo', opcoes: { bug: true }, cor: COR.lilas },
			{ titulo: 'Descoberta', sub: 'pesquisador, fabricante ou atacante', texto: 'Se for o atacante e ele usar a falha em segredo, é um dia zero.', icone: 'lupa', cor: COR.sys, carimbo: ['DIA ZERO?', COR.rubi] },
			{ titulo: 'Divulgação', sub: 'coordenada, com CVE', texto: 'O fabricante prepara a correção antes do aviso público.', icone: 'megafone', cor: COR.ouro },
			{ titulo: 'Correção', sub: 'disponível', texto: 'Sai a atualização, com um aviso de segurança.', icone: 'curativo', cor: COR.menta },
			{ titulo: 'Exploração em massa', sub: 'em quem não corrigiu', texto: 'Atacantes estudam a correção e criam exploits.', icone: 'atacante', cor: COR.rubi, carimbo: ['N-DAY', COR.rubi], sfx: ['!!', COR.rubi] },
		],
		rodape: { itens: [{ texto: 'n-day: falha conhecida e corrigida, mas ainda explorada em quem não atualizou.', cor: COR.rubi }] },
	});
