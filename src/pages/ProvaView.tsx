import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { corrigir } from '../lib/correcao'
import { relogio } from '../lib/formatar'
import { irPara } from '../lib/rota'
import { adicionarAoHistorico, apagarProgresso, lerProgresso, salvarProgresso } from '../lib/storage'
import { Botao, Cabecalho, EtiquetaInedita, ImagemAmpliavel, Inline, Marca, Modal, RichText } from '../components/ui'
import { DISTRIBUICAO, LETRAS, NOME_DISCIPLINA, type Letra, type ProgressoProva, type Prova, type TextoApoio } from '../types'

export const caminhoImagem = (src: string) => `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`

function progressoInicial(prova: Prova): ProgressoProva {
  const salvo = lerProgresso(prova.id)
  if (salvo && salvo.provaId === prova.id) {
    return {
      ...salvo,
      indiceAtual: Math.min(Math.max(0, salvo.indiceAtual ?? 0), prova.questoes.length - 1),
      revisar: Array.isArray(salvo.revisar) ? salvo.revisar : [],
      respostas: salvo.respostas ?? {},
      segundosGastos: Number(salvo.segundosGastos) || 0,
    }
  }
  return {
    provaId: prova.id,
    respostas: {},
    revisar: [],
    indiceAtual: 0,
    segundosGastos: 0,
    iniciadoEm: new Date().toISOString(),
  }
}

export default function ProvaView({ prova }: { prova: Prova }) {
  const [progresso, setProgresso] = useState(() => progressoInicial(prova))
  const [mostrarRelogio, setMostrarRelogio] = useState(true)
  const [painelAberto, setPainelAberto] = useState(false)
  const [confirmarEnvio, setConfirmarEnvio] = useState(false)
  // Texto de apoio no celular: aberto por padrão; se recolher, fica recolhido até mudar de texto.
  const [textoAberto, setTextoAberto] = useState(true)
  const enviada = useRef(false)

  const limite = prova.duracaoMinutos * 60
  const restante = limite - progresso.segundosGastos
  const questao = prova.questoes[progresso.indiceAtual]
  const texto = questao.textoId ? prova.textos.find((t) => t.id === questao.textoId) : undefined
  const resposta = progresso.respostas[questao.id]
  const [ultimoTextoId, setUltimoTextoId] = useState(questao.textoId)
  if (ultimoTextoId !== questao.textoId) {
    setUltimoTextoId(questao.textoId)
    setTextoAberto(true)
  }
  const marcadaRevisar = progresso.revisar.includes(questao.id)
  const emBranco = prova.questoes.filter((q) => !progresso.respostas[q.id]).length

  // Salva a cada mudança (respostas, navegação, tempo).
  useEffect(() => {
    if (!enviada.current) salvarProgresso(progresso)
  }, [progresso])

  // Cronômetro: soma o tempo real decorrido, mesmo que o navegador atrase os ticks.
  useEffect(() => {
    let ultimo = Date.now()
    const id = window.setInterval(() => {
      const agora = Date.now()
      const delta = Math.round((agora - ultimo) / 1000)
      if (delta >= 1) {
        ultimo += delta * 1000
        setProgresso((p) => ({ ...p, segundosGastos: Math.min(limite, p.segundosGastos + delta) }))
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [limite])

  const enviar = useCallback(
    (tempoEsgotado: boolean) => {
      if (enviada.current) return
      enviada.current = true
      const resultado = corrigir(prova, progresso.respostas, Math.min(limite, progresso.segundosGastos), tempoEsgotado)
      adicionarAoHistorico(resultado)
      apagarProgresso(prova.id)
      irPara({ tela: 'resultado', resultadoId: resultado.id })
    },
    [prova, progresso, limite],
  )

  // Tempo esgotado: envia sozinho (o resultado mostra o aviso).
  useEffect(() => {
    if (restante <= 0) enviar(true)
  }, [restante, enviar])

  const irQuestao = useCallback(
    (indice: number) => {
      setProgresso((p) => ({ ...p, indiceAtual: Math.min(Math.max(0, indice), prova.questoes.length - 1) }))
      setPainelAberto(false)
      window.scrollTo({ top: 0 })
    },
    [prova.questoes.length],
  )

  const responder = useCallback(
    (letra: Letra) =>
      setProgresso((p) => {
        const id = prova.questoes[p.indiceAtual].id
        return { ...p, respostas: { ...p.respostas, [id]: letra } }
      }),
    [prova.questoes],
  )

  const limparResposta = () =>
    setProgresso((p) => {
      const respostas = { ...p.respostas }
      delete respostas[questao.id]
      return { ...p, respostas }
    })

  const alternarRevisar = () =>
    setProgresso((p) => ({
      ...p,
      revisar: p.revisar.includes(questao.id) ? p.revisar.filter((x) => x !== questao.id) : [...p.revisar, questao.id],
    }))

  // Atalhos: ← → navegam; A–E marcam.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (confirmarEnvio || painelAberto || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof Element && e.target.closest('input, textarea, select')) return
      if (e.key === 'ArrowRight') irQuestao(progresso.indiceAtual + 1)
      else if (e.key === 'ArrowLeft') irQuestao(progresso.indiceAtual - 1)
      else {
        const letra = e.key.toUpperCase()
        if ((LETRAS as readonly string[]).includes(letra)) responder(letra as Letra)
      }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [confirmarEnvio, painelAberto, irQuestao, responder, progresso.indiceAtual])

  const pouco = restante <= 15 * 60
  const primeiraDaDisciplina = useMemo(
    () => prova.questoes.findIndex((q) => q.disciplina === questao.disciplina) === progresso.indiceAtual,
    [prova.questoes, questao.disciplina, progresso.indiceAtual],
  )

  return (
    <>
      {/* Cabeçalho + barra de navegação fixos juntos (altura estável em qualquer tela) */}
      <div className="sticky top-0 z-30 shadow-md">
        <Cabecalho fixo={false}>
          <Marca compacta onClick={() => irPara({ tela: 'inicio' })} />
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMostrarRelogio((v) => !v)}
              className={`min-h-11 rounded-lg px-2.5 py-1.5 font-mono text-base font-bold tabular-nums sm:px-3 ${
                pouco ? 'bg-vermelho-600 text-white' : 'bg-marinho-800 text-white hover:bg-marinho-700'
              }`}
              title={mostrarRelogio ? 'Esconder cronômetro' : 'Mostrar cronômetro'}
              aria-label={mostrarRelogio ? `Tempo restante ${relogio(restante)}. Esconder cronômetro` : 'Mostrar cronômetro'}
            >
              {mostrarRelogio ? relogio(restante) : '⏱'}
            </button>
            <Botao variante="ouro" className="px-3 sm:px-4" onClick={() => setConfirmarEnvio(true)}>
              Enviar<span className="hidden sm:inline">&nbsp;prova</span>
            </Botao>
          </div>
        </Cabecalho>

        <div className="border-b border-marinho-900/10 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
            <Botao variante="secundario" className="text-sm" onClick={() => setPainelAberto(true)}>
              ☰ Questões
            </Botao>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2 text-sm text-slate-600">
                <span className="whitespace-nowrap">
                  Questão <strong className="text-marinho-900">{questao.numero}</strong>/{prova.questoes.length}
                </span>
                <span className="truncate">{prova.questoes.length - emBranco} respondidas</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-marinho-100" aria-hidden="true">
                <div
                  className="h-full bg-marinho-700 transition-all"
                  style={{ width: `${((prova.questoes.length - emBranco) / prova.questoes.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-5">
        {primeiraDaDisciplina && (
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-ouro-600">
            Início de {NOME_DISCIPLINA[questao.disciplina]}
          </p>
        )}
        <div className={texto ? 'grid gap-6 lg:grid-cols-2' : 'mx-auto max-w-3xl'}>
          {texto && <PainelTexto texto={texto} aberto={textoAberto} onAlternar={setTextoAberto} />}

          <section aria-labelledby="enunciado" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-marinho-900 px-3 py-0.5 font-bold text-white">{questao.numero}</span>
              <span className="text-slate-600">{NOME_DISCIPLINA[questao.disciplina]}</span>
              {questao.origem === 'inedita' && <EtiquetaInedita />}
            </div>

            <div id="enunciado" className="mb-5 text-lg">
              <RichText texto={questao.enunciado} />
            </div>

            {questao.imagem && (
              <figure className="mb-5">
                <ImagemAmpliavel
                  src={caminhoImagem(questao.imagem)}
                  alt={questao.imagemAlt ?? 'Figura da questão'}
                  className="mx-auto max-h-[70vh] w-auto max-w-full rounded-lg border border-marinho-900/10 bg-white"
                />
                <figcaption className="mt-1 text-center text-xs text-slate-500">Toque na figura para ampliar</figcaption>
              </figure>
            )}

            <fieldset>
              <legend className="sr-only">Alternativas</legend>
              <ul className="space-y-2.5">
                {LETRAS.map((letra) => {
                  const marcada = resposta === letra
                  return (
                    <li key={letra}>
                      <button
                        type="button"
                        onClick={() => responder(letra)}
                        aria-pressed={marcada}
                        className={`flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left text-base transition-colors sm:text-lg ${
                          marcada
                            ? 'border-marinho-900 bg-marinho-100'
                            : 'border-marinho-900/15 bg-white hover:border-marinho-700'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-bold ${
                            marcada ? 'border-marinho-900 bg-marinho-900 text-white' : 'border-marinho-900/30 text-marinho-900'
                          }`}
                        >
                          {letra}
                        </span>
                        <span className="pt-1">
                          <Inline texto={questao.alternativas[letra]} />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </fieldset>

            <div className="mt-4 flex flex-wrap gap-2">
              <Botao
                variante={marcadaRevisar ? 'ouro' : 'secundario'}
                className="text-sm"
                aria-pressed={marcadaRevisar}
                onClick={alternarRevisar}
              >
                {marcadaRevisar ? '★ Marcada para revisar' : '☆ Marcar para revisar'}
              </Botao>
              {resposta && (
                <Botao variante="fantasma" className="text-sm" onClick={limparResposta}>
                  Limpar resposta
                </Botao>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Anterior / Próxima fixos no rodapé */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-marinho-900/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl gap-3 px-4 py-3">
          <Botao
            variante="secundario"
            className="flex-1 sm:flex-none"
            disabled={progresso.indiceAtual === 0}
            onClick={() => irQuestao(progresso.indiceAtual - 1)}
          >
            ← Anterior
          </Botao>
          <span className="hidden flex-1 items-center justify-center text-sm text-slate-500 sm:flex">
            Atalhos: ← → navegam · teclas A a E marcam
          </span>
          {progresso.indiceAtual < prova.questoes.length - 1 ? (
            <Botao className="flex-1 sm:flex-none" onClick={() => irQuestao(progresso.indiceAtual + 1)}>
              Próxima →
            </Botao>
          ) : (
            <Botao variante="ouro" className="flex-1 sm:flex-none" onClick={() => setConfirmarEnvio(true)}>
              Enviar prova
            </Botao>
          )}
        </div>
      </nav>

      {painelAberto && (
        <PainelNavegacao
          prova={prova}
          progresso={progresso}
          onIr={irQuestao}
          onFechar={() => setPainelAberto(false)}
        />
      )}

      {confirmarEnvio && (
        <Modal
          titulo="Enviar prova?"
          onFechar={() => setConfirmarEnvio(false)}
          acoes={
            <>
              <Botao variante="secundario" onClick={() => setConfirmarEnvio(false)}>
                Voltar à prova
              </Botao>
              <Botao variante="ouro" onClick={() => enviar(false)}>
                Enviar e corrigir
              </Botao>
            </>
          }
        >
          {emBranco === 0 ? (
            <p>Você respondeu todas as {prova.questoes.length} questões.</p>
          ) : (
            <p>
              Você deixou <strong className="text-vermelho-700">{emBranco} questão(ões) em branco</strong>. Em branco
              conta como erro.
            </p>
          )}
          {progresso.revisar.length > 0 && (
            <p className="mt-2">{progresso.revisar.length} questão(ões) marcada(s) para revisar.</p>
          )}
          <p className="mt-2">Depois de enviar não dá para alterar as respostas.</p>
        </Modal>
      )}
    </>
  )
}

function PainelTexto({
  texto,
  aberto,
  onAlternar,
}: {
  texto: TextoApoio
  aberto: boolean
  onAlternar: (aberto: boolean) => void
}) {
  const conteudo = (
    <>
      {texto.imagem && (
        <ImagemAmpliavel
          src={caminhoImagem(texto.imagem)}
          alt={texto.imagemAlt ?? texto.titulo}
          className="mb-4 w-full rounded-lg border border-marinho-900/10 bg-white"
        />
      )}
      <RichText texto={texto.conteudo} className="leitura text-slate-800" />
      <p className="mt-3 text-sm italic text-slate-500">({texto.fonte})</p>
    </>
  )
  return (
    <>
      {/* Celular/tablet: recolhível acima da questão */}
      <details
        open={aberto}
        onToggle={(e) => onAlternar((e.currentTarget as HTMLDetailsElement).open)}
        className="rounded-2xl border border-marinho-900/10 bg-white shadow-sm lg:hidden"
      >
        <summary className="cursor-pointer select-none px-4 py-3 font-semibold text-marinho-900">
          Texto de apoio: {texto.titulo}
        </summary>
        <div className="border-t border-marinho-900/10 px-4 py-4">{conteudo}</div>
      </details>
      {/* Desktop: coluna à esquerda com rolagem própria */}
      <aside className="hidden lg:block">
        <div className="sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto rounded-2xl border border-marinho-900/10 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-marinho-900">{texto.titulo}</h2>
          {conteudo}
        </div>
      </aside>
    </>
  )
}

function PainelNavegacao({
  prova,
  progresso,
  onIr,
  onFechar,
}: {
  prova: Prova
  progresso: ProgressoProva
  onIr: (i: number) => void
  onFechar: () => void
}) {
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onFechar])

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-marinho-950/50" onClick={onFechar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navegação entre questões"
        className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-marinho-900">Questões</h2>
          <Botao variante="fantasma" onClick={onFechar} aria-label="Fechar">
            ✕
          </Botao>
        </div>
        <ul className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
          <li className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded bg-marinho-900" /> respondida
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border-2 border-slate-300 bg-white" /> em branco
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border-2 border-ouro-500 bg-ouro-100" /> revisar
          </li>
        </ul>
        {DISTRIBUICAO.map((d) => {
          const questoes = prova.questoes
            .map((q, indice) => ({ q, indice }))
            .filter(({ q }) => q.disciplina === d.disciplina)
          return (
            <section key={d.disciplina} className="mb-5">
              <h3 className="mb-2 text-sm font-semibold text-marinho-900">{d.nome}</h3>
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                {questoes.map(({ q, indice }) => {
                  const respondida = Boolean(progresso.respostas[q.id])
                  const revisar = progresso.revisar.includes(q.id)
                  const atual = indice === progresso.indiceAtual
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onIr(indice)}
                      aria-label={`Questão ${q.numero}${respondida ? ', respondida' : ', em branco'}${revisar ? ', marcada para revisar' : ''}`}
                      className={`relative h-11 rounded-lg border-2 text-sm font-bold tabular-nums ${
                        revisar
                          ? respondida
                            ? 'border-ouro-500 bg-marinho-900 text-white'
                            : 'border-ouro-500 bg-ouro-100 text-marinho-900'
                          : respondida
                            ? 'border-marinho-900 bg-marinho-900 text-white'
                            : 'border-slate-300 bg-white text-slate-700'
                      } ${atual ? 'ring-4 ring-marinho-700/40' : ''}`}
                    >
                      {q.numero}
                      {revisar && <span className="absolute -right-1 -top-1 text-xs text-ouro-500">★</span>}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
