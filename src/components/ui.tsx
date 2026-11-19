import { Fragment, useEffect, useRef, type ReactNode } from 'react'

/**
 * Texto com marcação mínima vinda dos JSON:
 *  - "**trecho**" vira negrito (os "destaques" das questões);
 *  - linha em branco separa parágrafos; quebra simples é mantida (poemas, listas).
 */
export function RichText({ texto, className = '' }: { texto: string; className?: string }) {
  const paragrafos = texto.split(/\n{2,}/)
  return (
    <div className={className}>
      {paragrafos.map((p, i) => (
        <p key={i} className="mb-3 last:mb-0 whitespace-pre-line">
          <Inline texto={p} />
        </p>
      ))}
    </div>
  )
}

export function Inline({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {partes.map((parte, i) =>
        parte.startsWith('**') && parte.endsWith('**') ? (
          <strong key={i} className="font-bold underline decoration-ouro-500 decoration-2 underline-offset-2">
            {parte.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{parte}</Fragment>
        ),
      )}
    </>
  )
}

export function EtiquetaInedita() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-ouro-500 bg-ouro-100 px-2.5 py-0.5 text-xs font-semibold text-marinho-900">
      ✦ Questão inédita (estilo VUNESP)
    </span>
  )
}

export function Botao({
  children,
  variante = 'primario',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: 'primario' | 'secundario' | 'perigo' | 'fantasma' | 'ouro'
}) {
  const estilos = {
    primario: 'bg-marinho-900 text-white hover:bg-marinho-800 disabled:bg-slate-400',
    secundario:
      'bg-white text-marinho-900 border border-marinho-900/25 hover:border-marinho-900 hover:bg-marinho-50 disabled:text-slate-400 disabled:border-slate-200',
    perigo: 'bg-vermelho-600 text-white hover:bg-vermelho-700',
    fantasma: 'text-marinho-900 hover:bg-marinho-100',
    ouro: 'bg-ouro-500 text-marinho-950 hover:bg-ouro-600 hover:text-white',
  }[variante]
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-base font-semibold transition-colors ${estilos} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

/** Diálogo modal simples e acessível (Esc fecha quando houver onFechar). */
export function Modal({
  titulo,
  children,
  acoes,
  onFechar,
}: {
  titulo: string
  children: ReactNode
  acoes: ReactNode
  onFechar?: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
    if (!onFechar) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onFechar])
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-marinho-950/60 p-4 sm:items-center"
      onClick={onFechar}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-3 text-xl font-bold text-marinho-900">{titulo}</h2>
        <div className="mb-6 text-slate-700">{children}</div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{acoes}</div>
      </div>
    </div>
  )
}

export function Cabecalho({ children, fixo = true }: { children?: ReactNode; fixo?: boolean }) {
  return (
    <header
      className={`border-b-4 border-ouro-500 bg-marinho-900 text-white ${fixo ? 'sticky top-0 z-30 shadow-md' : ''}`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">{children}</div>
    </header>
  )
}

/** Imagem que abre em tamanho original numa nova aba (útil no celular). */
export function ImagemAmpliavel({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <a href={src} target="_blank" rel="noopener" title="Abrir imagem em tamanho original" className="block">
      <img src={src} alt={alt} className={className} loading="lazy" />
    </a>
  )
}

export function Marca({ onClick, compacta = false }: { onClick?: () => void; compacta?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2 text-left" title="Voltar ao início">
      <svg viewBox="0 0 64 64" className="h-8 w-8 shrink-0" aria-hidden="true">
        <path d="M32 6l22 8v16c0 14-9.5 23-22 28C19.5 53 10 44 10 30V14z" fill="none" stroke="#c9a227" strokeWidth="5" />
        <path d="M22 32l7 7 13-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`leading-tight ${compacta ? 'hidden sm:block' : ''}`}>
        <span className="block text-base font-extrabold tracking-wide whitespace-nowrap">SIMULADO PM-SP</span>
        <span className="block text-xs text-marinho-100 whitespace-nowrap">Soldado · banca VUNESP</span>
      </span>
    </button>
  )
}
