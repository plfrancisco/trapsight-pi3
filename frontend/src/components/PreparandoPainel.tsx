import type { EstadoPreparo, EtapaPreparo, SituacaoEtapa } from '../lib/preparoPainel'
import MarcaTrapSight from './MarcaTrapSight'

const ETAPAS: EtapaPreparo[] = ['sessao', 'armadilhas', 'graficos']

function rotulo(etapa: EtapaPreparo, situacao: SituacaoEtapa): string {
  if (etapa === 'sessao') return 'Sessão confirmada'
  if (etapa === 'armadilhas') return situacao === 'feita' ? 'Armadilhas carregadas' : 'Carregando armadilhas'
  return situacao === 'feita' ? 'Gráficos prontos' : 'Preparando gráficos'
}

interface PreparandoPainelProps {
  estado: EstadoPreparo
}

/** Mostra o preparo do painel depois da senha aceita, para ele abrir já completo.
 * @param props Estado atual das etapas e o percentual.
 */
export default function PreparandoPainel({ estado }: PreparandoPainelProps) {
  return (
    <div className="preparo" role="status">
      <MarcaTrapSight />
      <h1 className="preparo__titulo">Preparando seu painel</h1>
      <div
        aria-label="Progresso do preparo"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={estado.percentual}
        className="preparo__trilho"
        role="progressbar"
      >
        <span className="preparo__barra" style={{ width: `${estado.percentual}%` }} />
      </div>
      <ul className="preparo__etapas">
        {ETAPAS.map((etapa) => (
          <li data-situacao={estado.etapas[etapa]} key={etapa}>
            <span aria-hidden="true" className="preparo__marca" />
            {rotulo(etapa, estado.etapas[etapa])}
          </li>
        ))}
      </ul>
    </div>
  )
}
