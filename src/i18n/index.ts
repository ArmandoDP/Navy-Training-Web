// src/i18n/index.ts — idioma actual, textos y rutas en cada idioma
import es from './es'
import en from './en'

export type Lang = 'es' | 'en'
const TEXTOS = { es, en }

/** El idioma de la página (Astro.currentLocale) */
export const idioma = (locale?: string): Lang => (locale === 'en' ? 'en' : 'es')

/** Los textos de un idioma: const t = textos(lang); t.nav.sucursales */
export const textos = (lang: Lang) => TEXTOS[lang]

/** Cada página con su dirección en cada idioma (en inglés con palabras en inglés, mejor para Google) */
export const RUTAS = {
  inicio:     { es: '/',            en: '/en' },
  sucursales: { es: '/sucursales',  en: '/en/locations' },
  app:        { es: '/app',         en: '/en/app' },
  membresias: { es: '/membresias',  en: '/en/memberships' },
  reservar:   { es: '/reservar',    en: '/en/book' },
} as const
export type Pagina = keyof typeof RUTAS

export const ruta = (pagina: Pagina, lang: Lang) => RUTAS[pagina][lang]