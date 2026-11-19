import { useEffect, useState } from 'react'

/**
 * Roteamento mínimo por hash (#/prova/<id>, #/resultado/<id>).
 * Funciona em hospedagem estática sem configuração extra.
 */
export type Rota =
  | { tela: 'inicio' }
  | { tela: 'prova'; provaId: string }
  | { tela: 'resultado'; resultadoId: string }

function lerRota(): Rota {
  const partes = window.location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  if (partes[0] === 'prova' && partes[1]) return { tela: 'prova', provaId: partes[1] }
  if (partes[0] === 'resultado' && partes[1]) return { tela: 'resultado', resultadoId: partes[1] }
  return { tela: 'inicio' }
}

export function irPara(rota: Rota): void {
  const hash =
    rota.tela === 'prova'
      ? `#/prova/${encodeURIComponent(rota.provaId)}`
      : rota.tela === 'resultado'
        ? `#/resultado/${encodeURIComponent(rota.resultadoId)}`
        : '#/'
  if (window.location.hash !== hash) window.location.hash = hash
  window.scrollTo(0, 0)
}

export function useRota(): Rota {
  const [rota, setRota] = useState<Rota>(lerRota)
  useEffect(() => {
    const ouvir = () => setRota(lerRota())
    window.addEventListener('hashchange', ouvir)
    return () => window.removeEventListener('hashchange', ouvir)
  }, [])
  return rota
}
