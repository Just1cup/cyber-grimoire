// Todas as figuras do livro, por nome de arquivo (public/figuras/<nome>.svg).
import { figuraComputador } from './computacao.mjs';
import * as so from './sistemas.mjs';
import * as redes from './redes.mjs';
import * as fund from './fundamentos.mjs';
import * as op from './operacao.mjs';
import { mapa } from './hanabi.mjs';

export const figuras = {
	'hanabi-rede': mapa,
	computador: figuraComputador,
	'so-camadas': so.camadas,
	'processos-comum': so.arvoreNormal,
	'processos-suspeita': so.arvoreSuspeita,
	'comando-ps': so.comandoPs,
	'processos-exercicio': so.arvoreExercicio,
	'url-partes': redes.url,
	'dns-recursivo': redes.dnsRecursivo,
	'tcp-aperto-de-mao': redes.tcpSimples,
	'jornada-proxy': redes.proxy,
	nat: redes.nat,
	encapsulamento: redes.encapsulamento,
	'osi-tcpip': redes.osi,
	'tcp-conexao': redes.tcpCompleto,
	'nome-dns': redes.nomeDns,
	'pacote-dissecado': redes.pacote,
	kerberos: fund.kerberos,
	'cripto-simetrica': fund.aes,
	'cadeia-certificados': fund.cadeia,
	'vida-vulnerabilidade': fund.vulnerabilidade,
	'caminho-do-log': op.caminhoDoLog,
	'panorama-ferramentas': op.panorama,
	'repositorio-deteccoes': op.repositorio,
	'diamond-model': op.diamante,
	'api-rest': op.api,
	'playbook-phishing': op.playbook,
};
