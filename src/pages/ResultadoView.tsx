import { useState } from 'react'
import { aprovado } from '../lib/correcao'
import { dataHora, duracao, porcentagem } from '../lib/formatar'
import { irPara } from '../lib/rota'
import { apagarProgresso } from '../lib/storage'
import { Botao, Cabecalho, EtiquetaInedita, ImagemAmpliavel, Inline, Marca, RichText } from '../components/ui'
import { caminhoImagem } from './ProvaView'
import { LETRAS, NOME_DISCIPLINA, type Prova, type Questao, type Resultado } from '../types'

type Filtro = 'todas' | 'erradas' | 'branco' | 'certas'

export default function ResultadoView({ prova, resultado }: { prova: Prova; resultado: Resultado }) {
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const ok = aprovado(resultado)
  const pct = porcentagem(resultado.acertos, resultado.total)

  const situacao = (q: Questao) => {
    const r = resultado.respostas[q.id]
    if (!r) return 'branco'
    return r === q.correta ? 'certa' : 'errada'
  }

  const contagem = { certas: 0, erradas: 0, branco: 0 }
  for (const q of prova.questoes) {
    const s = situacao(q)
    if (s === 'certa') contagem.certas++
    else if (s === 'errada') contagem.erradas++
    else contagem.branco++
  }

  const lista = prova.questoes.filter((q) => {
    const s = situacao(q)
    if (filtro === 'certas') return s === 'certa'
    if (filtro === 'erradas') return s === 'errada'
    if (filtro === 'branco') return s === 'branco'
    return true
  })

  const refazer = () => {
    apagarProgresso(prova.id)
    irPara({ tela: 'prova', provaId: prova.id })
  }

  const filtros: { id: Filtro; nome: string; n: number }[] = [
    { id: 'todas', nome: 'Todas', n: prova.questoes.length },
    { id: 'erradas', nome: 'Erradas', n: contagem.erradas },
    { id: 'branco', nome: 'Em branco', n: contagem.branco },
    { id: 'certas', nome: 'Certas', n: contagem.certas },
  ]

  return (
    <>
      <Cabecalho>
        <Marca onClick={() => irPara({ tela: 'inicio' })} />
      </Cabecalho>

      <section className="bg-marinho-900 text-white">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-8">
          <p className="text-sm text-marinho-100">
            {resultado.provaTitulo} · {dataHora(resultado.data)}
          </p>
          {resultado.tempoEsgotado && (
            <p className="mt-3 rounded-lg bg-vermelho-600 px-3 py-2 text-sm font-semibold">
              ⏱ O tempo acabou e a prova foi enviada automaticamente.
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
            <div>
              <p className="text-sm uppercase tracking-widest text-ouro-500">Nota</p>
              <p className="text-6xl font-extrabold tabular-nums sm:text-7xl">
                {resultado.acertos}
                <span className="text-3xl font-bold text-marinho-100">/{resultado.total}</span>
              </p>
              <p className="text-xl text-marinho-100">{pct}% de acertos</p>
            </div>
            <div>
              <p
                className={`inline-block rounded-xl px-5 py-3 text-2xl font-extrabold ${
                  ok ? 'bg-verde-700 text-white' : 'bg-vermelho-600 text-white'
                }`}
              >
                {ok ? 'Habilitado' : 'Não habilitado'}
              </p>
              <p className="mt-2 max-w-sm text-sm text-marinho-100">
                Mínimo do edital: {resultado.notaMinima} pontos na prova objetiva. No concurso real ainda contam a
                redação (Parte II) e a classificação final.
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid gap-6 md:grid-cols-[1fr_auto]">
          <section className="overflow-x-auto rounded-2xl border border-marinho-900/10 bg-white shadow-sm">
            <table className="w-full text-left text-base">
              <caption className="px-4 pt-4 text-left text-lg font-bold text-marinho-900">Por disciplina</caption>
              <thead>
                <tr className="border-b border-marinho-900/10 text-sm text-slate-500">
                  <th className="px-4 py-2 font-medium">Disciplina</th>
                  <th className="px-4 py-2 text-right font-medium">Acertos</th>
                  <th className="px-4 py-2 text-right font-medium">%</th>
                </tr>
              </thead>
              <tbody>
                {resultado.porDisciplina.map((d) => {
                  const p = porcentagem(d.acertos, d.total)
                  return (
                    <tr key={d.disciplina} className="border-b border-marinho-900/5 last:border-0">
                      <td className="px-4 py-2.5">
                        {NOME_DISCIPLINA[d.disciplina]}
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-marinho-100" aria-hidden="true">
                          <div
                            className={`h-full ${p >= 50 ? 'bg-marinho-700' : 'bg-vermelho-600'}`}
                            style={{ width: `${p}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                        {d.acertos}/{d.total}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{p}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-marinho-900/10 bg-white p-5 shadow-sm md:w-64">
            <div>
              <p className="text-sm text-slate-500">Tempo gasto</p>
              <p className="text-2xl font-bold text-marinho-900">{duracao(resultado.segundosGastos)}</p>
              <p className="text-sm text-slate-500">de {duracao(prova.duracaoMinutos * 60)} (inclui a redação no dia real)</p>
            </div>
            <div className="text-sm text-slate-600">
              <span className="text-verde-700">{contagem.certas} certas</span> ·{' '}
              <span className="text-vermelho-700">{contagem.erradas} erradas</span> · {contagem.branco} em branco
            </div>
            <Botao onClick={refazer}>Refazer esta prova</Botao>
            <Botao variante="secundario" onClick={() => irPara({ tela: 'inicio' })}>
              Voltar ao início
            </Botao>
          </section>
        </div>

        <section className="mt-10">
          <h2 className="mb-3 text-2xl font-bold text-marinho-900">Correção</h2>
          <p className="mb-4 text-sm text-slate-600">Questões em branco contam como erro na nota.</p>
          <div role="tablist" aria-label="Filtrar questões" className="mb-5 flex flex-wrap gap-2">
            {filtros.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filtro === f.id}
                onClick={() => setFiltro(f.id)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                  filtro === f.id
                    ? 'border-marinho-900 bg-marinho-900 text-white'
                    : 'border-marinho-900/20 bg-white text-marinho-900 hover:border-marinho-900'
                }`}
              >
                {f.nome} ({f.n})
              </button>
            ))}
          </div>

          {lista.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-marinho-900/20 bg-white p-6 text-slate-600">
              Nenhuma questão neste filtro.
            </p>
          ) : (
            <ol className="space-y-5">
              {lista.map((q) => (
                <ItemCorrecao key={q.id} prova={prova} questao={q} resposta={resultado.respostas[q.id]} />
              ))}
            </ol>
          )}
        </section>
      </main>
    </>
  )
}

function ItemCorrecao({ prova, questao, resposta }: { prova: Prova; questao: Questao; resposta?: string }) {
  const texto = questao.textoId ? prova.textos.find((t) => t.id === questao.textoId) : undefined
  const situacao = !resposta ? 'branco' : resposta === questao.correta ? 'certa' : 'errada'
  const selo = {
    certa: 'bg-verde-50 text-verde-700 border-verde-700/30',
    errada: 'bg-vermelho-50 text-vermelho-700 border-vermelho-600/30',
    branco: 'bg-slate-100 text-slate-700 border-slate-300',
  }[situacao]

  return (
    <li className="rounded-2xl border border-marinho-900/10 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full bg-marinho-900 px-3 py-0.5 font-bold text-white">{questao.numero}</span>
        <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${selo}`}>
          {situacao === 'certa' ? '✓ Certa' : situacao === 'errada' ? '✗ Errada' : '— Em branco'}
        </span>
        <span className="text-slate-600">
          {NOME_DISCIPLINA[questao.disciplina]} · {questao.assunto}
        </span>
        {questao.origem === 'inedita' && <EtiquetaInedita />}
      </div>

      {texto && (
        <details className="mb-3 rounded-lg bg-marinho-50 px-3 py-2">
          <summary className="cursor-pointer text-sm font-semibold text-marinho-900">
            Ver texto de apoio: {texto.titulo}
          </summary>
          <div className="mt-3">
            {texto.imagem && (
              <ImagemAmpliavel
                src={caminhoImagem(texto.imagem)}
                alt={texto.imagemAlt ?? texto.titulo}
                className="mb-3 w-full max-w-2xl rounded-lg border border-marinho-900/10 bg-white"
              />
            )}
            <RichText texto={texto.conteudo} className="leitura text-base text-slate-800" />
            <p className="mt-2 text-sm italic text-slate-500">({texto.fonte})</p>
          </div>
        </details>
      )}

      <RichText texto={questao.enunciado} className="mb-3" />
      {questao.imagem && (
        <ImagemAmpliavel
          src={caminhoImagem(questao.imagem)}
          alt={questao.imagemAlt ?? 'Figura da questão'}
          className="mb-3 max-h-96 w-auto max-w-full rounded-lg border border-marinho-900/10"
        />
      )}

      <ul className="mb-4 space-y-1.5">
        {LETRAS.map((letra) => {
          const correta = letra === questao.correta
          const minha = letra === resposta
          return (
            <li
              key={letra}
              className={`flex gap-2 rounded-lg border px-3 py-2 text-base ${
                correta
                  ? 'border-verde-700/40 bg-verde-50'
                  : minha
                    ? 'border-vermelho-600/40 bg-vermelho-50'
                    : 'border-transparent'
              }`}
            >
              <strong className="w-5 shrink-0">{letra}</strong>
              <span className="flex-1">
                <Inline texto={questao.alternativas[letra]} />
              </span>
              {correta && <span className="shrink-0 text-sm font-semibold text-verde-700">gabarito</span>}
              {minha && !correta && <span className="shrink-0 text-sm font-semibold text-vermelho-700">sua resposta</span>}
            </li>
          )
        })}
      </ul>

      <p className="mb-2 text-sm text-slate-600">
        Sua resposta: <strong>{resposta ?? 'em branco'}</strong> · Gabarito: <strong>{questao.correta}</strong>
      </p>
      <div className="rounded-lg border-l-4 border-ouro-500 bg-ouro-100/60 px-4 py-3">
        <p className="mb-1 text-sm font-bold text-marinho-900">Por quê?</p>
        <RichText texto={questao.justificativa} className="text-base" />
      </div>
      <p className="mt-3 text-sm text-slate-500">Fonte: {questao.fonte}</p>
    </li>
  )
}
