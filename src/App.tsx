import { buscarProva } from './data/provas'
import { lerHistorico } from './lib/storage'
import { irPara, useRota } from './lib/rota'
import Inicio from './pages/Inicio'
import ProvaView from './pages/ProvaView'
import ResultadoView from './pages/ResultadoView'
import { Botao, Cabecalho, Marca } from './components/ui'

export default function App() {
  const rota = useRota()

  if (rota.tela === 'prova') {
    const prova = buscarProva(rota.provaId)
    if (prova) return <ProvaView key={prova.id} prova={prova} />
    return <NaoEncontrado mensagem="Prova não encontrada." />
  }

  if (rota.tela === 'resultado') {
    const resultado = lerHistorico().find((r) => r.id === rota.resultadoId)
    const prova = resultado && buscarProva(resultado.provaId)
    if (resultado && prova) return <ResultadoView key={resultado.id} prova={prova} resultado={resultado} />
    return <NaoEncontrado mensagem="Resultado não encontrado neste navegador." />
  }

  return <Inicio />
}

function NaoEncontrado({ mensagem }: { mensagem: string }) {
  return (
    <>
      <Cabecalho>
        <Marca onClick={() => irPara({ tela: 'inicio' })} />
      </Cabecalho>
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="mb-6 text-lg">{mensagem}</p>
        <Botao onClick={() => irPara({ tela: 'inicio' })}>Voltar ao início</Botao>
      </main>
    </>
  )
}
