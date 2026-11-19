/**
 * Registro de todas as provas disponíveis no site.
 *
 * Para adicionar uma prova:
 *   1. crie o JSON em src/data/provas/<id>.json (formato em src/types.ts e no CLAUDE.md);
 *   2. importe-o abaixo e inclua na lista PROVAS (a ordem da lista é a ordem na tela inicial);
 *   3. rode `npm run validar` e `npm run build`.
 */
import type { Prova } from '../../types'
import vunesp2026 from './vunesp-2026.json'
import vunesp2025 from './vunesp-2025.json'

export const PROVAS: Prova[] = [vunesp2026 as Prova, vunesp2025 as Prova]

export function buscarProva(id: string): Prova | undefined {
  return PROVAS.find((p) => p.id === id)
}
