import { useState } from 'react'
import { PROVAS } from '../data/provas'
import { aprovado } from '../lib/correcao'
import { dataHora, duracao, porcentagem } from '../lib/formatar'
import { irPara } from '../lib/rota'
import { apagarProgresso, lerHistorico, lerProgresso, limparHistorico } from '../lib/storage'
import { Botao, Cabecalho, Marca, Modal } from '../components/ui'
import { DISTRIBUICAO, type Prova } from '../types'

export default function Inicio() {
  const [historico, setHistorico] = useState(lerHistorico)
  const [confirmarNova, setConfirmarNova] = useState<Prova | null>(null)
  const [confirmarLimpar, setConfirmarLimpar] = useState(false)

  const iniciar = (prova: Prova) => {
    if (lerProgresso(prova.id)) {
      setConfirmarNova(prova)
      return
    }
    irPara({ tela: 'prova', provaId: prova.id })
  }

  return (
    <>
      <Cabecalho>
        <Marca />
      </Cabecalho>

      <section className="bg-marinho-900 text-white">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-ouro-500">
            Prova Objetiva · Parte I
          </p>
          <h1 className="mb-3 text-3xl font-extrabold leading-tight sm:text-4xl">
            Treine com provas reais de Soldado PM-SP
          </h1>
          <p className="max-w-2xl text-marinho-100">
            60 questões de múltipla escolha (A a E), 5 horas, mínimo de 30 acertos para ficar habilitado —
            igual ao edital. A correção só aparece no final.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {DISTRIBUICAO.map((d) => (
              <li key={d.disciplina} className="rounded-full bg-marinho-800 px-3 py-1">
                {d.nome} <strong className="text-ouro-500">{d.quantidade}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h2 className="mb-4 text-2xl font-bold text-marinho-900">Provas disponíveis</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {PROVAS.map((prova) => {
            const progresso = lerProgresso(prova.id)
            const respondidas = progresso ? Object.keys(progresso.respostas).length : 0
            const ineditas = prova.questoes.filter((q) => q.origem === 'inedita').length
            return (
              <article
                key={prova.id}
                className="flex flex-col rounded-2xl border border-marinho-900/10 bg-white p-6 shadow-sm"
              >
                <h3 className="mb-2 text-xl font-bold text-marinho-900">{prova.titulo}</h3>
                <p className="mb-4 flex-1 text-base text-slate-700">{prova.descricao}</p>
                <dl className="mb-5 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-marinho-50 p-2">
                    <dt className="text-slate-500">Questões</dt>
                    <dd className="text-lg font-bold text-marinho-900">{prova.questoes.length}</dd>
                  </div>
                  <div className="rounded-lg bg-marinho-50 p-2">
                    <dt className="text-slate-500">Tempo</dt>
                    <dd className="text-lg font-bold text-marinho-900">{prova.duracaoMinutos / 60} h</dd>
                  </div>
                  <div className="rounded-lg bg-marinho-50 p-2">
                    <dt className="text-slate-500">Inéditas</dt>
                    <dd className="text-lg font-bold text-marinho-900">{ineditas}</dd>
                  </div>
                </dl>
                {progresso && (
                  <p className="mb-3 rounded-lg bg-ouro-100 px-3 py-2 text-sm text-marinho-900">
                    Em andamento: {respondidas} de {prova.questoes.length} respondidas ·{' '}
                    {duracao(progresso.segundosGastos)} usados
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {progresso && (
                    <Botao variante="ouro" onClick={() => irPara({ tela: 'prova', provaId: prova.id })}>
                      Continuar
                    </Botao>
                  )}
                  <Botao variante={progresso ? 'secundario' : 'primario'} onClick={() => iniciar(prova)}>
                    {progresso ? 'Começar do zero' : 'Iniciar'}
                  </Botao>
                </div>
              </article>
            )
          })}
        </div>

        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-marinho-900">Histórico</h2>
            {historico.length > 0 && (
              <Botao variante="fantasma" className="text-sm" onClick={() => setConfirmarLimpar(true)}>
                Limpar histórico
              </Botao>
            )}
          </div>
          {historico.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-marinho-900/20 bg-white p-6 text-slate-600">
              Nenhuma prova enviada ainda. Os resultados ficam salvos só neste navegador.
            </p>
          ) : (
            <ul className="divide-y divide-marinho-900/10 overflow-hidden rounded-2xl border border-marinho-900/10 bg-white">
              {historico.map((r) => {
                const ok = aprovado(r)
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => irPara({ tela: 'resultado', resultadoId: r.id })}
                      className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-marinho-50"
                    >
                      <span className="w-full text-sm text-slate-500 sm:w-36">{dataHora(r.data)}</span>
                      <span className="min-w-0 flex-1 font-medium">{r.provaTitulo}</span>
                      <span className="font-bold tabular-nums text-marinho-900">
                        {r.acertos}/{r.total} <span className="font-normal text-slate-500">({porcentagem(r.acertos, r.total)}%)</span>
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                          ok ? 'bg-verde-50 text-verde-700' : 'bg-vermelho-50 text-vermelho-700'
                        }`}
                      >
                        {ok ? 'Habilitado' : 'Não habilitado'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <footer className="mt-12 border-t border-marinho-900/10 pt-6 text-sm text-slate-500">
          Projeto de estudo independente, sem vínculo com a Polícia Militar do Estado de São Paulo nem com a
          Fundação VUNESP. Questões reais reproduzidas dos cadernos públicos, com gabarito definitivo oficial;
          questões criadas para o simulado são sempre marcadas como inéditas.
        </footer>
      </main>

      {confirmarNova && (
        <Modal
          titulo="Começar do zero?"
          onFechar={() => setConfirmarNova(null)}
          acoes={
            <>
              <Botao variante="secundario" onClick={() => setConfirmarNova(null)}>
                Cancelar
              </Botao>
              <Botao
                variante="perigo"
                onClick={() => {
                  apagarProgresso(confirmarNova.id)
                  irPara({ tela: 'prova', provaId: confirmarNova.id })
                }}
              >
                Apagar e começar
              </Botao>
            </>
          }
        >
          Você tem esta prova em andamento. Começar do zero apaga as respostas marcadas e o tempo usado.
        </Modal>
      )}

      {confirmarLimpar && (
        <Modal
          titulo="Limpar histórico?"
          onFechar={() => setConfirmarLimpar(false)}
          acoes={
            <>
              <Botao variante="secundario" onClick={() => setConfirmarLimpar(false)}>
                Cancelar
              </Botao>
              <Botao
                variante="perigo"
                onClick={() => {
                  limparHistorico()
                  setHistorico([])
                  setConfirmarLimpar(false)
                }}
              >
                Apagar tudo
              </Botao>
            </>
          }
        >
          Todos os resultados salvos neste navegador serão apagados. Isso não pode ser desfeito.
        </Modal>
      )}
    </>
  )
}
