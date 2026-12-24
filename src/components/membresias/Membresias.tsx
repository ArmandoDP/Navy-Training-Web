// src/components/membresias/Membresias.tsx — membresías por sucursal y compra en línea (isla de React)
// 1) sucursal · 2) mensualidades o paquetes · 3) comprar:
//    correo → (si es nuevo: sus datos) → código → resumen → pago en Stripe Checkout → regresa aquí con ?pago=ok
// Los precios salen de la base (paquete_precios por sucursal) y la promoción vigente se aplica sola, igual que en la app.
// Todo pasa por el backend (/web/...): la web no habla directo con Supabase ni con Stripe.
import { useEffect, useMemo, useState } from 'react'
import Alerta from '../ui/Alerta'

type T = Record<string, string>
type Promo = { precio_final: number; precio_original: number; texto?: string | null }
type Plan = {
  id: string; nombre: string; precio: number; es_recurrente: boolean; vigencia_dias: number | null
  clases_incluidas: number | null; bio: string | null; rooms: string[]; msi: boolean; recomendado: boolean; promo: Promo | null
}
type Sesion = { token: string; email: string; expira: number }
type Avisos = {
  plan_actual: { nombre: string; fecha_fin: string | null; renueva: boolean; pendiente: boolean } | null
  cambio_sucursal: { actual: string; destino: string; accesos: string[]; pierde: string | null } | null
  pausada: { nombre: string; hasta: string | null } | null
}
type Previa = { monto_hoy: number; precio: number; primer_cobro: number | null; cobro_en: string | null; promo: Promo | null; avisos: Avisos }

const API = (import.meta.env.PUBLIC_BACKEND_URL as string || '').replace(/\/$/, '')
const LLAVE_SESION = 'navy_sesion'      // la misma sesión que Reservar: si ya entró ahí, aquí ya no pide código
const llenar = (txt: string, v: Record<string, string | number>) => txt.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
const dinero = (n: number) => `$${Math.round(Number(n || 0)).toLocaleString('es-MX')}`
const precioFinal = (p: Plan) => Number(p.promo ? p.promo.precio_final : p.precio)
const vigencia = (p: Plan) => Number(p.vigencia_dias || 30)
/** '2026-12-24' → '24 de diciembre' / 'December 24' */
const fecha = (iso: string, lang: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'long', timeZone: 'UTC' })

function leerSesion(): Sesion | null {
  try {
    const s = JSON.parse(localStorage.getItem(LLAVE_SESION) || 'null') as Sesion | null
    return s && s.expira > Date.now() + 60_000 ? s : null
  } catch { return null }
}

async function pedir(ruta: string, opciones: RequestInit = {}, token?: string) {
  const r = await fetch(`${API}/web${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opciones.headers || {}) },
  })
  const datos = await r.json().catch(() => ({}))
  if (!r.ok) {
    const d = (datos as any).detail
    const error: any = new Error(typeof d === 'string' ? d : d?.mensaje || 'Algo salió mal. Intenta de nuevo.')
    error.codigo = typeof d === 'object' ? d?.codigo : undefined
    error.status = r.status
    error.datos = typeof d === 'object' ? d : null
    throw error
  }
  return datos
}

// Planes ya cargados por sucursal: cambiar de sucursal es instantáneo y no se vuelve a pedir
const guardados = new Map<string, Promise<Plan[]>>()
function pedirPlanes(club: string): Promise<Plan[]> {
  if (!guardados.has(club)) {
    const p = pedir(`/paquetes?sucursal=${encodeURIComponent(club)}`).then(d => (d.paquetes || []) as Plan[])
    p.catch(() => guardados.delete(club))          // si falló, la próxima vez se vuelve a intentar
    guardados.set(club, p)
  }
  return guardados.get(club)!
}

// ── Textos de cada plan (las mismas reglas que la app) ──
function periodo(p: Plan, t: T) {
  const d = vigencia(p)
  return d >= 360 ? t.anio : d >= 175 && d <= 185 ? t.seisMeses : d >= 85 && d <= 95 ? t.tresMeses : d >= 28 && d <= 31 ? t.mes : llenar(t.nDias, { n: d })
}
function cada(p: Plan, t: T) {
  const d = vigencia(p)
  return d >= 360 ? t.cadaAnio : d >= 175 && d <= 185 ? t.cadaSeis : d >= 85 && d <= 95 ? t.cadaTres : d >= 28 && d <= 31 ? t.cadaMes : llenar(t.cadaN, { n: d })
}
function queIncluye(p: Plan, t: T) {
  if (p.clases_incluidas) return llenar(t.clasesVigencia, { c: p.clases_incluidas === 1 ? t.clase1 : llenar(t.clasesN, { n: p.clases_incluidas }), n: vigencia(p) })
  return p.es_recurrente ? llenar(t.ilimitadoRenueva, { cada: cada(p, t) }) : llenar(t.ilimitadoDias, { n: vigencia(p) })
}
function cuantoSale(p: Plan, t: T) {
  const precio = precioFinal(p)
  if (p.clases_incluidas) return llenar(t.porClase, { p: dinero(precio / p.clases_incluidas) })
  const d = vigencia(p)
  return d > 31 ? llenar(t.porMes, { p: dinero(precio / (d / 30)) }) : llenar(t.porDia, { p: dinero(precio / d) })
}

const Palomita = () => (
  <svg viewBox="0 0 16 16" className="mt-[3px] h-4 w-4 flex-none" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
)

export default function Membresias({ t, lang, clubs, whatsapp, reservar, app, terminos, privacidad }: {
  t: T; lang: string; clubs: string[]; whatsapp: string; reservar: string; app: string; terminos: string; privacidad: string
}) {
  const [club, setClub] = useState<string>(clubs[0])
  const [planes, setPlanes] = useState<Plan[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'recurrente' | 'unico'>('recurrente')
  const [elegido, setElegido] = useState<Plan | null>(null)
  const [regreso, setRegreso] = useState<'ok' | 'cancelado' | null>(null)
  const [verRegreso, setVerRegreso] = useState(false)

  // La dirección se lee ya en el navegador (si no, React se queja de que el HTML del servidor no coincide):
  // ?sucursal=Condesa Gym abre esa sucursal · ?pago=ok|cancelado es el regreso de Stripe
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const suc = q.get('sucursal')
    if (suc && clubs.includes(suc)) setClub(suc)
    const pago = q.get('pago')
    if (pago === 'ok' || pago === 'cancelado') {
      setRegreso(pago); setVerRegreso(true)
      history.replaceState(null, '', window.location.pathname + (suc ? `?sucursal=${encodeURIComponent(suc)}` : ''))
    }
  }, [])

  useEffect(() => {
    let vivo = true
    setError('')
    let listo = false
    // Si ya estaba cargada no se ve el "cargando" ni un instante
    queueMicrotask(() => { if (!listo && vivo) setCargando(true) })
    pedirPlanes(club)
      .then(d => { if (vivo) setPlanes(d) })
      .catch(() => { if (vivo) { setPlanes([]); setError(t.errorPlanes) } })
      .finally(() => { listo = true; if (vivo) setCargando(false) })
    return () => { vivo = false }
  }, [club])

  // En cuanto sale la primera sucursal, se precargan las demás (de 2 en 2, sin estorbar)
  const [precargar, setPrecargar] = useState(false)
  useEffect(() => { if (!cargando && !precargar) setPrecargar(true) }, [cargando])
  useEffect(() => {
    if (!precargar) return
    const pendientes = clubs.filter(c => !guardados.has(c))
    const siguiente = (): Promise<void> => {
      const c = pendientes.shift()
      return c ? pedirPlanes(c).catch(() => {}).then(siguiente) : Promise.resolve()
    }
    siguiente(); siguiente()
  }, [precargar])

  const cuentas = { recurrente: planes.filter(p => p.es_recurrente).length, unico: planes.filter(p => !p.es_recurrente).length }
  // Si la sucursal no tiene mensualidades, abre en paquetes (y al revés)
  useEffect(() => {
    if (cargando) return
    if (tab === 'recurrente' && !cuentas.recurrente && cuentas.unico) setTab('unico')
    if (tab === 'unico' && !cuentas.unico && cuentas.recurrente) setTab('recurrente')
  }, [cargando, club])
  const lista = useMemo(() => planes.filter(p => (tab === 'recurrente' ? p.es_recurrente : !p.es_recurrente)).sort((a, b) => precioFinal(a) - precioFinal(b)), [planes, tab])

  if (verRegreso && regreso === 'ok') return (
    <div className="r-sube flex flex-col items-start gap-6 border border-navy p-6 md:p-10">
      <p className="text-[12px] uppercase tracking-wide opacity-70">{t.listoEtiqueta}</p>
      <p className="text-h2 uppercase">{t.listoTitulo}</p>
      <p className="max-w-[560px] text-m">{t.listoTexto}</p>
      <div className="flex flex-wrap gap-3">
        <a className="btn btn-oscuro" href={reservar}>{t.reservarClase}</a>
        <a className="btn btn-borde-oscuro" href={app}>{t.descargarApp}</a>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-8">
      {verRegreso && regreso === 'cancelado' && (
        <div className="r-sube flex flex-wrap items-center justify-between gap-3 border border-navy bg-navy/5 p-4">
          <div><p className="text-[16px] font-medium uppercase">{t.canceladoTitulo}</p><p className="text-[14px] opacity-80">{t.canceladoTexto}</p></div>
          <button type="button" onClick={() => setVerRegreso(false)} aria-label={t.cerrar} className="text-[24px] leading-none opacity-70 hover:opacity-100">×</button>
        </div>
      )}

      {/* Sucursal */}
      <div className="flex flex-col gap-3">
        <p className="text-[13px] uppercase tracking-wide opacity-70">{t.sucursal}</p>
        <select value={club} onChange={e => setClub(e.target.value)} aria-label={t.sucursal}
          className="w-full appearance-none border border-navy bg-transparent bg-[length:12px] bg-[right_14px_center] bg-no-repeat px-3 py-3 pr-10 text-[15px] uppercase md:hidden"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2317191e' stroke-width='1.5'/%3E%3C/svg%3E\")" }}>
          {clubs.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="hidden flex-wrap gap-2 md:flex">
          {clubs.map(c => (
            <button key={c} type="button" onClick={() => setClub(c)} aria-pressed={c === club}
              onPointerEnter={() => pedirPlanes(c).catch(() => {})}
              className={`btn !px-3 !py-2 !text-[13px] ${c === club ? 'btn-oscuro' : 'btn-borde-oscuro'}`}>{c}</button>
          ))}
        </div>
      </div>

      {/* Mensualidades / Paquetes */}
      <div className="flex flex-col gap-3">
        <div className="relative grid w-full grid-cols-2 border border-navy md:w-[420px]">
          <span aria-hidden="true" className="m-tab absolute inset-y-0 left-0 w-1/2 bg-navy" style={{ transform: tab === 'unico' ? 'translateX(100%)' : 'none' }} />
          {([['recurrente', t.mensualidades], ['unico', t.paquetes]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
              className={`relative z-10 px-4 py-3 text-[14px] uppercase transition-colors duration-300 ${tab === k ? 'text-arena' : 'text-navy'}`}>
              {l}{!cargando && cuentas[k] ? ` · ${cuentas[k]}` : ''}
            </button>
          ))}
        </div>
        <p className="text-[14px] opacity-70">{tab === 'recurrente' ? t.ayudaMensualidades : t.ayudaPaquetes}</p>
      </div>

      {/* Planes */}
      {cargando ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map(i => <div key={i} className="h-[360px] animate-pulse bg-navy/5" />)}</div>
      ) : error ? (
        <p className="r-sube py-10 text-center text-m">{error}</p>
      ) : lista.length === 0 ? (
        <div className="r-sube flex flex-col items-center gap-4 py-10 text-center">
          <p className="max-w-[480px] text-m opacity-80">{t.sinPlanes}</p>
          <a className="btn btn-borde-oscuro" href={whatsapp} target="_blank" rel="noopener">{t.whatsapp}</a>
        </div>
      ) : (
        <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lista.map((p, i) => <Tarjeta key={`${club}-${tab}-${p.id}`} p={p} i={i} t={t} onComprar={() => setElegido(p)} />)}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-navy pt-6 text-[15px]">
        <span>{t.dudas}</span>
        <a className="underline" href={whatsapp} target="_blank" rel="noopener">{t.whatsapp}</a>
      </div>

      {elegido && <Compra plan={elegido} club={club} t={t} lang={lang} whatsapp={whatsapp} terminos={terminos} privacidad={privacidad} onCerrar={() => setElegido(null)} />}
    </div>
  )
}

// ── Tarjeta de plan ──────────────────────────────────────────────────────────
function Tarjeta({ p, i, t, onComprar }: { p: Plan; i: number; t: T; onComprar: () => void }) {
  const oscura = p.recomendado
  const lineas = (p.bio || '').replace(/<br\s*\/?>/gi, '\n').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 5)
  return (
    <article style={{ ['--i' as any]: i }}
      className={`r-sube m-tarjeta flex flex-col gap-5 border p-6 ${oscura ? 'border-navy bg-navy text-arena' : 'border-navy/40 hover:border-navy'}`}>
      {(p.recomendado || p.promo || p.msi) && (
        <div className="flex flex-wrap gap-2">
          {p.recomendado && <span className="border border-arena/60 px-2 py-1 text-[11px] uppercase tracking-wide">{t.recomendado}</span>}
          {p.promo && <span className={`border px-2 py-1 text-[11px] uppercase tracking-wide ${oscura ? 'border-arena/60' : 'border-navy bg-navy text-arena'}`}>{t.promocion}</span>}
          {p.msi && <span className={`border px-2 py-1 text-[11px] uppercase tracking-wide ${oscura ? 'border-arena/60' : 'border-navy/50'}`}>{t.msi}</span>}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <h3 className="text-h3 uppercase">{p.nombre.trim()}</h3>
        <p className="text-[14px] opacity-75">{queIncluye(p, t)}</p>
      </div>
      <div className="flex flex-col gap-1 border-y border-current/20 py-4" style={{ borderColor: oscura ? 'rgba(210,205,192,.25)' : 'rgba(23,27,36,.2)' }}>
        {p.promo && <span className="text-[15px] line-through opacity-60">{dinero(p.promo.precio_original)}</span>}
        <p className="flex items-baseline gap-2">
          <span className="text-[44px] font-medium leading-none tracking-tight">{dinero(precioFinal(p))}</span>
          <span className="text-[15px] opacity-75">{p.es_recurrente ? periodo(p, t) : t.pagoUnico}</span>
        </p>
        <p className="text-[13px] opacity-70">{cuantoSale(p, t)}{p.promo?.texto ? ` · ${p.promo.texto}` : ''}</p>
      </div>
      {(lineas.length > 0 || !!p.clases_incluidas) && (
        <ul className="flex flex-col gap-2 text-[14px]">
          {!!p.clases_incluidas && <li className="flex gap-2"><Palomita /><span>{llenar(t.usalas, { n: vigencia(p) })}</span></li>}
          {lineas.map((l, k) => <li key={k} className="flex gap-2"><Palomita /><span>{l}</span></li>)}
        </ul>
      )}
      {p.rooms?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {p.rooms.map(r => <span key={r} className={`px-2 py-1 text-[11px] uppercase ${oscura ? 'bg-arena/15' : 'bg-navy/10'}`}>{r}</span>)}
        </div>
      )}
      <button type="button" onClick={onComprar} className={`btn mt-auto w-full ${oscura ? 'bg-arena text-navy hover:opacity-90' : 'btn-oscuro'}`}>{t.comprar}</button>
    </article>
  )
}

// ── Popup de compra ──────────────────────────────────────────────────────────
function Compra({ plan, club, t, lang, whatsapp, terminos, privacidad, onCerrar }: {
  plan: Plan; club: string; t: T; lang: string; whatsapp: string; terminos: string; privacidad: string; onCerrar: () => void
}) {
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion())
  const [paso, setPaso] = useState<'correo' | 'datos' | 'codigo' | 'resumen'>(sesion ? 'resumen' : 'correo')
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [f, setF] = useState({ nombre: '', apellidos: '', telefono: '' })
  const [nuevo, setNuevo] = useState(false)
  const [previa, setPrevia] = useState<Previa | null>(null)
  const [acepto, setAcepto] = useState(false)
  const [alerta, setAlerta] = useState<null | { tipo: 'pausada' } | { tipo: 'penalizacion'; id: string; monto: number; texto: string }>(null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [cerrando, setCerrando] = useState(false)
  const animado = () => document.documentElement.classList.contains('anim')
  const cerrar = () => { if (cerrando || (enviando && paso === 'resumen')) return; setCerrando(true); setTimeout(onCerrar, animado() ? 260 : 0) }

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    document.addEventListener('keydown', esc)
    const lenis = (window as any).lenis
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; lenis?.start() }
  }, [])

  // En el resumen se pide al backend lo que de verdad se cobra hoy (promoción, plan que ya tiene, etc.)
  useEffect(() => {
    if (paso !== 'resumen' || !sesion) return
    setPrevia(null)
    pedir('/comprar/previa', { method: 'POST', body: JSON.stringify({ paquete_id: plan.id, sucursal: club }) }, sesion.token)
      .then((d: Previa) => { setPrevia(d); if (d.avisos?.pausada) setAlerta({ tipo: 'pausada' }) }).catch(manejar)
  }, [paso, sesion?.token])

  function manejar(e: any) {
    if (e.status === 401) { localStorage.removeItem(LLAVE_SESION); setSesion(null); setPaso('correo'); return setError(t.sesionVencida) }
    if (e.codigo === 'penalizacion_pendiente') return setAlerta({ tipo: 'penalizacion', id: e.datos?.penalizacion_id, monto: e.datos?.monto, texto: e.message })
    setError(e.message)
  }

  const pagarPenalizacion = async (id: string) => {
    if (!sesion) return
    setEnviando(true)
    try {
      const r = await pedir('/penalizacion/pagar', { method: 'POST', body: JSON.stringify({ penalizacion_id: id, lang }) }, sesion.token)
      window.location.href = r.url
    } catch (e: any) { setAlerta(null); setError(e.message); setEnviando(false) }
  }

  const enviarCodigo = async (conDatos = false) => {
    setError(''); setEnviando(true)
    try {
      await pedir('/acceso/codigo', { method: 'POST', body: JSON.stringify({ email, ...(conDatos ? { nuevo: true } : {}) }) })
      setPaso('codigo')
    } catch (e: any) {
      if (e.codigo === 'sin_cuenta') { setNuevo(true); setPaso('datos') } else manejar(e)
    } finally { setEnviando(false) }
  }

  const verificar = async () => {
    setError(''); setEnviando(true)
    try {
      const d = await pedir('/acceso/verificar', { method: 'POST', body: JSON.stringify({ email, codigo, ...(nuevo ? { registro: f } : {}) }) })
      const s: Sesion = { token: d.token, email: d.email, expira: Date.now() + (d.expira_en || 3600) * 1000 }
      localStorage.setItem(LLAVE_SESION, JSON.stringify(s)); setSesion(s); setPaso('resumen')
      if (nuevo) setAcepto(true)                  // ya los aceptó al crear su cuenta
    } catch (e) { manejar(e) } finally { setEnviando(false) }
  }

  const pagar = async () => {
    if (!sesion) return
    if (!acepto) return setError(t.aceptaTerminos)
    setError(''); setEnviando(true)
    try {
      const r = await pedir('/comprar', { method: 'POST', body: JSON.stringify({ paquete_id: plan.id, sucursal: club, lang, acepto }) }, sesion.token)
      window.location.href = r.url
    } catch (e) { manejar(e); setEnviando(false) }
  }

  const salir = () => { localStorage.removeItem(LLAVE_SESION); setSesion(null); setPaso('correo'); setCodigo(''); setPrevia(null) }
  const campo = 'w-full border border-navy/40 bg-transparent px-3 py-3 text-[15px] outline-none transition focus:border-navy'
  const casilla = (
    <label className="flex cursor-pointer items-start gap-3 text-[13px]">
      <input type="checkbox" required checked={acepto} onChange={e => { setAcepto(e.target.checked); setError('') }} className="mt-[2px] h-4 w-4 flex-none accent-[#171B24]" />
      <span>{t.terminosAntes}<a href={terminos} target="_blank" rel="noopener" className="underline">{t.terminos}</a>{t.terminosY}<a href={privacidad} target="_blank" rel="noopener" className="underline">{t.privacidad}</a>{t.terminosDespues}</span>
    </label>
  )
  const av = previa?.avisos

  return (
    <div className={`r-fondo fixed inset-0 z-[60] flex items-end justify-center bg-navy-ink/60 md:items-center md:p-6 ${cerrando ? 'r-cerrando' : ''}`} onClick={cerrar}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} data-lenis-prevent
        className="r-panel sin-barra max-h-[92vh] w-full max-w-[520px] overflow-y-auto overscroll-contain bg-arena text-navy">
        <div className="flex items-start justify-between gap-4 bg-navy p-6 text-arena">
          <div>
            <p className="text-[12px] uppercase tracking-wide opacity-70">{club}</p>
            <p className="text-h3 uppercase">{plan.nombre.trim()}</p>
            <p className="mt-1 text-[15px]">{dinero(precioFinal(plan))} {plan.es_recurrente ? periodo(plan, t) : `· ${t.pagoUnico}`}</p>
          </div>
          <button type="button" onClick={cerrar} aria-label={t.cerrar} className="text-[26px] leading-none opacity-80 hover:opacity-100">×</button>
        </div>

        <div key={`${paso}-${sesion ? 's' : ''}`} className="r-sube flex flex-col gap-5 p-6">
          {paso === 'correo' ? (
            <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); enviarCodigo() }}>
              <p className="text-m">{t.correoAyuda}</p>
              <input type="email" required autoFocus autoComplete="email" placeholder={t.correo} value={email} onChange={e => setEmail(e.target.value)} className={campo} />
              <button type="submit" disabled={enviando} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.enviando : t.continuar}</button>
            </form>
          ) : paso === 'datos' ? (
            <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); enviarCodigo(true) }}>
              <p className="text-m">{t.nuevoAyuda}</p>
              <p className="text-[14px] opacity-70">{email}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input required autoFocus autoComplete="given-name" placeholder={t.nombre} value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} className={campo} />
                <input required autoComplete="family-name" placeholder={t.apellidos} value={f.apellidos} onChange={e => setF({ ...f, apellidos: e.target.value })} className={campo} />
              </div>
              <input type="tel" required autoComplete="tel" inputMode="tel" placeholder={t.celular} value={f.telefono} onChange={e => setF({ ...f, telefono: e.target.value })} className={campo} />
              {casilla}
              <button type="submit" disabled={enviando || !acepto} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.enviando : t.crearCuenta}</button>
              <button type="button" onClick={() => { setPaso('correo'); setNuevo(false) }} className="w-fit text-[13px] underline opacity-70">{t.cambiarCorreo}</button>
            </form>
          ) : paso === 'codigo' ? (
            <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); verificar() }}>
              <p className="text-m">{llenar(t.codigoAyuda, { email })}</p>
              <input inputMode="numeric" autoComplete="one-time-code" required autoFocus maxLength={8} placeholder="000000"
                value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, ''))} className={`${campo} text-center text-[24px] tracking-[0.4em]`} />
              <button type="submit" disabled={enviando || codigo.length < 6} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.enviando : t.verificar}</button>
              <div className="flex gap-4 text-[13px]">
                <button type="button" onClick={() => enviarCodigo(nuevo)} className="underline opacity-70">{t.reenviar}</button>
                <button type="button" onClick={() => { setPaso('correo'); setCodigo(''); setNuevo(false) }} className="underline opacity-70">{t.cambiarCorreo}</button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-[12px] uppercase tracking-wide opacity-70">{t.resumen}</p>
              <p className="text-[14px]">{llenar(t.comoCliente, { email: sesion?.email || '' })}</p>
              {!previa && !error ? <div className="h-24 animate-pulse bg-navy/5" /> : previa && (<>
                {/* Avisos antes de comprar: los mismos de la app */}
                {(av?.plan_actual || av?.cambio_sucursal) && (
                  <div className="flex flex-col gap-3">
                    <p className="text-[12px] uppercase tracking-wide opacity-70">{t.antesTitulo}</p>
                    {av.plan_actual && (
                      <Aviso icono="cola">
                        <p>{llenar(t.planActual, { plan: av.plan_actual.nombre, hasta: av.plan_actual.fecha_fin ? llenar(t.planActualHasta, { fecha: fecha(av.plan_actual.fecha_fin, lang) }) : '' })}</p>
                        <p>{av.plan_actual.fecha_fin
                          ? llenar(t.colaFecha, { nuevo: plan.nombre.trim(), fecha: fecha(av.plan_actual.fecha_fin, lang) })
                          : llenar(t.colaSinFecha, { nuevo: plan.nombre.trim() })}</p>
                        {av.plan_actual.renueva && <p className="opacity-75">{llenar(t.colaRenueva, { plan: av.plan_actual.nombre })}</p>}
                      </Aviso>
                    )}
                    {av.cambio_sucursal && (
                      <Aviso icono="sucursal" titulo={t.cambioTitulo}>
                        <p>{llenar(t.cambioTexto, { actual: av.cambio_sucursal.actual, destino: av.cambio_sucursal.destino })}</p>
                        {av.cambio_sucursal.accesos.length > 0 && <p>{llenar(t.cambioAccesos, { lista: av.cambio_sucursal.accesos.join(', ') })}</p>}
                        {av.cambio_sucursal.pierde && <p className="font-medium">{llenar(t.cambioPierde, { actual: av.cambio_sucursal.pierde })}</p>}
                      </Aviso>
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-2 border-y border-navy/25 py-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-m">{t.hoyPagas}</span>
                    <span className="text-[32px] font-medium leading-none">{dinero(previa.monto_hoy)}</span>
                  </div>
                  {previa.promo?.texto && <p className="text-[13px] opacity-75">{previa.promo.texto}</p>}
                  {previa.cobro_en
                    ? <p className="text-[13px] opacity-75">{llenar(t.hoyCero, { p: dinero(previa.primer_cobro || previa.precio), fecha: fecha(previa.cobro_en, lang) })}</p>
                    : plan.es_recurrente && <p className="text-[13px] opacity-75">{llenar(t.despues, { p: dinero(previa.precio), periodo: periodo(plan, t) })}</p>}
                </div>
                {casilla}
              </>)}
              <button type="button" disabled={enviando || !previa} onClick={pagar} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.redirigiendo : t.pagar}</button>
              <p className="flex gap-2 text-[12px] opacity-70">
                <svg viewBox="0 0 16 16" className="mt-[1px] h-4 w-4 flex-none" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><rect x="3" y="7" width="10" height="7" /><path d="M5.5 7V5a2.5 2.5 0 015 0v2" /></svg>
                {t.seguro}
              </p>
              <button type="button" onClick={salir} className="w-fit text-[13px] underline opacity-70">{t.otraCuenta}</button>
            </div>
          )}
          {error && <p className="border border-navy bg-navy/5 p-3 text-[14px]">{error}</p>}
        </div>
      </div>

      {alerta?.tipo === 'pausada' && av?.pausada && (
        <Alerta icono="pausa" titulo={t.pausadaTitulo} onCerrar={() => setAlerta(null)}
          acciones={[{ texto: t.entendido, principal: true }, { texto: t.cancelar, onClick: () => { setAlerta(null); cerrar() } }]}>
          {llenar(t.pausadaTexto, { plan: av.pausada.nombre, hasta: av.pausada.hasta ? llenar(t.pausadaHasta, { fecha: fecha(av.pausada.hasta, lang) }) : '' })}
        </Alerta>
      )}
      {alerta?.tipo === 'penalizacion' && (
        <Alerta icono="alerta" titulo={t.penalizacionTitulo} onCerrar={() => setAlerta(null)}
          acciones={[
            { texto: enviando ? t.redirigiendo : llenar(t.pagarPenalizacion, { p: dinero(alerta.monto) }), principal: true, deshabilitado: enviando, onClick: () => pagarPenalizacion(alerta.id) },
            { texto: t.whatsapp, href: whatsapp, externo: true },
          ]}>
          {alerta.texto}
        </Alerta>
      )}
    </div>
  )
}

// Recuadro de aviso del resumen (plan en cola, cambio de sucursal)
function Aviso({ icono, titulo, children }: { icono: 'cola' | 'sucursal'; titulo?: string; children: React.ReactNode }) {
  return (
    <div className="r-rebote flex gap-3 border border-navy p-4 text-[14px]">
      <svg viewBox="0 0 24 24" className="mt-[1px] h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        {icono === 'cola' ? <><rect x="4" y="4" width="16" height="5" /><rect x="4" y="13" width="16" height="5" strokeDasharray="2 2" /></>
          : <><path d="M12 21s-6-5.3-6-10a6 6 0 0112 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></>}
      </svg>
      <div className="flex flex-col gap-1.5">
        {titulo && <p className="font-medium uppercase">{titulo}</p>}
        {children}
      </div>
    </div>
  )
}