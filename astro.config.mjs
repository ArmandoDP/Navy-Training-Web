// astro.config.mjs — página web de Navy (Astro + islas de React + Tailwind, en Vercel)
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://navytrainingcenter.com',
  // Las páginas son estáticas (rapidísimas); las que lean datos en vivo llevan `export const prerender = false`
  adapter: vercel({ imageService: true }),
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  image: { remotePatterns: [{ protocol: 'https' }] },
  // Español en la raíz (/sucursales) e inglés con prefijo (/en/sucursales)
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
})