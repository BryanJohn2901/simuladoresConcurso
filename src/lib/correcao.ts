import { DISTRIBUICAO, type Letra, type Prova, type Resultado } from '../types'

/** Corrige a prova. Questão em branco conta como erro. */
export function corrigir(
  prova: Prova,
  respostas: Partial<Record<string, Letra>>,
  segundosGastos: number,
  tempoEsgotado: boolean,
): Resultado {
  const porDisciplina = DISTRIBUICAO.map(({ disciplina }) => {
    const questoes = prova.questoes.filter((q) => q.disciplina === disciplina)
    return {
      disciplina,
      total: questoes.length,
      acertos: questoes.filter((q) => respostas[q.id] === q.correta).length,
    }
  })
  return {
    id: `${prova.id}-${Date.now()}`,
    provaId: prova.id,
    provaTitulo: prova.titulo,
    data: new Date().toISOString(),
    acertos: porDisciplina.reduce((s, d) => s + d.acertos, 0),
    total: prova.questoes.length,
    notaMinima: prova.notaMinima,
    segundosGastos,
    porDisciplina,
    respostas,
    tempoEsgotado,
  }
}

export const aprovado = (r: Pick<Resultado, 'acertos' | 'notaMinima'>) => r.acertos >= r.notaMinima
