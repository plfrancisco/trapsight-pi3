import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { buildResumoCobertura, buildSerieCobertura } from '../lib/cobertura'
import { formatData, formatDataHora, formatPercentual } from '../lib/formatacao'
import { formatIndiceSaturacao } from '../lib/saturacao'
import { calcularMesPrevistoTroca } from '../lib/previsaoTroca'
import { instanteDoQuadro, mapearArrastoParaIndice } from '../lib/marcadorGrafico'
import type { Analise } from '../services/tipos'
import ImagemAnalise from './ImagemAnalise'
import QuadroAnalise from './QuadroAnalise'
import StatusBadge from './StatusBadge'
import BarrasHachuradas from './BarrasHachuradas'

const EvolucaoGrafico = lazy(() => import('./EvolucaoGrafico'))

interface EvolucaoCoberturaProps {
  analisesAtivas: Analise[]
  diasAteSaturar?: number | null
  limiarTrocar?: number
}

function ordenarAnalises(analises: readonly Analise[]): Analise[] {
  return [...analises].sort(
    (analiseA, analiseB) =>
      Date.parse(analiseA.analisado_em) - Date.parse(analiseB.analisado_em),
  )
}

function ImagemAnaliseUnica({
  analise,
  limiarTrocar,
}: {
  analise: Analise
  limiarTrocar?: number
}) {
  const dataHora = formatDataHora(analise.analisado_em)
  const percentual = formatIndiceSaturacao(analise.percentual_coberto, limiarTrocar)

  return (
    <section aria-label="Imagem da análise" className="analysis-frame-card">
      <header className="analysis-frame-card__header">
        <div>
          <p className="analysis-frame-card__eyebrow">Registro mais recente</p>
          <h3>Foto da armadilha</h3>
          <p className="analysis-frame-card__date">{dataHora}</p>
        </div>
        <StatusBadge status={analise.status} />
      </header>
      <figure className="analysis-frame-card__figure">
        <ImagemAnalise
          analiseId={analise.id}
          descricao={`da armadilha registrada em ${dataHora}, com ${percentual} de saturação`}
          height={480}
          imagemClassName="analysis-frame-card__image"
          moldura="analysis-frame-card__image-wrap"
          width={640}
        />
        <figcaption className="analysis-frame-card__caption">
          <span>Última análise</span>
          <strong>Saturação <b>{percentual}</b></strong>
        </figcaption>
      </figure>
    </section>
  )
}

/** Sincroniza a foto selecionada com o ponto escolhido no gráfico.
 * @param props Análises do refil ativo e estimativa de troca.
 * @returns Gráfico interativo e foto correspondente à medição atual.
 */
export default function EvolucaoCobertura({
  analisesAtivas,
  diasAteSaturar = null,
  limiarTrocar,
}: EvolucaoCoberturaProps) {
  const analises = useMemo(() => ordenarAnalises(analisesAtivas), [analisesAtivas])
  const [indiceSelecionado, setIndiceSelecionado] = useState(0)
  const [periodo, setPeriodo] = useState<7 | 30 | 'refil'>('refil')
  const indiceVisivel = Math.max(0, Math.min(analises.length - 1, indiceSelecionado))
  const instantes = useMemo(
    () => analises.map((analise) => Date.parse(analise.analisado_em)),
    [analises],
  )
  const serie = useMemo(() => buildSerieCobertura(analises, limiarTrocar), [analises, limiarTrocar])
  const resumo = useMemo(() => buildResumoCobertura(analises, limiarTrocar), [analises, limiarTrocar])
  const previsaoTroca = useMemo(
    () => calcularMesPrevistoTroca(diasAteSaturar),
    [diasAteSaturar],
  )
  const analiseAtual = analises[indiceVisivel]
  const ultimoInstante = instantes.at(-1) ?? 0
  const primeiroInstante = instantes[0] ?? ultimoInstante
  const dia = 86_400_000
  // A referência é a última leitura disponível, para não esconder um ciclo sem fotos recentes.
  const inicioPeriodo = periodo === 'refil' ? -Infinity : ultimoInstante - (periodo - 1) * dia
  const barras = analises.filter((analise) => Date.parse(analise.analisado_em) >= inicioPeriodo)
    .slice(-14)
    .map((analise) => ({
      rotulo: formatData(analise.analisado_em.slice(0, 10)),
      valor: analise.percentual_coberto,
    }))

  const changeMarcador = useCallback(
    (instante: number) => {
      const indice = mapearArrastoParaIndice(instantes, instante)
      if (indice >= 0) setIndiceSelecionado(indice)
    },
    [instantes],
  )

  if (analises.length === 0) return null

  const possuiGrafico = analises.length >= 2

  return (
    <section
      aria-labelledby="titulo-evolucao"
      className="detail-evolution space-y-4"
    >
      <section aria-labelledby="titulo-cobertura-placa" className="detail-coverage surface-panel">
        <div className="detail-coverage__header">
          <h2 className="section-title" id="titulo-cobertura-placa">Cobertura da placa</h2>
          <span>Porcentagem real</span>
        </div>
        <div aria-label="Período da cobertura da placa" className="detail-periods" role="group">
          {([7, 30, 'refil'] as const).map((opcao) => {
            const indisponivel = opcao !== 'refil' && ultimoInstante - primeiroInstante < (opcao - 1) * dia
            return (
              <button
                aria-pressed={periodo === opcao}
                disabled={indisponivel}
                key={opcao}
                onClick={() => setPeriodo(opcao)}
                title={indisponivel ? `O histórico carregado não cobre ${opcao} dias` : undefined}
                type="button"
              >
                {opcao === 'refil' ? 'Refil' : `${opcao} dias`}
              </button>
            )
          })}
        </div>
        <p className="detail-coverage__hint">Até 14 últimas leituras do período, contado a partir da última leitura</p>
        <div className="detail-coverage__bars">
          <div style={{ minWidth: Math.max(260, barras.length * 38 + 24) }}>
            <BarrasHachuradas
              dados={barras}
              descricao="Cobertura real da placa nas leituras do período, com a mais recente em destaque"
              formatarValor={formatPercentual}
            />
          </div>
        </div>
      </section>
      <div>
        <h2 className="section-title" id="titulo-evolucao">
          Evolução da saturação
        </h2>
        {possuiGrafico ? (
          <p className="mt-2 max-w-2xl text-sm text-app-muted">
            Passe o cursor, toque ou use as setas no gráfico para ver a foto daquela data.
          </p>
        ) : null}
      </div>

      {analiseAtual && possuiGrafico ? (
        <div className="analysis-evolution-grid">
          <Suspense
            fallback={(
              <div
                aria-live="polite"
                className="chart-loading surface-panel h-96 rounded-[26px]"
                role="status"
              >
                Carregando gráfico…
              </div>
            )}
          >
            <EvolucaoGrafico
              marcador={instanteDoQuadro(instantes, indiceVisivel) ?? undefined}
              onMarcadorChange={changeMarcador}
              previsaoTroca={previsaoTroca}
              limiarTrocar={limiarTrocar}
              resumo={resumo}
              serie={serie}
            />
          </Suspense>
          <QuadroAnalise
            analise={analiseAtual}
            indice={indiceVisivel}
            quantidade={analises.length}
            limiarTrocar={limiarTrocar}
          />
        </div>
      ) : analiseAtual ? (
        <ImagemAnaliseUnica analise={analiseAtual} limiarTrocar={limiarTrocar} />
      ) : null}
    </section>
  )
}
