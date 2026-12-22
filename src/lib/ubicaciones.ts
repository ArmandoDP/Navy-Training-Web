// src/lib/ubicaciones.ts — las ubicaciones de Navy para la página de Sucursales y el mapa.
// Cada ubicación agrupa sus clubs (Studio y/o Gym), que son las sucursales del CRM.
// Direcciones y coordenadas: de la tabla `sucursales` de Supabase. PENDIENTE: teléfono de cada una.
export interface Ubicacion {
  id: string
  nombre: string
  ciudad: string
  clubs: string[]          // los nombres tal cual del CRM: 'Lomas Studio', 'Lomas Gym'…
  direccion: string[]      // una línea por renglón
  llegar: string           // la dirección completa para Google Maps
  telefono: string
  foto: string
  lat: number
  lng: number
}

export const UBICACIONES: Ubicacion[] = [
  { id: 'condesa', nombre: 'Condesa', ciudad: 'CDMX', clubs: ['Condesa Studio', 'Condesa Gym'],
    direccion: ['Av. Nuevo León 107,', 'Condesa, Cuauhtémoc,', 'Ciudad de México.'], telefono: '55 6061 1451',
    llegar: 'Av Nuevo León 107, Condesa, Ciudad de México',
    foto: '/img/sucursal-condesa.webp', lat: 19.4134, lng: -99.1669 },
  // PENDIENTE: en la base Interlomas tiene las mismas coordenadas que Lomas (están mal). Estas son aproximadas:
  // corregirlas en la tabla `sucursales` con el pin real de Google Maps y ponerlas aquí.
  { id: 'interlomas', nombre: 'Interlomas', ciudad: 'Edo. Méx.', clubs: ['Interlomas Studio', 'Interlomas Gym'],
    direccion: ['Blvd. Palmas Hills 1,', 'Villa de las Palmas, 52787', 'Naucalpan de Juárez, Edo. Méx.'], telefono: '55 6061 1451',
    llegar: 'Blvd. Palmas Hills 1, Villa de las Palmas, 52787 Naucalpan de Juárez, Méx.',
    foto: '/img/sucursal-interlomas.webp', lat: 19.4010, lng: -99.2700 },
  { id: 'juriquilla', nombre: 'Juriquilla', ciudad: 'Querétaro', clubs: ['Juriquilla Studio', 'Juriquilla Gym'],
    direccion: ['R. M. Clemencia Borja Taboada 532,', 'Jurica Acueducto, 76230', 'El Salitre, Querétaro.'], telefono: '55 6061 1451',
    llegar: 'Calle R. M. Clemencia Borja Taboada 532, Jurica Acueducto, 76230 El Salitre, Qro.',
    foto: '/img/sucursal-juriquilla.webp', lat: 20.7285, lng: -100.4432 },
  { id: 'lomas', nombre: 'Lomas', ciudad: 'CDMX', clubs: ['Lomas Studio', 'Lomas Gym'],
    direccion: ['Volcán 150, Lomas - Virreyes,', 'Lomas de Chapultepec, 11000', 'Miguel Hidalgo, CDMX.'], telefono: '55 6061 1451',
    llegar: 'Volcán 150, Lomas - Virreyes, Lomas de Chapultepec, Miguel Hidalgo, 11000 Ciudad de México',
    foto: '/img/sucursal-lomas.webp', lat: 19.4285, lng: -99.2122 },
  { id: 'refugio', nombre: 'Refugio', ciudad: 'Querétaro', clubs: ['Refugio Studio'],
    direccion: ['Anillo Vial Fray Junípero Serra,', 'El Refugio, 76276', 'Santiago de Querétaro, Qro.'], telefono: '55 6061 1451',
    llegar: 'Anillo Vial Fray Junípero Serra, El Refugio, 76276 Santiago de Querétaro, Qro.',
    foto: '/img/sucursal-refugio.webp', lat: 20.6891, lng: -100.3642 },
  { id: 'santa-fe', nombre: 'Santa Fe', ciudad: 'CDMX', clubs: ['Santa Fe Studio', 'Santa Fe Gym'],
    direccion: ['Antonio Dovalí Jaime 70,', 'Zedec Santa Fe, 01219', 'Álvaro Obregón, CDMX.'], telefono: '55 6061 1451',
    llegar: 'Antonio Dovali Jaime 70, Santa Fe, Zedec Sta Fé, Álvaro Obregón, 01219 Ciudad de México',
    foto: '/img/sucursal-santa-fe.webp', lat: 19.3655, lng: -99.2630 },
]

/** Link de Google Maps para llegar (por dirección, que es más exacta que las coordenadas) */
export const linkLlegar = (u: Ubicacion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.llegar)}`

/** "Studio · Gym" a partir de los clubs de la ubicación */
export const tiposDe = (u: Ubicacion) => u.clubs.map(c => c.replace(u.nombre, '').trim()).join(' · ')