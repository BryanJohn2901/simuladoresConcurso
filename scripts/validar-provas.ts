/**
 * Valida todos os JSON em src/data/provas/ e o registro em index.ts.
 * Uso: npm run validar   (sai com código 1 se houver erro)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DISTRIBUICAO, LETRAS, type Prova } from '../src/types'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pastaProvas = join(raiz, 'src/data/provas')
const pastaPublic = join(raiz, 'public')

const DISCIPLINAS = DISTRIBUICAO.map((d) => d.disciplina) as string[]
let totalErros = 0
let totalAvisos = 0

function validarProva(arquivo: string): void {
  const erros: string[] = []
  const avisos: string[] = []
  const erro = (msg: string) => erros.push(msg)
  const vazio = (v: unknown) => typeof v !== 'string' || v.trim() === ''

  let prova: Prova
  try {
    prova = JSON.parse(readFileSync(join(pastaProvas, arquivo), 'utf8'))
  } catch (e) {
    console.error(`\n✗ ${arquivo}: JSON inválido — ${(e as Error).message}`)
    totalErros++
    return
  }

  // Cabeçalho
  if (vazio(prova.id)) erro('campo "id" vazio')
  else if (`${prova.id}.json` !== arquivo) erro(`"id" (${prova.id}) deve ser igual ao nome do arquivo sem .json`)
  if (vazio(prova.titulo)) erro('campo "titulo" vazio')
  if (vazio(prova.descricao)) erro('campo "descricao" vazio')
  if (prova.duracaoMinutos !== 300) avisos.push(`duracaoMinutos = ${prova.duracaoMinutos} (edital: 300)`)
  if (prova.notaMinima !== 30) avisos.push(`notaMinima = ${prova.notaMinima} (edital: 30)`)
  if (!Array.isArray(prova.textos)) erro('"textos" deve ser uma lista')
  if (!Array.isArray(prova.questoes)) {
    erro('"questoes" deve ser uma lista')
    return relatar(arquivo, erros, avisos)
  }

  // Textos de apoio
  const idsTextos = new Set<string>()
  for (const t of prova.textos ?? []) {
    const onde = `texto "${t.id}"`
    if (vazio(t.id)) erro('texto sem "id"')
    else if (idsTextos.has(t.id)) erro(`${onde}: id repetido`)
    idsTextos.add(t.id)
    if (vazio(t.titulo)) erro(`${onde}: "titulo" vazio`)
    if (vazio(t.conteudo)) erro(`${onde}: "conteudo" vazio`)
    if (vazio(t.fonte)) erro(`${onde}: "fonte" vazia`)
    if (t.imagem) checarImagem(t.imagem, onde, erro)
  }

  // Quantidade e ordem
  const qs = prova.questoes
  if (qs.length !== 60) erro(`tem ${qs.length} questões; o edital exige exatamente 60`)

  const esperado: string[] = DISTRIBUICAO.flatMap((d) => Array<string>(d.quantidade).fill(d.disciplina))
  for (const d of DISTRIBUICAO) {
    const n = qs.filter((q) => q.disciplina === d.disciplina).length
    if (n !== d.quantidade) erro(`${d.nome}: ${n} questões (esperado ${d.quantidade})`)
  }
  qs.forEach((q, i) => {
    if (esperado[i] && q.disciplina !== esperado[i])
      erro(`posição ${i + 1} (q ${q.numero ?? '?'}): disciplina "${q.disciplina}", esperado "${esperado[i]}" — ordem: 20 PT, 15 MAT, 15 CG, 5 INF, 5 ADM`)
  })

  // Questões
  const ids = new Set<string>()
  const numeros = new Set<number>()
  const textosUsados = new Set<string>()
  qs.forEach((q, i) => {
    const onde = `questão ${q.numero ?? `#${i + 1}`} (${q.id ?? 'sem id'})`
    if (vazio(q.id)) erro(`${onde}: "id" vazio`)
    else if (ids.has(q.id)) erro(`${onde}: id repetido`)
    ids.add(q.id)

    if (!Number.isInteger(q.numero) || q.numero < 1 || q.numero > 60) erro(`${onde}: "numero" deve ser inteiro de 1 a 60`)
    else if (numeros.has(q.numero)) erro(`${onde}: número repetido`)
    else if (q.numero !== i + 1) erro(`${onde}: está na posição ${i + 1}; os números devem seguir a ordem 1..60`)
    numeros.add(q.numero)

    if (!DISCIPLINAS.includes(q.disciplina)) erro(`${onde}: disciplina inválida "${q.disciplina}"`)
    if (vazio(q.assunto)) erro(`${onde}: "assunto" vazio`)
    if (vazio(q.enunciado)) erro(`${onde}: "enunciado" vazio`)

    const alts = q.alternativas ?? ({} as Record<string, string>)
    const chaves = Object.keys(alts).sort().join('')
    if (chaves !== 'ABCDE') erro(`${onde}: alternativas devem ser exatamente A, B, C, D, E (tem: ${chaves || 'nenhuma'})`)
    for (const l of LETRAS) if (vazio(alts[l])) erro(`${onde}: alternativa ${l} vazia`)
    const textosAlt = LETRAS.map((l) => (alts[l] ?? '').trim().toLowerCase())
    if (new Set(textosAlt).size !== textosAlt.length) erro(`${onde}: há alternativas com texto idêntico`)
    if (!LETRAS.includes(q.correta)) erro(`${onde}: "correta" deve ser A, B, C, D ou E (está "${q.correta}")`)

    if (q.textoId !== null && q.textoId !== undefined) {
      if (!idsTextos.has(q.textoId)) erro(`${onde}: textoId "${q.textoId}" não existe em "textos"`)
      textosUsados.add(q.textoId)
    }
    if (q.imagem !== null && q.imagem !== undefined) checarImagem(q.imagem, onde, erro)

    if (vazio(q.justificativa)) erro(`${onde}: "justificativa" vazia`)
    if (vazio(q.fonte)) erro(`${onde}: "fonte" vazia`)
    if (q.origem !== 'prova' && q.origem !== 'inedita') erro(`${onde}: "origem" deve ser "prova" ou "inedita"`)
    if (q.origem === 'inedita' && !/in[eé]dita/i.test(q.fonte)) erro(`${onde}: questão inédita deve dizer "inédita" na fonte`)
    if (q.origem === 'prova' && /in[eé]dita/i.test(q.fonte)) erro(`${onde}: origem "prova" mas a fonte diz "inédita"`)
    if (q.disciplina === 'administracao-publica' && !/art\.|artigo/i.test(q.justificativa))
      avisos.push(`${onde}: justificativa de Administração Pública sem citar artigo`)
  })

  for (const id of idsTextos) if (!textosUsados.has(id)) avisos.push(`texto "${id}" não é usado por nenhuma questão`)

  relatar(arquivo, erros, avisos, prova)
}

function checarImagem(caminho: string, onde: string, erro: (m: string) => void) {
  if (typeof caminho !== 'string' || !caminho.startsWith('/')) {
    erro(`${onde}: imagem "${caminho}" deve começar com "/" (caminho a partir de public/)`)
    return
  }
  if (!existsSync(join(pastaPublic, caminho))) erro(`${onde}: imagem não encontrada em public${caminho}`)
}

function relatar(arquivo: string, erros: string[], avisos: string[], prova?: Prova) {
  totalErros += erros.length
  totalAvisos += avisos.length
  const ineditas = prova?.questoes?.filter((q) => q.origem === 'inedita').length ?? 0
  const gab = prova?.questoes?.reduce<Record<string, number>>((acc, q) => ((acc[q.correta] = (acc[q.correta] ?? 0) + 1), acc), {})
  const resumo = prova ? ` — ${prova.questoes.length} questões, ${ineditas} inéditas, gabarito ${LETRAS.map((l) => `${l}:${gab?.[l] ?? 0}`).join(' ')}` : ''
  console.log(`\n${erros.length ? '✗' : '✓'} ${arquivo}${resumo}`)
  for (const e of erros) console.log(`   ERRO  ${e}`)
  for (const a of avisos) console.log(`   aviso ${a}`)
}

function validarIndice(arquivos: string[]) {
  const indice = readFileSync(join(pastaProvas, 'index.ts'), 'utf8')
  for (const a of arquivos) {
    if (!indice.includes(`./${a}'`) && !indice.includes(`./${a}"`)) {
      console.log(`\n✗ index.ts: ${a} não está importado em src/data/provas/index.ts`)
      totalErros++
    }
  }
}

const arquivos = readdirSync(pastaProvas).filter((f) => f.endsWith('.json')).sort()
if (arquivos.length === 0) {
  console.error('Nenhum JSON em src/data/provas/')
  process.exit(1)
}
console.log(`Validando ${arquivos.length} prova(s) em src/data/provas/`)
arquivos.forEach(validarProva)
validarIndice(arquivos)

console.log(`\n${totalErros === 0 ? '✓ Tudo certo.' : `✗ ${totalErros} erro(s).`}${totalAvisos ? ` ${totalAvisos} aviso(s).` : ''}`)
process.exit(totalErros === 0 ? 0 : 1)
