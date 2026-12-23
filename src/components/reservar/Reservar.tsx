// src/components/reservar/Reservar.tsx — reservar clases desde la web (isla de React)
// 1) sucursal y día · 2) la clase · 3) ¿ya eres cliente Navy?
//    · Sí: entra con su correo y el código que le llega (la misma cuenta de la app) y reserva con su plan.
//    · No: clase muestra gratis (una por persona) con nombre, correo y celular.
// Todo pasa por el backend (/web/...): la web no habla directo con Supabase.
import { useEffect, useMemo, useState } from 'react'
import Alerta from '../ui/Alerta'

type T = Record<string, string>
type Clase = { id: string; nombre: string; horario: string; duracion: number; coach: string | null; capacidad: number; libres: number }
type Sesion = { token: string; email: string; expira: number }
type Hecho = { clase: string; cuando: string; sucursal: string; lugar: string | null; horario: string; muestra: boolean }
type Celda = { fila: number; columna: number; tipo?: string }
type Lugar = { id: string; numero: string; fila: number; columna: number; libre: boolean }
type Aviso = { titulo: string; texto: string; acciones?: ('membresias' | 'cliente' | 'muestra' | 'whatsapp')[] }

const API = (import.meta.env.PUBLIC_BACKEND_URL as string || '').replace(/\/$/, '')
const ZONA = 'America/Mexico_City'
const LLAVE_SESION = 'navy_sesion'

const diaClave = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: ZONA })              // 2026-12-21
const hora = (iso: string, lang: string) => new Date(iso).toLocaleTimeString(lang === 'en' ? 'en-US' : 'es-MX', { timeZone: ZONA, hour: 'numeric', minute: '2-digit' })
const llenar = (txt: string, v: Record<string, string | number>) => txt.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
const dinero = (n: number) => `$${Math.round(Number(n || 0)).toLocaleString('es-MX')}`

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

// Mapas del salón ya pedidos (por clase): se piden al pasar por "Reservar" y se reutilizan.
// Si en 8 s no llega, se cancela y el panel ofrece reintentar o seguir sin elegir lugar.
type DatosMapa = { layout: Celda[]; spots: Lugar[] }
const mapas = new Map<string, Promise<DatosMapa>>()
function pedirMapa(claseId: string, forzar = false): Promise<DatosMapa> {
  if (!forzar && mapas.has(claseId)) return mapas.get(claseId)!
  const control = new AbortController()
  const limite = setTimeout(() => control.abort(), 8000)
  const p = fetch(`${API}/web/clase/${claseId}/lugares`, { signal: control.signal })
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<DatosMapa> })
    .finally(() => clearTimeout(limite))
  p.catch(() => mapas.delete(claseId))
  mapas.set(claseId, p)
  return p
}

function calendario(h: Hecho, duracion = 60) {
  const ini = new Date(h.horario), fin = new Date(ini.getTime() + duracion * 60000)
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Navy: ${h.clase}`)}&dates=${f(ini)}/${f(fin)}&location=${encodeURIComponent(`Navy Training Center - ${h.sucursal}`)}`
}

export default function Reservar({ t, lang, clubs, whatsapp, membresias }: { t: T; lang: string; clubs: string[]; whatsapp: string; membresias: string }) {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
  const [club, setClub] = useState<string>(() => (params?.get('sucursal') && clubs.includes(params.get('sucursal')!) ? params.get('sucursal')! : clubs[0]))
  const [clases, setClases] = useState<Clase[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorHorario, setErrorHorario] = useState('')
  const dias = useMemo(() => Array.from({ length: 14 }, (_, i) => new Date(Date.now() + i * 86400000)), [])
  const [dia, setDia] = useState(diaClave(new Date()))
  const [elegida, setElegida] = useState<Clase | null>(null)
  const [hecho, setHecho] = useState<Hecho | null>(null)
  const [reservadas, setReservadas] = useState<string[]>([])
  const [regreso, setRegreso] = useState<'ok' | 'cancelado' | null>(null)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const pago = q.get('pago')
    if (pago === 'ok' || pago === 'cancelado') {
      setRegreso(pago); q.delete('pago'); q.delete('session_id')
      history.replaceState(null, '', window.location.pathname + (q.toString() ? `?${q}` : ''))
    }
  }, [])

  // Cargar el horario de la sucursal (14 días de una vez)
  useEffect(() => {
    let vivo = true
    setCargando(true); setErrorHorario('')
    pedir(`/horario?sucursal=${encodeURIComponent(club)}&dias=14`)
      .then(d => { if (vivo) setClases(d.clases || []) })
      .catch(() => { if (vivo) { setClases([]); setErrorHorario(t.errorHorario) } })
      .finally(() => { if (vivo) setCargando(false) })
    return () => { vivo = false }
  }, [club])

  // Si ya entró antes, marcar las clases que ya tiene reservadas
  useEffect(() => {
    const s = leerSesion()
    if (s) pedir('/mi-cuenta', {}, s.token).then(d => setReservadas(d.reservadas || [])).catch(() => {})
  }, [hecho])

  const delDia = clases.filter(c => diaClave(new Date(c.horario)) === dia && new Date(c.horario).getTime() + c.duracion * 60000 > Date.now())
  const conClases = new Set(clases.map(c => diaClave(new Date(c.horario))))

  if (hecho) return <Listo h={hecho} t={t} onOtra={() => { setHecho(null); setElegida(null) }} />

  return (
    <div className="flex flex-col gap-8">
      {regreso && (
        <div className="r-rebote flex items-center justify-between gap-3 border border-navy bg-navy/5 p-4">
          <p className="text-[15px]">{regreso === 'ok' ? t.penalizacionPagada : t.pagoCancelado}</p>
          <button type="button" onClick={() => setRegreso(null)} aria-label={t.cerrar} className="text-[24px] leading-none opacity-70 hover:opacity-100">×</button>
        </div>
      )}
      {/* Sucursal */}
      <div className="flex flex-col gap-3">
        <p className="text-[13px] uppercase tracking-wide opacity-70">{t.sucursal}</p>
        {/* En celular: lista desplegable; en compu: botones */}
        <select value={club} onChange={e => { setClub(e.target.value); setElegida(null) }} aria-label={t.sucursal}
          className="w-full appearance-none border border-navy bg-transparent bg-[length:12px] bg-[right_14px_center] bg-no-repeat px-3 py-3 pr-10 text-[15px] uppercase md:hidden"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2317191e' stroke-width='1.5'/%3E%3C/svg%3E\")" }}>
          {clubs.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="hidden flex-wrap gap-2 md:flex">
          {clubs.map(c => (
            <button key={c} type="button" onClick={() => { setClub(c); setElegida(null) }} aria-pressed={c === club}
              className={`btn !px-3 !py-2 !text-[13px] ${c === club ? 'btn-oscuro' : 'btn-borde-oscuro'}`}>{c}</button>
          ))}
        </div>
      </div>

      {/* Días */}
      <div className="sin-barra -mx-gutter flex gap-1 overflow-x-auto px-gutter">
        {dias.map(d => {
          const k = diaClave(d), activo = k === dia
          return (
            <button key={k} type="button" onClick={() => { setDia(k); setElegida(null) }}
              className={`r-dia flex min-w-[64px] flex-col items-center border px-3 py-2 ${activo ? 'border-navy bg-navy text-humo' : 'border-navy/30 hover:border-navy'} ${!conClases.has(k) && !cargando ? 'opacity-40' : ''}`}>
              <span className="text-[11px] uppercase">{d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { timeZone: ZONA, weekday: 'short' })}</span>
              <span className="text-[22px] font-medium leading-tight">{d.toLocaleDateString('es-MX', { timeZone: ZONA, day: 'numeric' })}</span>
              <span className="text-[11px] uppercase opacity-70">{d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { timeZone: ZONA, month: 'short' })}</span>
            </button>
          )
        })}
      </div>

      {/* Clases del día */}
      <div className="border-t border-navy">
        {cargando ? (
          [1, 2, 3, 4].map(i => <div key={i} className="h-[76px] animate-pulse border-b border-navy/20 bg-navy/5" />)
        ) : errorHorario ? (
          <p className="r-sube py-10 text-center text-m">{errorHorario}</p>
        ) : delDia.length === 0 ? (
          <p key={`${club}-${dia}-vacio`} className="r-sube py-10 text-center text-m opacity-70">{t.sinClases}</p>
        ) : delDia.map((c, i) => {
          const llena = c.libres <= 0, mia = reservadas.includes(c.id)
          return (
            <div key={`${club}-${dia}-${c.id}`} style={{ ['--i' as any]: i }} className="r-sube grid grid-cols-[78px_1fr_auto] items-center gap-3 border-b border-navy/25 py-4 md:grid-cols-[120px_1fr_auto_auto] md:gap-4">
              <span className="whitespace-nowrap text-[17px] font-medium md:text-[22px]">{hora(c.horario, lang)}</span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[16px] font-medium uppercase leading-tight md:text-[19px]">{c.nombre}</p>
                <p className="text-[13px] opacity-70">{[c.coach, `${c.duracion} min`].filter(Boolean).join(' · ')}</p>
              </div>
              <span className={`hidden text-[13px] md:block ${llena ? 'opacity-60' : ''}`}>
                {llena ? t.llena : llenar(c.libres === 1 ? t.lugar : t.lugares, { n: c.libres })}
              </span>
              {mia ? <span className="btn btn-borde-oscuro pointer-events-none !px-3 !py-2 !text-[13px] opacity-70">{t.yaReservada}</span>
                : <button type="button" disabled={llena} onClick={() => setElegida(c)}
                    onPointerEnter={() => !llena && pedirMapa(c.id).catch(() => {})} onFocus={() => !llena && pedirMapa(c.id).catch(() => {})}
                    onTouchStart={() => !llena && pedirMapa(c.id).catch(() => {})}
                    className="btn btn-oscuro !px-4 !py-2 !text-[13px] disabled:cursor-not-allowed disabled:opacity-40">{llena ? t.llena : t.reservar}</button>}
            </div>
          )
        })}
      </div>

      {elegida && <Panel clase={elegida} club={club} t={t} lang={lang} whatsapp={whatsapp} membresias={membresias}
        modoInicial={params?.get('modo') === 'muestra' ? 'muestra' : null}
        onCerrar={() => setElegida(null)} onListo={h => { setHecho(h); setElegida(null) }} />}
    </div>
  )
}

// ── Panel de reserva ──────────────────────────────────────────────────────────
function Panel({ clase, club, t, lang, whatsapp, membresias, modoInicial, onCerrar, onListo }: {
  clase: Clase; club: string; t: T; lang: string; whatsapp: string; membresias: string
  modoInicial: 'muestra' | null; onCerrar: () => void; onListo: (h: Hecho) => void
}) {
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion())
  const [modo, setModo] = useState<'elegir' | 'cliente' | 'muestra'>(sesion ? 'cliente' : modoInicial || 'elegir')
  // Mapa del salón: primero se elige lugar (si la clase tiene mapa) y luego se identifica
  const [mapa, setMapa] = useState<DatosMapa | null>(null)
  const [errorMapa, setErrorMapa] = useState(false)
  const [lugar, setLugar] = useState<Lugar | null>(null)
  const [enMapa, setEnMapa] = useState(true)
  const cargarMapa = (forzar = false) => {
    setErrorMapa(false); if (forzar) setMapa(null)
    pedirMapa(clase.id, forzar)
      .then(d => { setMapa(d); if (!d.layout?.length || !d.spots?.length) setEnMapa(false) })
      .catch(() => setErrorMapa(true))
  }
  useEffect(() => { cargarMapa() }, [clase.id])
  const sinElegirLugar = () => { setErrorMapa(false); setMapa({ layout: [], spots: [] }); setLugar(null); setEnMapa(false) }
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [alerta, setAlerta] = useState<null | { tipo: 'pausada'; texto: string } | { tipo: 'penalizacion'; id: string; monto: number; texto: string }>(null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [cerrando, setCerrando] = useState(false)
  const animado = () => document.documentElement.classList.contains('anim')
  const cerrar = () => { if (cerrando) return; setCerrando(true); setTimeout(onCerrar, animado() ? 260 : 0) }
  // cliente
  const [email, setEmail] = useState(sesion?.email || '')
  const [paso, setPaso] = useState<'correo' | 'codigo'>('correo')
  const [codigo, setCodigo] = useState('')
  // muestra
  const [f, setF] = useState({ nombre: '', apellidos: '', email: '', telefono: '' })

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    document.addEventListener('keydown', esc)
    // La página de atrás se congela mientras el popup está abierto (y el scroll suave se pausa)
    const lenis = (window as any).lenis
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; lenis?.start() }
  }, [])

  const manejar = (e: any) => {
    const c = e.codigo as string | undefined
    if (c === 'ya_tuvo_muestra') return setAviso({ titulo: t.yaTuvoTitulo, texto: e.message, acciones: ['membresias', 'cliente', 'whatsapp'] })
    if (c === 'es_cliente') return setAviso({ titulo: t.esClienteTitulo, texto: e.message, acciones: ['cliente'] })
    if (c === 'sin_cuenta') return setAviso({ titulo: t.sinCuentaTitulo, texto: e.message, acciones: ['muestra'] })
    if (c === 'membresia_pausada') return setAlerta({ tipo: 'pausada', texto: e.message })
    if (c === 'penalizacion_pendiente') return setAlerta({ tipo: 'penalizacion', id: e.datos?.penalizacion_id, monto: e.datos?.monto, texto: e.message })
    if (c === 'sin_plan' || c === 'plan_vencido' || c === 'sin_clases') return setAviso({ titulo: t.sinPlanTitulo, texto: e.message, acciones: ['membresias', 'whatsapp'] })
    if (c === 'spot_ocupado' || c === 'spot_invalido') { setLugar(null); setEnMapa(true); cargarMapa(true); return setError(e.message) }
    if (e.status === 401) { localStorage.removeItem(LLAVE_SESION); setSesion(null); setPaso('correo'); return setError(t.sesionVencida) }
    setError(e.message)
  }

  const reservarCliente = async (s: Sesion) => {
    const r = await pedir('/reservar', { method: 'POST', body: JSON.stringify({ clase_id: clase.id, spot_id: lugar?.id || null }) }, s.token)
    onListo({ clase: r.clase, cuando: r.cuando, sucursal: r.sucursal, lugar: r.lugar, horario: r.horario, muestra: false })
  }

  const enviarCodigo = async () => {
    setError(''); setEnviando(true)
    try { await pedir('/acceso/codigo', { method: 'POST', body: JSON.stringify({ email }) }); setPaso('codigo') }
    catch (e) { manejar(e) } finally { setEnviando(false) }
  }

  const entrarYReservar = async () => {
    setError(''); setEnviando(true)
    try {
      const d = await pedir('/acceso/verificar', { method: 'POST', body: JSON.stringify({ email, codigo }) })
      const s: Sesion = { token: d.token, email: d.email, expira: Date.now() + (d.expira_en || 3600) * 1000 }
      localStorage.setItem(LLAVE_SESION, JSON.stringify(s)); setSesion(s)
      await reservarCliente(s)
    } catch (e) { manejar(e) } finally { setEnviando(false) }
  }

  const reservarConSesion = async () => {
    if (!sesion) return
    setError(''); setEnviando(true)
    try { await reservarCliente(sesion) } catch (e) { manejar(e) } finally { setEnviando(false) }
  }

  const reservarMuestra = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setEnviando(true)
    try {
      const r = await pedir('/clase-muestra', { method: 'POST', body: JSON.stringify({ clase_id: clase.id, spot_id: lugar?.id || null, ...f }) })
      onListo({ clase: r.clase, cuando: r.cuando, sucursal: r.sucursal, lugar: r.lugar, horario: r.horario, muestra: true })
    } catch (err) { manejar(err) } finally { setEnviando(false) }
  }

  const pagarPenalizacion = async (id: string) => {
    if (!sesion) return
    setEnviando(true)
    try {
      const r = await pedir('/penalizacion/pagar', { method: 'POST', body: JSON.stringify({ penalizacion_id: id, lang }) }, sesion.token)
      window.location.href = r.url
    } catch (e: any) { setAlerta(null); setError(e.message); setEnviando(false) }
  }

  const salir = () => { localStorage.removeItem(LLAVE_SESION); setSesion(null); setPaso('correo'); setCodigo('') }
  const campo = 'w-full border border-navy/40 bg-transparent px-3 py-3 text-[15px] outline-none transition focus:border-navy'
  const fecha = new Date(clase.horario).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { timeZone: ZONA, weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className={`r-fondo fixed inset-0 z-[60] flex items-end justify-center bg-navy-ink/60 md:items-center md:p-6 ${cerrando ? 'r-cerrando' : ''}`} onClick={cerrar}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} data-lenis-prevent
        className="r-panel sin-barra max-h-[92vh] w-full max-w-[560px] overflow-y-auto overscroll-contain bg-arena text-navy">
        {/* Resumen de la clase */}
        <div className="flex items-start justify-between gap-4 bg-navy p-6 text-arena">
          <div>
            <p className="text-[12px] uppercase tracking-wide opacity-70">{club}</p>
            <p className="text-h3 uppercase">{clase.nombre}</p>
            <p className="mt-1 text-[15px] first-letter:uppercase">{fecha} · {hora(clase.horario, lang)}</p>
            {lugar && !enMapa && <button type="button" onClick={() => setEnMapa(true)} className="mt-2 text-[13px] underline opacity-80">{llenar(t.tuLugarCambiar, { n: lugar.numero })}</button>}
          </div>
          <button type="button" onClick={cerrar} aria-label={t.cerrar} className="text-[26px] leading-none opacity-80 hover:opacity-100">×</button>
        </div>

        <div key={errorMapa ? 'error-mapa' : !mapa ? 'cargando' : enMapa ? 'mapa' : aviso ? `aviso-${aviso.titulo}` : `${modo}-${paso}-${sesion ? 's' : ''}`}
          className="r-sube flex flex-col gap-5 p-6">
          {errorMapa ? (
            <div className="flex flex-col gap-4">
              <p className="text-m">{t.mapaError}</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-oscuro" onClick={() => cargarMapa(true)}>{t.reintentar}</button>
                <button type="button" className="btn btn-borde-oscuro" onClick={sinElegirLugar}>{t.sinLugar}</button>
              </div>
            </div>
          ) : !mapa ? (
            <div className="flex flex-col gap-3">
              <p className="text-[14px] opacity-70">{t.cargandoMapa}</p>
              <div className="h-48 animate-pulse bg-navy/5" />
            </div>
          ) : enMapa ? (
            <div className="flex flex-col gap-4">
              <p className="text-m">{t.eligeLugar}</p>
              <MapaSalon mapa={mapa} elegido={lugar} onElegir={setLugar} t={t} />
              {/* Fijo abajo del popup: siempre a la mano aunque el salón sea muy largo */}
              <div className="sticky bottom-0 -mx-6 -mb-6 border-t border-navy/20 bg-arena px-6 py-4">
                <button type="button" disabled={!lugar} onClick={() => { setError(''); setEnMapa(false) }} className="btn btn-oscuro w-full disabled:opacity-40">
                  {lugar ? llenar(t.continuarLugar, { n: lugar.numero }) : t.eligeUnLugar}
                </button>
              </div>
            </div>
          ) : aviso ? (
            <div className="r-rebote flex flex-col gap-4">
              <p className="text-h3 uppercase">{aviso.titulo}</p>
              <p className="text-m">{aviso.texto}</p>
              <div className="flex flex-wrap gap-3">
                {aviso.acciones?.includes('cliente') && <button type="button" className="btn btn-oscuro" onClick={() => { setAviso(null); setModo('cliente'); setEmail(f.email || email) }}>{t.entrarCuenta}</button>}
                {aviso.acciones?.includes('muestra') && <button type="button" className="btn btn-oscuro" onClick={() => { setAviso(null); setModo('muestra'); setF(x => ({ ...x, email })) }}>{t.quieroMuestra}</button>}
                {aviso.acciones?.includes('membresias') && <a className="btn btn-borde-oscuro" href={membresias}>{t.verMembresias}</a>}
                {aviso.acciones?.includes('whatsapp') && <a className="btn btn-borde-oscuro" href={whatsapp} target="_blank" rel="noopener">{t.whatsapp}</a>}
              </div>
              <button type="button" className="w-fit text-[13px] underline opacity-70" onClick={() => setAviso(null)}>{t.regresar}</button>
            </div>
          ) : modo === 'elegir' ? (
            <div className="flex flex-col gap-3">
              <p className="text-m">{t.pregunta}</p>
              <button type="button" onClick={() => setModo('cliente')} className="flex flex-col items-start gap-1 border border-navy p-4 text-left transition hover:bg-navy hover:text-arena">
                <span className="text-[17px] font-medium uppercase">{t.soyCliente}</span>
                <span className="text-[14px] opacity-75">{t.soyClienteSub}</span>
              </button>
              <button type="button" onClick={() => setModo('muestra')} className="flex flex-col items-start gap-1 border border-navy p-4 text-left transition hover:bg-navy hover:text-arena">
                <span className="text-[17px] font-medium uppercase">{t.primeraVez}</span>
                <span className="text-[14px] opacity-75">{t.primeraVezSub}</span>
              </button>
            </div>
          ) : modo === 'cliente' ? (
            sesion ? (
              <div className="flex flex-col gap-4">
                <p className="text-m">{llenar(t.comoCliente, { email: sesion.email })}</p>
                <button type="button" disabled={enviando} onClick={reservarConSesion} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.reservando : t.confirmar}</button>
                <button type="button" onClick={salir} className="w-fit text-[13px] underline opacity-70">{t.otraCuenta}</button>
              </div>
            ) : paso === 'correo' ? (
              <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); enviarCodigo() }}>
                <p className="text-m">{t.correoAyuda}</p>
                <input type="email" required autoFocus autoComplete="email" placeholder={t.correo} value={email} onChange={e => setEmail(e.target.value)} className={campo} />
                <button type="submit" disabled={enviando} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.enviando : t.mandarCodigo}</button>
                <button type="button" onClick={() => setModo('elegir')} className="w-fit text-[13px] underline opacity-70">{t.regresar}</button>
              </form>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); entrarYReservar() }}>
                <p className="text-m">{llenar(t.codigoAyuda, { email })}</p>
                <input inputMode="numeric" autoComplete="one-time-code" required autoFocus maxLength={8} placeholder="000000"
                  value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, ''))} className={`${campo} text-center text-[24px] tracking-[0.4em]`} />
                <button type="submit" disabled={enviando || codigo.length < 6} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.reservando : t.entrarReservar}</button>
                <div className="flex gap-4 text-[13px]">
                  <button type="button" onClick={enviarCodigo} className="underline opacity-70">{t.reenviar}</button>
                  <button type="button" onClick={() => { setPaso('correo'); setCodigo('') }} className="underline opacity-70">{t.cambiarCorreo}</button>
                </div>
              </form>
            )
          ) : (
            <form className="flex flex-col gap-3" onSubmit={reservarMuestra}>
              <p className="text-m">{t.muestraAyuda}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input required autoComplete="given-name" placeholder={t.nombre} value={f.nombre} onChange={e => setF({ ...f, nombre: e.target.value })} className={campo} />
                <input required autoComplete="family-name" placeholder={t.apellidos} value={f.apellidos} onChange={e => setF({ ...f, apellidos: e.target.value })} className={campo} />
              </div>
              <input type="email" required autoComplete="email" placeholder={t.correo} value={f.email} onChange={e => setF({ ...f, email: e.target.value })} className={campo} />
              <input type="tel" required autoComplete="tel" inputMode="tel" placeholder={t.celular} value={f.telefono} onChange={e => setF({ ...f, telefono: e.target.value })} className={campo} />
              <p className="text-[12px] opacity-70">{t.muestraLegal}</p>
              <button type="submit" disabled={enviando} className="btn btn-oscuro disabled:opacity-50">{enviando ? t.reservando : t.reservarMuestra}</button>
              <button type="button" onClick={() => setModo('elegir')} className="w-fit text-[13px] underline opacity-70">{t.regresar}</button>
            </form>
          )}
          {error && !aviso && <p className="border border-navy bg-navy/5 p-3 text-[14px]">{error}</p>}
        </div>
      </div>

      {alerta?.tipo === 'pausada' && (
        <Alerta icono="pausa" titulo={t.pausadaTitulo} onCerrar={() => setAlerta(null)}
          acciones={[{ texto: t.whatsapp, href: whatsapp, externo: true, principal: true }, { texto: t.cerrar }]}>
          {alerta.texto}
        </Alerta>
      )}
      {alerta?.tipo === 'penalizacion' && (
        <Alerta icono="alerta" titulo={t.penalizacionTitulo} onCerrar={() => setAlerta(null)}
          acciones={[
            { texto: enviando ? t.abriendoPago : llenar(t.pagarPenalizacion, { p: dinero(alerta.monto) }), principal: true, deshabilitado: enviando, onClick: () => pagarPenalizacion(alerta.id) },
            { texto: t.whatsapp, href: whatsapp, externo: true },
          ]}>
          {alerta.texto}
        </Alerta>
      )}
    </div>
  )
}

// ── Mapa del salón (el mismo de la app y el CRM: layout del room + room_spots) ─
function MapaSalon({ mapa, elegido, onElegir, t }: { mapa: { layout: Celda[]; spots: Lugar[] }; elegido: Lugar | null; onElegir: (l: Lugar) => void; t: T }) {
  const minC = Math.min(...mapa.layout.map(c => c.columna)), maxC = Math.max(...mapa.layout.map(c => c.columna))
  const minF = Math.min(...mapa.layout.map(c => c.fila)), maxF = Math.max(...mapa.layout.map(c => c.fila))
  const cols = maxC - minC + 1, filas = maxF - minF + 1
  const libres = mapa.spots.filter(s => s.libre).length
  return (
    <div className="flex flex-col gap-3">
      <div className="sin-barra overflow-x-auto bg-navy/5 p-3">
        <div className="mx-auto grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(34px, 1fr))`, gridTemplateRows: `repeat(${filas}, auto)`, maxWidth: cols * 54 }}>
          {mapa.layout.map((celda, i) => {
            const pos = { gridColumn: celda.columna - minC + 1, gridRow: celda.fila - minF + 1 }
            if (celda.tipo === 'Coach') return <div key={i} style={pos} className="r-pop flex aspect-square items-center justify-center bg-navy text-[9px] font-medium uppercase text-arena">Coach</div>
            if (celda.tipo === 'Entrada') return <div key={i} style={pos} className="flex aspect-square items-center justify-center border border-dashed border-navy/40 text-[9px] uppercase opacity-70">{t.entrada}</div>
            const sp = mapa.spots.find(x => x.fila === celda.fila && x.columna === celda.columna)
            if (!sp) return null
            const sel = elegido?.id === sp.id
            return (
              <button key={i} type="button" style={{ ...pos, ['--i' as any]: Math.min(i, 40) }} disabled={!sp.libre} onClick={() => onElegir(sp)} aria-pressed={sel}
                aria-label={`${t.lugarN} ${sp.numero}${sp.libre ? '' : ` · ${t.ocupado}`}`}
                className={`r-pop r-lugar flex aspect-square items-center justify-center border text-[12px] font-medium ${
                  !sp.libre ? 'cursor-not-allowed border-navy/15 bg-navy/15 text-navy/35 line-through'
                  : sel ? 'border-navy bg-navy text-arena' : 'border-navy/50 bg-arena hover:border-navy hover:bg-navy/10'}`}>
                {sp.numero}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 text-[12px]">
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 border border-navy/50 bg-arena" />{llenar(t.libresN, { n: libres })}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 bg-navy" />{t.tuLugarLeyenda}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 bg-navy/15" />{t.ocupado}</span>
      </div>
    </div>
  )
}

// ── Reserva lista ─────────────────────────────────────────────────────────────
function Listo({ h, t, onOtra }: { h: Hecho; t: T; onOtra: () => void }) {
  return (
    <div className="r-sube flex flex-col items-start gap-6 border border-navy p-6 md:p-10">
      <p className="text-[12px] uppercase tracking-wide opacity-70">{h.muestra ? t.listoMuestra : t.listoReserva}</p>
      <p className="text-h2 uppercase">{t.listoTitulo}</p>
      <div className="grid w-full gap-1 border-y border-navy py-4 text-m">
        <p className="text-[19px] font-medium uppercase">{h.clase}</p>
        <p className="first-letter:uppercase">{h.cuando}</p>
        <p>{h.sucursal}{h.lugar ? ` · ${llenar(t.tuLugar, { n: h.lugar })}` : ''}</p>
      </div>
      <p className="text-m">{h.muestra ? t.listoTextoMuestra : t.listoTexto}</p>
      <div className="flex flex-wrap gap-3">
        <a className="btn btn-oscuro" href={calendario(h)} target="_blank" rel="noopener">{t.calendario}</a>
        <button type="button" className="btn btn-borde-oscuro" onClick={onOtra}>{t.otra}</button>
      </div>
    </div>
  )
}