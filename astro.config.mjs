// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { secoes } from './src/secoes.mjs';

export default defineConfig({
	site: 'https://cyber-grimoire.vercel.app',
	integrations: [
		starlight({
			title: 'Cyber Grimoire',
			description:
				'Manual aberto de formação para analistas SOC: da triagem N1 à investigação N2.',
			logo: { src: './src/assets/logo.svg' },
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Just1cup/cyber-grimoire' },
			],
			editLink: { baseUrl: 'https://github.com/Just1cup/cyber-grimoire/edit/main/' },
			defaultLocale: 'root',
			locales: { root: { label: 'Português', lang: 'pt-BR' } },
			customCss: [
				'@fontsource/dela-gothic-one/400.css',
				'@fontsource/m-plus-rounded-1c/400.css',
				'@fontsource/m-plus-rounded-1c/700.css',
				'@fontsource/m-plus-rounded-1c/800.css',
				'./src/styles/grimorio.css',
			],
			// A identidade visual é só escura (céu de fim de tarde); o seletor de tema sai.
			components: {
				Hero: './src/components/Hero.astro',
				PageTitle: './src/components/PageTitle.astro',
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/Vazio.astro',
			},
			expressiveCode: {
				themes: ['synthwave-84'],
				styleOverrides: {
					borderRadius: '0',
					borderColor: '#ffffff33',
					codeBackground: '#07051c',
					codeFontSize: '0.85rem',
					frames: {
						editorTabBarBackground: '#07051c',
						terminalBackground: '#07051c',
						terminalTitlebarBackground: '#0e0b2e',
						frameBoxShadowCssValue: 'none',
						inlineButtonBackground: '#ffd75e',
						inlineButtonForeground: '#0e0b2e',
						inlineButtonBorder: '#ffd75e',
					},
				},
			},
			lastUpdated: false,
			sidebar: secoes.map(({ label, dir }) => ({
				label,
				items: [{ autogenerate: { directory: dir } }],
			})),
		}),
	],
});
