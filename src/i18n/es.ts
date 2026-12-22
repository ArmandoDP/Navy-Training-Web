// src/i18n/es.ts — textos en español (los que vienen del Figma; los "pendiente" hay que pedírselos a Navy)
export default {
  meta: {
    titulo: 'Navy Training Center · Gimnasio y clases en CDMX',
    descripcion: 'Calisthenics, Hybrid, Force y Gym. Entrena con metodología real en nuestras sucursales de CDMX. Agenda tu clase muestra.',
  },
  nav: { sucursales: 'Sucursales', app: 'App', membresias: 'Membresías', claseMuestra: 'Clase muestra', reservar: 'Reservar', menu: 'Menú', cerrar: 'Cerrar' },
  // Home. Lo marcado PENDIENTE es texto de relleno del Figma: pedirle a Navy el texto real.
  home: {
    hero: {
      intro: 'Cada clase tiene un lugar dentro de tu progreso. No solo se trata de hacer ejercicio, queremos que tu cuerpo evolucione, semana a semana, con metodología real.',
      titulo: 'Experience strength like never before.',
      foto: 'Entrenamiento funcional en Navy Training',
    },
    clases: {
      titulo: 'Nuestras clases:',
      anterior: 'Clase anterior', siguiente: 'Clase siguiente',
      lista: [
        // PENDIENTE: la descripción de cada clase (en el Figma las cuatro dicen lo mismo)
        { nombre: 'Calisthenics', duracion: '70 – 90 min', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/clase-calisthenics.webp' },
        { nombre: 'Hybrid',       duracion: '70 – 90 min', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/clase-hybrid.webp' },
        { nombre: 'Force',        duracion: '70 – 90 min', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/clase-force.webp' },
        { nombre: 'Gym',          duracion: '70 – 90 min', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/clase-gym.webp' },
      ],
    },
    app: {
      titulo: 'Agenda, mide y progresa, todo desde nuestra app.',
      texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada con peso libre.',   // PENDIENTE
      appStore: 'Descarga en la App Store', googlePlay: 'Descarga en Google Play',
      foto: 'La app de Navy en un celular',
    },
    cinta: 'Experience strength like never before',
    clubs: {
      titulo: 'Un título para contar dónde está ubicado nuestros clubs.',   // PENDIENTE
      boton: 'Sucursales',
      foto: 'Instalaciones de Navy',
    },
    comunidad: {
      titulo: 'Nuestra exclusiva comunidad de atletas te espera.',
      texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada con peso libre.',   // PENDIENTE
      boton: 'Membresías',
      foto: 'La comunidad de Navy después de entrenar',
    },
    muestra: {
      titulo: 'Agenda tu clase muestra',
      paso1: 'Selecciona tu club', paso2: 'Agenda tu visita',
      dosPasos: 'Estás a dos pasos.',
      nombre: 'Nombre', apellidos: 'Apellidos', email: 'Correo', celular: 'Celular',
      sucursal: 'Selecciona tu sucursal', continuar: 'Continuar',
      error: 'Revisa los campos marcados.',
      terminos: 'Términos y condiciones',
      terminosTexto: 'La clase muestra es gratuita, una por persona.',   // PENDIENTE: el texto real de Navy
      foto: 'Recepción de Navy Training',
    },
  },
  // Página App. PENDIENTE: el título y los textos reales (en el Figma son de relleno)
  app: {
    meta: { titulo: 'App', descripcion: 'Agenda tus clases, sigue tu progreso y maneja tu membresía desde la app de Navy Training.' },
    hero: {
      titulo: 'Título de qué va la app de Navy',   // PENDIENTE
      texto: 'Cada clase tiene un lugar dentro de tu progreso. No solo se trata de hacer ejercicio, queremos que tu cuerpo evolucione, semana a semana, con metodología real.',
      appStore: 'App Store', googlePlay: 'Google Play',
      foto: 'La app de Navy en un celular',
    },
    beneficios: {
      titulo: 'Beneficios',
      lista: [
        // PENDIENTE: el texto real de cada beneficio (en el Figma los tres dicen lo mismo)
        { titulo: 'Agenda tus clases', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/beneficio-1.webp', alt: 'Agarre de barra en Navy' },
        { titulo: 'Se adapta a ti', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/beneficio-2.webp', alt: 'Atleta en posición de salida' },
        { titulo: 'Traquea tus resultados', texto: 'Combina fuerza, trabajo funcional y resistencia dentro de una programación estructurada.', foto: '/img/beneficio-3.webp', alt: 'Cronómetro y discos en Navy' },
      ],
    },
    descarga: {
      titulo: 'Descarga la app',
      texto: 'Cada clase tiene un lugar dentro de tu progreso. No solo se trata de hacer ejercicio, queremos que tu cuerpo evolucione, semana a semana, con metodología real.',
      appStore: 'App Store', googlePlay: 'Google Play',
      foto: 'Atleta usando la app de Navy en el gimnasio',
    },
  },
  // Página Sucursales. PENDIENTE: confirmar textos con Navy
  sucursales: {
    meta: { titulo: 'Sucursales', descripcion: 'Conoce las sucursales de Navy Training en CDMX y Querétaro: dirección, teléfono y cómo llegar. Agenda tu visita.' },
    hero: {
      titulo: 'Conoce nuestras sucursales',
      texto: 'Cada clase tiene un lugar dentro de tu progreso. No solo se trata de hacer ejercicio, queremos que tu cuerpo evolucione, semana a semana, con metodología real.',   // PENDIENTE
      boton: 'Sucursales',
      foto: 'Área de entrenamiento de una sucursal de Navy',
    },
    lista: { agendar: 'Agendar visita', llegar: 'Cómo llegar', foto: 'Sucursal Navy' },
    mapa: { titulo: '6 sucursales', llegar: 'Cómo llegar', aria: 'Mapa con las sucursales de Navy', zonas: 'Zona', cdmx: 'CDMX', qro: 'Querétaro', sinMapa: 'Tu navegador no puede mostrar el mapa. Arriba tienes la dirección de cada sucursal y el botón para llegar.' },   // PENDIENTE: el Figma dice "6 sucursales en CDMX", pero Juriquilla y Refugio son de Querétaro
  },
  // Página Reservar (clientes Navy y clase muestra)
  reservar: {
    meta: { titulo: 'Reservar clase', descripcion: 'Reserva tu clase en Navy Training: si ya eres cliente, con tu plan; si es tu primera vez, tu clase muestra es gratis.' },
    titulo: 'Reserva tu clase',
    intro: 'Elige tu sucursal, el día y la clase. Si ya eres cliente Navy, entra con tu correo; si es tu primera vez, tu clase muestra es gratis.',
    sucursal: 'Sucursal',
    sinClases: 'No hay clases este día. Prueba con otro día u otra sucursal.',
    errorHorario: 'No pudimos cargar el horario. Recarga la página o intenta en un momento.',
    lugar: 'Queda {n} lugar', lugares: '{n} lugares', llena: 'Llena', reservar: 'Reservar', yaReservada: 'Ya reservada',
    cerrar: 'Cerrar', regresar: 'Regresar',
    pregunta: '¿Ya eres cliente Navy?',
    soyCliente: 'Sí, ya soy cliente', soyClienteSub: 'Entra con tu correo y reserva con tu plan, igual que en la app.',
    primeraVez: 'Es mi primera vez', primeraVezSub: 'Tu clase muestra es gratis. Solo necesitamos tus datos.',
    correo: 'Correo', correoAyuda: 'Escribe el correo de tu cuenta Navy. Te mandamos un código para entrar.',
    mandarCodigo: 'Mandarme el código', enviando: 'Enviando…',
    codigoAyuda: 'Te mandamos un código a {email}. Escríbelo aquí.',
    entrarReservar: 'Entrar y reservar', reenviar: 'Mandar otro código', cambiarCorreo: 'Cambiar correo',
    comoCliente: 'Vas a reservar con tu cuenta {email}.', confirmar: 'Confirmar reserva', otraCuenta: 'No soy yo / usar otra cuenta',
    reservando: 'Reservando…', sesionVencida: 'Tu sesión expiró. Escribe tu correo para entrar de nuevo.',
    muestraAyuda: 'Tu primera clase en Navy es gratis. Llega 10 minutos antes y dinos tu nombre en recepción.',
    nombre: 'Nombre', apellidos: 'Apellidos', celular: 'Celular (10 dígitos)',
    muestraLegal: 'Una clase muestra por persona. Al reservar aceptas que te contactemos por correo o WhatsApp sobre tu clase.',
    reservarMuestra: 'Reservar mi clase muestra',
    yaTuvoTitulo: 'Ya tomaste tu clase muestra', esClienteTitulo: 'Ya eres cliente Navy', sinCuentaTitulo: 'No encontramos tu cuenta',
    sinPlanTitulo: 'Necesitas un plan activo',
    entrarCuenta: 'Entrar con mi cuenta', quieroMuestra: 'Reservar clase muestra', verMembresias: 'Ver membresías', whatsapp: 'Escribir por WhatsApp',
    listoReserva: 'Reserva confirmada', listoMuestra: 'Clase muestra confirmada', listoTitulo: '¡Listo, nos vemos!',
    tuLugar: 'tu lugar: {n}',
    listoTexto: 'Te mandamos la confirmación con tu código QR a tu correo. También la ves en la app.',
    listoTextoMuestra: 'Te mandamos la confirmación con tu código QR a tu correo. Llega 10 minutos antes y muéstralo en recepción.',
    eligeLugar: 'Elige tu lugar en el salón.', eligeUnLugar: 'Elige un lugar', continuarLugar: 'Continuar con el lugar {n}',
    tuLugarCambiar: 'Lugar {n} · cambiar', entrada: 'Entrada', lugarN: 'Lugar', ocupado: 'Ocupado', libresN: 'Libre ({n})', tuLugarLeyenda: 'Tu lugar',
    cargandoMapa: 'Cargando el mapa del salón…', mapaError: 'No pudimos cargar el mapa del salón. Puedes reintentar o seguir y te asignamos el primer lugar libre.', reintentar: 'Reintentar', sinLugar: 'Seguir sin elegir lugar',
    calendario: 'Agregar a mi calendario', otra: 'Reservar otra clase',
  },
  footer: {
    atencion: 'Atención al cliente', atencionHorario: ['Lun–Vie: 8:00 am – 6:00 pm', 'Sábados: 9:00 am – 2:00 pm'],
    ventas: 'Ventas', ventasHorario: ['Lun–Dom: 8:00 am – 10:00 pm'],
    whatsapp: 'WhatsApp ventas y atención a clientes', llamadas: 'Llamadas a atención al cliente',
    careers: 'Trabaja con nosotros', social: 'Redes', accesos: 'Accesos rápidos',
    derechos: 'Todos los derechos reservados',
  },
} as const