// src/components/ui/Alerta.tsx — alerta que entra rebotando, encima de todo (membresía en pausa, no-show pendiente, etc.)
// Se cierra con Esc, tocando afuera o con sus botones. Mientras está abierta la página de atrás no se mueve.
import { useEffect, useState, type ReactNode } from 'react'

export type Accion = { texto: string; onClick?: () => void; href?: string; externo?: boolean; principal?: boolean; deshabilitado?: boolean }

export default function Alerta({ titulo, children, acciones, onCerrar, icono = 'info' }: {
  titulo: string; children: ReactNode; acciones: Accion[]; onCerrar: () => void; icono?: 'info' | 'pausa' | 'alerta'
}) {
  const [cerrando, setCerrando] = useState(false)
  const cerrar = () => {
    if (cerrando) return
    setCerrando(true)
    setTimeout(onCerrar, document.documentElement.classList.contains('anim') ? 260 : 0)
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar() } }
    document.addEventListener('keydown', esc, true)
    const lenis = (window as any).lenis
    lenis?.stop()
    const antes = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc, true); document.documentElement.style.overflow = antes; if (!antes) lenis?.start() }
  }, [])

  return (
    <div className={`r-fondo fixed inset-0 z-[80] flex items-center justify-center bg-navy-ink/60 p-5 ${cerrando ? 'r-cerrando' : ''}`} onClick={e => { e.stopPropagation(); cerrar() }}>
      <div role="alertdialog" aria-modal="true" aria-label={titulo} onClick={e => e.stopPropagation()}
        className="r-rebote r-panel-salida flex w-full max-w-[420px] flex-col gap-4 bg-arena p-6 text-navy shadow-2xl">
        <div className="flex h-11 w-11 items-center justify-center border border-navy">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            {icono === 'pausa' ? <><path d="M9 6v12" /><path d="M15 6v12" /></>
              : icono === 'alerta' ? <><path d="M12 4l9 16H3z" /><path d="M12 10v4" /><path d="M12 17v.5" /></>
              : <><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><path d="M12 7.5v.5" /></>}
          </svg>
        </div>
        <p className="text-h3 uppercase">{titulo}</p>
        <div className="text-m">{children}</div>
        <div className="flex flex-col gap-2 pt-1">
          {acciones.map((a, i) => a.href
            ? <a key={i} href={a.href} target={a.externo ? '_blank' : undefined} rel={a.externo ? 'noopener' : undefined}
                className={`btn w-full ${a.principal ? 'btn-oscuro' : 'btn-borde-oscuro'}`}>{a.texto}</a>
            : <button key={i} type="button" disabled={a.deshabilitado} onClick={() => (a.onClick ? a.onClick() : cerrar())}
                className={`btn w-full disabled:opacity-50 ${a.principal ? 'btn-oscuro' : 'btn-borde-oscuro'}`}>{a.texto}</button>)}
        </div>
      </div>
    </div>
  )
}