import { useEffect, useState } from 'react'

export type EstadoAnelProgresso = 'ok' | 'atencao' | 'trocar' | 'neutro'
export type SemanticaAnelProgresso = 'imagem' | 'progresso'

export interface AnelProgressoProps {
  /** Valor percentual, limitado ao intervalo entre 0 e 100. */
  valor: number
  /** Diâmetro em pixels. */
  tamanho?: number
  /** Espessura do traço do anel em pixels. */
  espessura?: number
  /** Cor semântica do estado representado. */
  estado?: EstadoAnelProgresso
  /** Texto do centro; por padrão, o percentual em pt-BR. */
  rotulo?: string | number
  /** Texto auxiliar abaixo do rótulo principal. */
  subrotulo?: string
  /** Escolhe entre imagem descritiva e indicador de progresso. */
  semantica?: SemanticaAnelProgresso
  /** Descrição acessível do valor visualizado. */
  descricao: string
}

function limitarValor(valor: number): number {
  if (!Number.isFinite(valor)) return 0
  return Math.min(100, Math.max(0, valor))
}

function formatarPercentual(valor: number): string {
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(valor)}%`
}

/** Exibe uma medida percentual em um anel SVG acessível e animado.
 * @param props Valor, dimensões, estado, rótulos e semântica do indicador.
 * @returns SVG vetorial sem dependência de biblioteca gráfica.
 */
export default function AnelProgresso({
  valor,
  tamanho = 104,
  espessura = 11,
  estado = 'neutro',
  rotulo,
  subrotulo,
  semantica = 'imagem',
  descricao,
}: AnelProgressoProps) {
  const valorLimitado = limitarValor(valor)
  const diametro = Number.isFinite(tamanho) ? Math.max(1, tamanho) : 104
  const traço = Number.isFinite(espessura)
    ? Math.max(0.5, Math.min(espessura, diametro / 2))
    : 11
  const centro = diametro / 2
  const raio = Math.max(0, centro - traço / 2)
  const circunferencia = 2 * Math.PI * raio
  const deslocamentoFinal = circunferencia * (1 - valorLimitado / 100)
  const [animacaoIniciada, setAnimacaoIniciada] = useState(false)

  useEffect(() => {
    function iniciar() {
      setAnimacaoIniciada(true)
    }

    if (typeof window.requestAnimationFrame === 'function') {
      const quadro = window.requestAnimationFrame(iniciar)
      return () => window.cancelAnimationFrame(quadro)
    }

    const temporizador = window.setTimeout(iniciar, 0)
    return () => window.clearTimeout(temporizador)
  }, [])

  const rotuloVisivel = rotulo ?? formatarPercentual(valorLimitado)
  const fonteRotulo = Math.max(11, Math.min(26, diametro * 0.22))
  const fonteSubrotulo = Math.max(8, Math.min(13, diametro * 0.11))
  const linhaRotulo = subrotulo ? centro - fonteSubrotulo * 0.35 : centro + fonteRotulo * 0.35
  const linhaSubrotulo = centro + fonteSubrotulo * 1.25
  const deslocamento = animacaoIniciada ? deslocamentoFinal : circunferencia

  return (
    <svg
      aria-label={descricao}
      aria-valuemax={semantica === 'progresso' ? 100 : undefined}
      aria-valuemin={semantica === 'progresso' ? 0 : undefined}
      aria-valuenow={semantica === 'progresso' ? valorLimitado : undefined}
      aria-valuetext={semantica === 'progresso' ? formatarPercentual(valorLimitado) : undefined}
      className={`anel-progresso anel-progresso--${estado}`}
      height={diametro}
      role={semantica === 'progresso' ? 'progressbar' : 'img'}
      viewBox={`0 0 ${diametro} ${diametro}`}
      width={diametro}
    >
      <g transform={`rotate(-90 ${centro} ${centro})`}>
        <circle
          className="anel-progresso__trilho"
          cx={centro}
          cy={centro}
          r={raio}
          strokeWidth={traço}
        />
        <circle
          className="anel-progresso__arco"
          cx={centro}
          cy={centro}
          r={raio}
          strokeDasharray={circunferencia}
          strokeDashoffset={deslocamento}
          strokeWidth={traço}
        />
      </g>
      <text
        className="anel-progresso__rotulo"
        fontSize={fonteRotulo}
        textAnchor="middle"
        x={centro}
        y={linhaRotulo}
      >
        {rotuloVisivel}
      </text>
      {subrotulo ? (
        <text
          className="anel-progresso__subrotulo"
          fontSize={fonteSubrotulo}
          textAnchor="middle"
          x={centro}
          y={linhaSubrotulo}
        >
          {subrotulo}
        </text>
      ) : null}
    </svg>
  )
}
