import type { EstadoPreparo, EtapaPreparo, SituacaoEtapa } from '../lib/preparoPainel'
import AnelProgresso from './AnelProgresso'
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
 *
 * Tela cheia com a logo, um anel de progresso e a lista das três etapas. O anel é o indicador de
 * progresso da página (`role="progressbar"`); as marcas das etapas são só visuais, o texto de cada uma
 * já diz se terminou.
 * @param props Estado atual das etapas e o percentual.
 */
export default function PreparandoPainel({ estado }: PreparandoPainelProps) {
  return (
    <div className="preparo" role="status">
      <div className="preparo__logo">
        <MarcaTrapSight />
      </div>
      <AnelProgresso
        descricao="Progresso do preparo"
        espessura={11}
        semantica="progresso"
        tamanho={120}
        valor={estado.percentual}
      />
      <h1 className="preparo__titulo">Preparando seu painel</h1>
      <ul className="preparo__etapas">
        {ETAPAS.map((etapa) => (
          <li data-situacao={estado.etapas[etapa]} key={etapa}>
            <span aria-hidden="true" className="preparo__marca">
              {estado.etapas[etapa] === 'feita' ? (
                <svg fill="none" height="12" viewBox="0 0 12 12" width="12">
                  <path d="m2.5 6.4 2.4 2.4 4.6-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              ) : null}
            </span>
            {rotulo(etapa, estado.etapas[etapa])}
          </li>
        ))}
      </ul>
    </div>
  )
}
