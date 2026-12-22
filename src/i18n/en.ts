// src/i18n/en.ts — English texts (same keys as es.ts; TypeScript complains if one is missing)
import type es from './es'
type Textos = { [K in keyof typeof es]: Ancho<(typeof es)[K]> }
type Ancho<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Ancho<U>[] : { [K in keyof T]: Ancho<T[K]> }

const en: Textos = {
  meta: {
    titulo: 'Navy Training Center · Gym and classes in Mexico City',
    descripcion: 'Calisthenics, Hybrid, Force and Gym. Train with a real methodology at our Mexico City locations. Book your trial class.',
  },
  nav: { sucursales: 'Locations', app: 'App', membresias: 'Memberships', claseMuestra: 'Trial class', reservar: 'Book', menu: 'Menu', cerrar: 'Close' },
  home: {
    hero: {
      intro: 'Every class has a place in your progress. It isn’t just about working out: we want your body to evolve, week after week, with a real methodology.',
      titulo: 'Experience strength like never before.',
      foto: 'Functional training at Navy Training',
    },
    clases: {
      titulo: 'Our classes:',
      anterior: 'Previous class', siguiente: 'Next class',
      lista: [
        { nombre: 'Calisthenics', duracion: '70 – 90 min', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/clase-calisthenics.webp' },
        { nombre: 'Hybrid',       duracion: '70 – 90 min', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/clase-hybrid.webp' },
        { nombre: 'Force',        duracion: '70 – 90 min', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/clase-force.webp' },
        { nombre: 'Gym',          duracion: '70 – 90 min', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/clase-gym.webp' },
      ],
    },
    app: {
      titulo: 'Book, track and progress, all from our app.',
      texto: 'Combines strength, functional work and endurance in a structured free-weight program.',
      appStore: 'Download on the App Store', googlePlay: 'Get it on Google Play',
      foto: 'The Navy app on a phone',
    },
    cinta: 'Experience strength like never before',
    clubs: {
      titulo: 'A headline about where our clubs are located.',
      boton: 'Locations',
      foto: 'Navy facilities',
    },
    comunidad: {
      titulo: 'Our exclusive community of athletes is waiting for you.',
      texto: 'Combines strength, functional work and endurance in a structured free-weight program.',
      boton: 'Memberships',
      foto: 'The Navy community after a workout',
    },
    muestra: {
      titulo: 'Book your trial class',
      paso1: 'Choose your club', paso2: 'Book your visit',
      dosPasos: 'You’re two steps away.',
      nombre: 'First name', apellidos: 'Last name', email: 'Email', celular: 'Mobile',
      sucursal: 'Choose your location', continuar: 'Continue',
      error: 'Please check the highlighted fields.',
      terminos: 'Terms and conditions',
      terminosTexto: 'The trial class is free, one per person.',
      foto: 'Navy Training reception',
    },
  },
  app: {
    meta: { titulo: 'App', descripcion: 'Book your classes, track your progress and manage your membership from the Navy Training app.' },
    hero: {
      titulo: 'What the Navy app is about',
      texto: 'Every class has a place in your progress. It isn’t just about working out: we want your body to evolve, week after week, with a real methodology.',
      appStore: 'App Store', googlePlay: 'Google Play',
      foto: 'The Navy app on a phone',
    },
    beneficios: {
      titulo: 'Benefits',
      lista: [
        { titulo: 'Book your classes', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/beneficio-1.webp', alt: 'Bar grip at Navy' },
        { titulo: 'Adapts to you', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/beneficio-2.webp', alt: 'Athlete in a starting position' },
        { titulo: 'Track your results', texto: 'Combines strength, functional work and endurance in a structured program.', foto: '/img/beneficio-3.webp', alt: 'Timer and plates at Navy' },
      ],
    },
    descarga: {
      titulo: 'Download the app',
      texto: 'Every class has a place in your progress. It isn’t just about working out: we want your body to evolve, week after week, with a real methodology.',
      appStore: 'App Store', googlePlay: 'Google Play',
      foto: 'Athlete using the Navy app at the gym',
    },
  },
  sucursales: {
    meta: { titulo: 'Locations', descripcion: 'Find Navy Training locations in Mexico City and Querétaro: address, phone and directions. Book your visit.' },
    hero: {
      titulo: 'Discover our locations',
      texto: 'Every class has a place in your progress. It isn’t just about working out: we want your body to evolve, week after week, with a real methodology.',
      boton: 'Locations',
      foto: 'Training floor at a Navy location',
    },
    lista: { agendar: 'Book a visit', llegar: 'Directions', foto: 'Navy location' },
    mapa: { titulo: '6 locations', llegar: 'Directions', aria: 'Map with Navy locations', zonas: 'Area', cdmx: 'Mexico City', qro: 'Querétaro', sinMapa: 'Your browser can’t show the map. Each location’s address and directions are listed above.' },
  },
  reservar: {
    meta: { titulo: 'Book a class', descripcion: 'Book your class at Navy Training: members book with their plan; your first class is free.' },
    titulo: 'Book your class',
    intro: 'Choose your location, day and class. Members sign in with their email; if it’s your first time, your trial class is free.',
    sucursal: 'Location',
    sinClases: 'No classes on this day. Try another day or location.',
    errorHorario: 'We couldn’t load the schedule. Reload the page or try again in a moment.',
    lugar: '{n} spot left', lugares: '{n} spots', llena: 'Full', reservar: 'Book', yaReservada: 'Booked',
    cerrar: 'Close', regresar: 'Back',
    pregunta: 'Are you a Navy member?',
    soyCliente: 'Yes, I’m a member', soyClienteSub: 'Sign in with your email and book with your plan, just like in the app.',
    primeraVez: 'It’s my first time', primeraVezSub: 'Your trial class is free. We just need your details.',
    correo: 'Email', correoAyuda: 'Enter your Navy account email. We’ll send you a code to sign in.',
    mandarCodigo: 'Send me the code', enviando: 'Sending…',
    codigoAyuda: 'We sent a code to {email}. Enter it here.',
    entrarReservar: 'Sign in and book', reenviar: 'Send another code', cambiarCorreo: 'Change email',
    comoCliente: 'You’re booking with your account {email}.', confirmar: 'Confirm booking', otraCuenta: 'Not me / use another account',
    reservando: 'Booking…', sesionVencida: 'Your session expired. Enter your email to sign in again.',
    muestraAyuda: 'Your first class at Navy is free. Arrive 10 minutes early and give your name at the front desk.',
    nombre: 'First name', apellidos: 'Last name', celular: 'Mobile (10 digits)',
    muestraLegal: 'One trial class per person. By booking you agree to be contacted by email or WhatsApp about your class.',
    reservarMuestra: 'Book my trial class',
    yaTuvoTitulo: 'You already took your trial class', esClienteTitulo: 'You’re already a member', sinCuentaTitulo: 'We couldn’t find your account',
    sinPlanTitulo: 'You need an active plan',
    entrarCuenta: 'Sign in to my account', quieroMuestra: 'Book a trial class', verMembresias: 'See memberships', whatsapp: 'Message us on WhatsApp',
    listoReserva: 'Booking confirmed', listoMuestra: 'Trial class confirmed', listoTitulo: 'You’re all set!',
    tuLugar: 'your spot: {n}',
    listoTexto: 'We sent the confirmation with your QR code to your email. You can also see it in the app.',
    listoTextoMuestra: 'We sent the confirmation with your QR code to your email. Arrive 10 minutes early and show it at the front desk.',
    eligeLugar: 'Pick your spot in the room.', eligeUnLugar: 'Pick a spot', continuarLugar: 'Continue with spot {n}',
    tuLugarCambiar: 'Spot {n} · change', entrada: 'Door', lugarN: 'Spot', ocupado: 'Taken', libresN: 'Available ({n})', tuLugarLeyenda: 'Your spot',
    cargandoMapa: 'Loading the room map…', mapaError: 'We couldn’t load the room map. Try again, or continue and we’ll give you the first free spot.', reintentar: 'Try again', sinLugar: 'Continue without picking',
    calendario: 'Add to my calendar', otra: 'Book another class',
  },
  footer: {
    atencion: 'Customer service', atencionHorario: ['Mon–Fri: 8:00 am – 6:00 pm', 'Saturday: 9:00 am – 2:00 pm'],
    ventas: 'Sales', ventasHorario: ['Mon–Sun: 8:00 am – 10:00 pm'],
    whatsapp: 'WhatsApp sales and customer service', llamadas: 'Customer service calls',
    careers: 'Careers', social: 'Social', accesos: 'Quick links',
    derechos: 'All rights reserved',
  },
}
export default en