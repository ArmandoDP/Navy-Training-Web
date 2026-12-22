// src/scripts/animaciones.ts — el movimiento de la página (se carga una vez en Base.astro)
//   · Scroll suave (Lenis), como en las páginas de Apple
//   · [data-aparece]  → sube y se enfoca al entrar a la pantalla (con data-retraso="120" para escalonar)
//   · [data-palabras] → el título entra palabra por palabra
//   · [data-revela]   → la foto se destapa de abajo hacia arriba y se acomoda
//   · [data-parallax="0.15"] → la foto se mueve más lento que la página
// Si la persona pidió "menos movimiento" en su sistema, no se anima nada.
import Lenis from 'lenis'

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches

// ── Títulos: partir en palabras (antes de observar) ──────────────────────────
document.querySelectorAll<HTMLElement>('[data-palabras]').forEach(el => {
  const palabras = (el.textContent || '').trim().split(/\s+/)
  el.setAttribute('aria-label', el.textContent!.trim())
  el.innerHTML = palabras.map((p, n) =>
    `<span class="palabra" aria-hidden="true"><span style="--n:${n}">${p.replace(/</g, '&lt;')}</span></span>`).join(' ')
})

// Escalonado: data-retraso="150" → espera 150 ms
document.querySelectorAll<HTMLElement>('[data-retraso]').forEach(el => el.style.setProperty('--retraso', `${el.dataset.retraso}ms`))

// ── Aparecer al entrar a la pantalla ──────────────────────────────────────────
const objetivos = document.querySelectorAll<HTMLElement>('[data-aparece], [data-palabras], [data-revela]')
if (quieto || !('IntersectionObserver' in window)) {
  objetivos.forEach(el => el.classList.add('visto'))
} else {
  // Las fotos con [data-revela] empiezan recortadas a cero (clip-path) y el navegador las cuenta como "no visibles":
  // por eso se observa su contenedor y se le avisa a la foto.
  const avisar = new Map<Element, HTMLElement>()
  const io = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return
      ;(avisar.get(e.target) || e.target).classList.add('visto')
      io.unobserve(e.target)
    })
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })
  objetivos.forEach(el => {
    const mirar = el.hasAttribute('data-revela') && el.parentElement ? el.parentElement : el
    avisar.set(mirar, el)
    io.observe(mirar)
  })
}

// ── Scroll suave + parallax ───────────────────────────────────────────────────
const parallax = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
const moverParallax = () => {
  const alto = innerHeight
  for (const el of parallax) {
    const r = (el.parentElement || el).getBoundingClientRect()
    if (r.bottom < -200 || r.top > alto + 200) continue          // fuera de la pantalla: no se calcula
    const centro = r.top + r.height / 2 - alto / 2
    el.style.setProperty('--py', `${(-centro * Number(el.dataset.parallax || 0.12)).toFixed(1)}px`)
  }
}

if (!quieto) {
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true })
  ;(window as any).lenis = lenis   // para pausarlo mientras hay un popup abierto (Reservar)
  const cuadro = (t: number) => { lenis.raf(t); requestAnimationFrame(cuadro) }
  requestAnimationFrame(cuadro)
  lenis.on('scroll', moverParallax)
  moverParallax()

  // Links a una sección de la misma página (#clase-muestra): bajan suave y no quedan tapados por el header
  document.addEventListener('click', e => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]')
    if (!a) return
    const url = new URL(a.href)
    if (url.pathname !== location.pathname || !url.hash) return
    const destino = document.querySelector(url.hash)
    if (!destino) return
    e.preventDefault()
    lenis.scrollTo(destino as HTMLElement, { offset: -64, duration: 1.6 })
    history.replaceState(null, '', url.hash)
  })
}