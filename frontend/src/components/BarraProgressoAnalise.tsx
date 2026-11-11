import { useProgressoEstimado, type FaseProgresso } from '../hooks/useProgressoEstimado'
import AnelProgresso from './AnelProgresso'

const TEXTO_FASE: Record<FaseProgresso, string> = {
  enviando: 'Enviando a foto',
  medindo: 'Medindo a cobertura',
  concluida: 'Montando o resultado',
}

interface BarraProgressoAnaliseProps {
  /** Verdadeiro quando a resposta da API chegou; o anel vai a 100%. */
  concluido: boolean
}

/** Mostra o progresso estimado, a fase atual e as etapas da análise.
 *
 * O percentual é uma estimativa (a API não informa o andamento real). Monte o
 * componente somente enquanto a análise está em curso: ele conta o tempo desde que
 * aparece na tela.
 * @param props Indica se a análise terminou.
 * @returns O anel de progresso, a fase atual e a lista de etapas.
 */
export default function BarraProgressoAnalise({ concluido }: BarraProgressoAnaliseProps) {
  const { percentual, fase } = useProgressoEstimado(concluido)
  const arredondado = Math.round(percentual)
  const texto = TEXTO_FASE[fase]
  const etapaAtual = fase === 'enviando' ? 0 : fase === 'medindo' ? 1 : 2
  const etapas = [
    {
      rotulo: fase === 'enviando' ? 'Enviando a foto' : 'Foto enviada',
      estado: etapaAtual === 0 ? 'atual' : 'concluida',
    },
    {
      rotulo: fase === 'concluida' ? 'Placa medida' : 'Medindo a placa',
      estado: etapaAtual === 1 ? 'atual' : etapaAtual > 1 ? 'concluida' : 'pendente',
    },
    {
      rotulo: 'Montando o resultado',
      estado: etapaAtual === 2 ? 'atual' : 'pendente',
    },
  ] as const

  return (
    <section aria-label="Andamento da análise" className="analysis-progress">
      <div className="analysis-progress__summary">
        <AnelProgresso
          descricao={`Progresso estimado da análise: ${texto}, ${arredondado}%`}
          espessura={13}
          rotulo={`${arredondado}%`}
          semantica="progresso"
          tamanho={150}
          valor={percentual}
        />
        <p aria-live="polite" className="analysis-progress__phase" role="status">
          {texto}
        </p>
      </div>

      <ol aria-label="Etapas da análise" className="analysis-progress__steps">
        {etapas.map((etapa) => (
          <li
            aria-current={etapa.estado === 'atual' ? 'step' : undefined}
            className="analysis-progress__step"
            data-estado={etapa.estado}
            key={etapa.rotulo}
          >
            <span aria-hidden="true" className="analysis-progress__step-icon">
              {etapa.estado === 'concluida' ? '✓' : null}
            </span>
            <span className="analysis-progress__step-label">{etapa.rotulo}</span>
            <span className="analysis-progress__step-state">
              {etapa.estado === 'concluida'
                ? 'Concluída'
                : etapa.estado === 'atual'
                  ? 'Em curso'
                  : 'Pendente'}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
