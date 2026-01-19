import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
	plugins: [
		sveltekit(),
		VitePWA({
			registerType: 'prompt',
			manifest: {
				name: 'Peacemaker',
				short_name: 'Peacemaker',
				start_url: '/',
				display: 'standalone',
				theme_color: '#ffffff',
				background_color: '#ffffff',
				description: "add to your homescreen for easier access",
				icons: [
					{
						src: 'logo-192.png',
						sizes: '192x192',
						type: 'image/png',
					},
					{
						src: 'logo-512.png',
						sizes: '512x512',
						type: 'image/png',
					}
				]
			},
		})
	],
	server: {
		allowedHosts: ['svelte.popok.uk']
	}
});
