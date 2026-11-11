import { formatPercentual } from '../lib/formatacao'
import { formatIndiceSaturacao } from '../lib/saturacao'
import type { Analise } from '../services/tipos'
import ImagemAnalise from './ImagemAnalise'
import StatusBadge from './StatusBadge'

interface ResultadoAnaliseProps {
  analise: Analise
}

/** Apresenta a imagem analisada, os indicadores e a versão do modelo.
 * @param props Resultado retornado pela API.
 * @returns Os dados da análise em cartões acessíveis.
 */
export default function ResultadoAnalise({ analise }: ResultadoAnaliseProps) {
  const cobertura = Number.isFinite(analise.percentual_coberto)
    ? Math.min(100, Math.max(0, analise.percentual_coberto))
    : 0

  return (
    <section
      aria-labelledby="titulo-resumo-resultado"
      className="analysis-result"
    >
      <h2 className="sr-only" id="titulo-resumo-resultado">
        Resumo da análise
      </h2>

      <figure className="analysis-result__figure">
        <figcaption className="analysis-result__figure-title">
          Imagem analisada
        </figcaption>
        <ImagemAnalise
          analiseId={analise.id}
          descricao="enviada para análise da armadilha"
          height={480}
          imagemClassName="analysis-result__image"
          legenda
          moldura="analysis-result__image-frame"
          variante="mascara"
          width={640}
        />
      </figure>

      <div aria-label="Indicadores da análise" className="analysis-result__metrics" role="group">
        <article className="analysis-result__metric analysis-result__metric--saturation">
          <p className="analysis-result__metric-label">Saturação do refil</p>
          <p className="analysis-result__metric-value">
            {formatIndiceSaturacao(analise.percentual_coberto)}
          </p>
          <StatusBadge status={analise.status} />
        </article>

        <article className="analysis-result__metric">
          <p className="analysis-result__metric-label">Placa coberta</p>
          <p className="analysis-result__metric-value">
            {formatPercentual(analise.percentual_coberto)}
          </p>
          <div
            aria-label="Cobertura da placa"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={cobertura}
            aria-valuetext={`${formatPercentual(analise.percentual_coberto)} da placa coberta`}
            className="analysis-result__coverage-track"
            role="progressbar"
          >
            <span
              aria-hidden="true"
              className="analysis-result__coverage-value"
              style={{ width: `${cobertura}%` }}
            />
          </div>
        </article>
      </div>

      <dl className="analysis-result__version">
        <div>
          <dt>Versão do modelo</dt>
          <dd><code>{analise.modelo_versao}</code></dd>
        </div>
      </dl>
    </section>
  )
}
