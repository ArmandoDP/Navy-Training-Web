// src/lib/contacto.ts — datos de contacto (salen del Figma: confirmar con Navy antes de publicar)
export const CONTACTO = {
  whatsapp: '55 6071 9409',
  telefono: '55 8421 1610',
  correoEmpleo: 'jobs@navytraining.com',
  instagram: 'https://www.instagram.com/navytrainingcenter',
  appStore: '#',      // link de la App Store
  googlePlay: '#',    // link de Google Play
  terminos: '#',      // PENDIENTE: link a los términos y condiciones de Navy
  privacidad: '#',    // PENDIENTE: link al aviso de privacidad de Navy
}
/** "55 6071 9409" → "https://wa.me/525560719409" */
export const linkWhatsapp = (n: string) => `https://wa.me/52${n.replace(/\D/g, '')}`
export const linkTel = (n: string) => `tel:+52${n.replace(/\D/g, '')}`