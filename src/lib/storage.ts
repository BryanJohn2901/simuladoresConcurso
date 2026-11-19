/**
 * Acesso ao localStorage sempre protegido por try/catch:
 * em aba anônima, armazenamento bloqueado ou cota cheia o site continua funcionando
 * (apenas sem salvar).
 */
import type { ProgressoProva, Resultado } from '../types'

const PREFIXO = 'simulado-pmsp'
const CHAVE_HISTORICO = `${PREFIXO}:historico`
const chaveProgresso = (provaId: string) => `${PREFIXO}:progresso:${provaId}`

function ler<T>(chave: string): T | null {
  try {
    const bruto = window.localStorage.getItem(chave)
    return bruto ? (JSON.parse(bruto) as T) : null
  } catch {
    return null
  }
}

function gravar(chave: string, valor: unknown): void {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem armazenamento disponível: segue sem salvar */
  }
}

function remover(chave: string): void {
  try {
    window.localStorage.removeItem(chave)
  } catch {
    /* ignora */
  }
}

export const lerProgresso = (provaId: string) => ler<ProgressoProva>(chaveProgresso(provaId))
export const salvarProgresso = (p: ProgressoProva) => gravar(chaveProgresso(p.provaId), p)
export const apagarProgresso = (provaId: string) => remover(chaveProgresso(provaId))

export function lerHistorico(): Resultado[] {
  const lista = ler<Resultado[]>(CHAVE_HISTORICO)
  return Array.isArray(lista) ? lista : []
}

export function adicionarAoHistorico(r: Resultado): void {
  gravar(CHAVE_HISTORICO, [r, ...lerHistorico().filter((x) => x.id !== r.id)])
}

export const limparHistorico = () => remover(CHAVE_HISTORICO)
