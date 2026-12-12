// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const grupo = (label, directory) => ({ label, items: [{ autogenerate: { directory } }] });

export default defineConfig({
	site: 'https://grimorio-do-soc.vercel.app',
	integrations: [
		starlight({
			title: 'Grimório do SOC',
			description:
				'Manual aberto de formação para analistas SOC: da triagem N1 à investigação N2.',
			logo: { src: './src/assets/logo.svg' },
			defaultLocale: 'root',
			locales: { root: { label: 'Português', lang: 'pt-BR' } },
			customCss: ['@fontsource/cinzel/600.css', './src/styles/grimorio.css'],
			lastUpdated: false,
			sidebar: [
				grupo('Comece aqui', 'comece-aqui'),
				grupo('Fundamentos', 'fundamentos'),
				grupo('Ameaças e vulnerabilidades', 'ameacas'),
				grupo('Ferramentas e detecção', 'deteccao'),
				grupo('Investigação e resposta', 'investigacao'),
				grupo('Nuvem e automação', 'nuvem-automacao'),
				grupo('Carreira e prática', 'carreira'),
				grupo('Referência', 'referencia'),
			],
		}),
	],
});
