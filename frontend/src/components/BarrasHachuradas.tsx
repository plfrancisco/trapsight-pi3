import { useId } from 'react'

export interface DadoBarraHachurada {
  rotulo: string
  valor: number
}

export interface BarrasHachuradasProps {
  /** Valores mostrados na ordem em que foram recebidos. */
  dados: DadoBarraHachurada[]
  /** Índice da barra preenchida; por padrão, a barra mais recente. */
  destaque?: number
  /** Altura da área de barras em pixels. */
  altura?: number
  /** Formata números do balão e das dicas das barras. */
  formatarValor?: (valor: number) => string
  /** Descrição acessível do gráfico. */
  descricao: string
}

function formatarNumero(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(valor)
}

function criarIdSeguro(id: string): string {
  return `hachura-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`
}

/** Desenha barras arredondadas com hachuras e destaca a leitura mais recente.
 * @param props Dados do gráfico, índice em destaque, altura e descrição.
 * @returns Um SVG descritivo ou `null` quando a lista não tem dados.
 */
export default function BarrasHachuradas({
  dados,
  destaque,
  altura = 118,
  formatarValor = formatarNumero,
  descricao,
}: BarrasHachuradasProps) {
  const idReact = useId()
  const idPadrao = criarIdSeguro(idReact)

  if (dados.length === 0) return null

  const quantidade = dados.length
  const compacto = quantidade > 14
  const larguraBarra = compacto ? 12 : 24
  const espaco = compacto ? 8 : 14
  const margem = 12
  const largura = margem * 2 + quantidade * larguraBarra + (quantidade - 1) * espaco
  const alturaTotal = Math.max(64, Number.isFinite(altura) ? altura : 118)
  const topoBarras = 28
  const baseBarras = alturaTotal - 25
  const alturaUtil = Math.max(1, baseBarras - topoBarras)
  const valores = dados.map(({ valor }) => Number.isFinite(valor) ? Math.max(0, valor) : 0)
  const maiorValor = Math.max(0, ...valores)
  const tetoEscala = maiorValor > 0 ? maiorValor * 1.15 : 1
  const indiceDestaque = destaque === undefined || !Number.isFinite(destaque)
    ? quantidade - 1
    : Math.min(quantidade - 1, Math.max(0, Math.trunc(destaque)))
  const intervaloRotulos = compacto ? Math.ceil((quantidade - 1) / 6) : 1

  return (
    <svg
      aria-label={descricao}
      className="barras-hachuradas"
      height={alturaTotal}
      role="img"
      viewBox={`0 0 ${largura} ${alturaTotal}`}
      width={largura}
    >
      <defs>
        <pattern
          height="6"
          id={idPadrao}
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
          width="6"
        >
          <rect className="barras-hachuradas__fundo-hachura" height="6" width="6" />
          <line className="barras-hachuradas__traco-hachura" x1="0" x2="0" y1="0" y2="6" />
        </pattern>
      </defs>

      <line
        className="barras-hachuradas__eixo"
        x1={margem / 2}
        x2={largura - margem / 2}
        y1={baseBarras}
        y2={baseBarras}
      />

      {dados.map((dado, indice) => {
        const valor = valores[indice]
        const centroX = margem + indice * (larguraBarra + espaco) + larguraBarra / 2
        const alturaBarra = Math.max(2, (valor / tetoEscala) * alturaUtil)
        const yBarra = baseBarras - alturaBarra
        const emDestaque = indice === indiceDestaque
        const valorFormatado = formatarValor(valor)
        const mostrarRotulo = !compacto || indice === 0 || indice === quantidade - 1 ||
          indice % intervaloRotulos === 0
        const larguraBalao = Math.min(largura - 8, Math.max(38, valorFormatado.length * 6.5 + 14))
        const xBalao = Math.max(4, Math.min(centroX - larguraBalao / 2, largura - larguraBalao - 4))
        const yBalao = Math.max(2, yBarra - 24)

        return (
          <g className="barras-hachuradas__grupo" key={`${dado.rotulo}-${indice}`}>
            <rect
              className={`barras-hachuradas__barra${emDestaque ? ' barras-hachuradas__barra--destaque' : ''}`}
              fill={emDestaque ? 'var(--app-primary)' : `url(#${idPadrao})`}
              height={alturaBarra}
              rx={compacto ? 6 : 9}
              width={larguraBarra}
              x={centroX - larguraBarra / 2}
              y={yBarra}
            >
              <title>{`${dado.rotulo}: ${valorFormatado}`}</title>
            </rect>

            {emDestaque ? (
              <g className="barras-hachuradas__balao">
                <rect
                  height="20"
                  rx="10"
                  width={larguraBalao}
                  x={xBalao}
                  y={yBalao}
                />
                <text
                  textAnchor="middle"
                  x={xBalao + larguraBalao / 2}
                  y={yBalao + 13.5}
                >
                  {valorFormatado}
                </text>
              </g>
            ) : null}

            {mostrarRotulo ? (
              <text
                className="barras-hachuradas__rotulo"
                textAnchor="middle"
                x={centroX}
                y={alturaTotal - 4}
              >
                {dado.rotulo}
              </text>
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}
