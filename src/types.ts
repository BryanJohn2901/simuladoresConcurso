/**
 * Tipos dos dados das provas.
 * O formato completo está documentado no CLAUDE.md (seção "Formato dos dados").
 */

export type Disciplina =
  | 'portugues'
  | 'matematica'
  | 'conhecimentos-gerais'
  | 'informatica'
  | 'administracao-publica'

export type Letra = 'A' | 'B' | 'C' | 'D' | 'E'

export const LETRAS: readonly Letra[] = ['A', 'B', 'C', 'D', 'E'] as const

/** Ordem e quantidade de questões exigidas pelo edital (60 no total). */
export const DISTRIBUICAO: readonly { disciplina: Disciplina; nome: string; quantidade: number }[] = [
  { disciplina: 'portugues', nome: 'Língua Portuguesa e Interpretação de Texto', quantidade: 20 },
  { disciplina: 'matematica', nome: 'Matemática', quantidade: 15 },
  { disciplina: 'conhecimentos-gerais', nome: 'Conhecimentos Gerais', quantidade: 15 },
  { disciplina: 'informatica', nome: 'Noções Básicas de Informática', quantidade: 5 },
  { disciplina: 'administracao-publica', nome: 'Noções de Administração Pública', quantidade: 5 },
]

export const NOME_DISCIPLINA: Record<Disciplina, string> = Object.fromEntries(
  DISTRIBUICAO.map((d) => [d.disciplina, d.nome]),
) as Record<Disciplina, string>

export interface TextoApoio {
  id: string
  titulo: string
  /** Texto corrido. Parágrafos separados por linha em branco ("\n\n"); quebras simples ("\n") são mantidas (poemas). */
  conteudo: string
  /** Autor, veículo, data. */
  fonte: string
  /** Caminho a partir de /public (ex.: "/img/vunesp-2026/tira.png"), para tiras e charges. */
  imagem?: string | null
  /** Descrição textual da imagem (acessibilidade). */
  imagemAlt?: string
}

export interface Questao {
  id: string
  numero: number
  disciplina: Disciplina
  assunto: string
  textoId: string | null
  enunciado: string
  imagem: string | null
  imagemAlt?: string
  alternativas: Record<Letra, string>
  correta: Letra
  justificativa: string
  origem: 'prova' | 'inedita'
  /** Ex.: "VUNESP 2026 — Aluno-Soldado PM-SP — questão 7" ou "Inédita (estilo VUNESP) — fatos de out/2026". */
  fonte: string
}

export interface FonteProva {
  descricao: string
  url: string
}

export interface Prova {
  id: string
  titulo: string
  descricao: string
  duracaoMinutos: number
  notaMinima: number
  /** Links dos cadernos e gabaritos usados. */
  fontes?: FonteProva[]
  textos: TextoApoio[]
  questoes: Questao[]
}

/* ---------- Estado salvo no navegador ---------- */

export interface ProgressoProva {
  provaId: string
  respostas: Partial<Record<string, Letra>>
  revisar: string[]
  indiceAtual: number
  /** Segundos já gastos (o cronômetro regressivo é derivado disso). */
  segundosGastos: number
  iniciadoEm: string
}

export interface ResultadoDisciplina {
  disciplina: Disciplina
  acertos: number
  total: number
}

export interface Resultado {
  id: string
  provaId: string
  provaTitulo: string
  data: string
  acertos: number
  total: number
  notaMinima: number
  segundosGastos: number
  porDisciplina: ResultadoDisciplina[]
  respostas: Partial<Record<string, Letra>>
  /** true se o envio foi automático por fim do tempo. */
  tempoEsgotado: boolean
}
