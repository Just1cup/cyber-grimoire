// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { repositorio, secoes } from './src/site.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { paineis } from './src/plugins/paineis.mjs';
import { siglas } from './src/plugins/siglas.mjs';

export default defineConfig({
	site: 'https://cyber-grimoire.vercel.app',
	// Páginas que mudaram de endereço na revisão pedagógica (dezembro de 2026).
	redirects: {
		'/fundamentos/redes-e-protocolos/': '/redes/redes-do-zero/',
		'/comece-aqui/n1-vs-n2/': '/carreira/n1-vs-n2/',
	},
	markdown: { processor: satteri({ hastPlugins: [siglas, paineis] }) },
	integrations: [
		starlight({
			title: 'Cyber Grimoire',
			description:
				'Biblioteca aberta de cibersegurança, feita pela comunidade, para a comunidade.',
			logo: { src: './src/assets/logo.svg', alt: 'Selo 智護 do Cyber Grimoire' },
			social: [{ icon: 'github', label: 'GitHub', href: repositorio }],
			editLink: { baseUrl: `${repositorio}/edit/main/` },
			defaultLocale: 'root',
			locales: { root: { label: 'Português', lang: 'pt-BR' } },
			customCss: [
				'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css',
				'@fontsource/chakra-petch/600.css',
				'@fontsource/chakra-petch/700.css',
				'@fontsource/black-han-sans/400.css',
				'./src/styles/grimorio.css',
			],
			components: {
				Hero: './src/components/Hero.astro',
				PageTitle: './src/components/PageTitle.astro',
				Footer: './src/components/Footer.astro',
				SocialIcons: './src/components/SocialIcons.astro',
				// O visual existe só no tema escuro; o seletor de tema sai.
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/Vazio.astro',
			},
			expressiveCode: {
				themes: ['tokyo-night'],
				styleOverrides: {
					borderRadius: '0',
					borderColor: '#4cc9ff40',
					codeBackground: '#070b1c',
					codeFontSize: '0.85rem',
					frames: {
						editorTabBarBackground: '#070b1c',
						terminalBackground: '#070b1c',
						terminalTitlebarBackground: '#0b1024',
						frameBoxShadowCssValue: 'none',
					},
				},
			},
			lastUpdated: false,
			// Cada parte abre com o sumário (src/pages/[secao]) e segue com os capítulos.
			sidebar: [
				...secoes.map(({ label, dir }) => ({
					label,
					items: [{ label: 'Sumário', link: `/${dir}/` }, { autogenerate: { directory: dir } }],
				})),
				// Páginas institucionais: quem somos, uso de IA, conduta, termos e privacidade.
				{ label: 'Sobre o projeto', collapsed: true, items: [{ autogenerate: { directory: 'sobre' } }] },
			],
		}),
	],
});
