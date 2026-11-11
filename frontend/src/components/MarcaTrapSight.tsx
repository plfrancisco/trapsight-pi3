import { useId } from 'react'

interface MarcaTrapSightProps {
  variante?: 'automatica' | 'reversa'
}

/** Exibe o símbolo Mosca T (asas e corpo formando um T, com a lente no encontro) e o nome em duas cores.
 *
 * O símbolo é o mesmo nos dois temas: um quadrado arredondado com degradê menta, como o ícone do aplicativo.
 * @param props Variante automática para superfícies de conteúdo ou reversa para a navegação escura.
 * @returns Assinatura visual vetorial do TrapSight.
 */
export default function MarcaTrapSight({ variante = 'automatica' }: MarcaTrapSightProps) {
  const classeVariante = variante === 'reversa' ? ' brand-lockup--reversed' : ''
  // Cada instância tem o próprio degradê: a marca aparece várias vezes e uma delas pode estar oculta.
  const idDegrade = `marca-${useId().replace(/:/g, '')}`

  return (
    <span className={`brand-lockup${classeVariante}`}>
      <span aria-hidden="true" className="brand-mark">
        <svg className="brand-mark__symbol" fill="none" viewBox="0 0 120 120">
          <defs>
            <linearGradient id={idDegrade} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#7af5cf" />
              <stop offset="1" stopColor="#1fae86" />
            </linearGradient>
          </defs>
          <rect fill={`url(#${idDegrade})`} height="120" rx="30" width="120" />
          <g fill="#06201a">
            <rect height="22" rx="11" transform="rotate(-13 62 40)" width="58" x="14" y="28" />
            <rect height="22" rx="11" transform="rotate(13 58 40)" width="58" x="48" y="28" />
            <rect height="64" rx="12" width="24" x="48" y="30" />
          </g>
          <circle cx="60" cy="46" fill="#5eeec4" r="9" />
          <circle cx="60" cy="46" fill="#06201a" r="4" />
        </svg>
      </span>
      <span aria-label="TrapSight" className="brand-wordmark" role="img">
        <span className="brand-wordmark__trap">Trap</span>
        <span className="brand-wordmark__sight">Sight</span>
      </span>
    </span>
  )
}
