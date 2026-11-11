import { Link } from 'react-router'
import AnelProgresso from './AnelProgresso'
import { formatDiasAteSaturar } from '../lib/formatacao'
import { formatIndiceSaturacao, indiceSaturacao } from '../lib/saturacao'
import type { ArmadilhaLista } from '../services/tipos'
import FotoArmadilha from './FotoArmadilha'
import StatusBadge from './StatusBadge'

interface CartaoArmadilhaProps {
  armadilha: ArmadilhaLista
}

function percentualCompacto(percentual: number | null, limiar: number): string {
  if (percentual === null) return '—'
  const indice = indiceSaturacao(percentual, limiar)
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(indice)}%`
}

/** Apresenta o estado do refil e mantém o cartão como atalho para o detalhe. */
export default function CartaoArmadilha({ armadilha }: CartaoArmadilhaProps) {
  const temLeitura = armadilha.refil_ativo !== null &&
    armadilha.percentual_atual !== null &&
    armadilha.ultima_analise_em !== null
  const saturacao = temLeitura
    ? indiceSaturacao(armadilha.percentual_atual!, armadilha.limiar_trocar)
    : 0
  const rotuloSaturacao = temLeitura
    ? percentualCompacto(armadilha.percentual_atual, armadilha.limiar_trocar)
    : '—'
  const estado = armadilha.status ?? 'neutro'
  const localizacao = armadilha.localizacao ?? 'Localização não informada'

  return (
    <Link
      aria-label={`Ver detalhes da armadilha ${armadilha.identificador}`}
      className="trap-card-link"
      to={`/armadilhas/${armadilha.id}`}
    >
      <article aria-labelledby={`titulo-${armadilha.id}`} className="trap-card">
        <div className="trap-card__body">
          <div className="trap-card__heading">
            <div
              className="trap-card__photo"
              title={armadilha.foto_tipo === 'real' ? 'Foto da armadilha' : 'Foto padrão do modelo'}
            >
              <FotoArmadilha
                className="trap-card__image"
                fotoTipo={armadilha.foto_tipo}
                fotoUrl={armadilha.foto_url}
                identificador={armadilha.identificador}
                key={armadilha.foto_url ?? 'padrao'}
                modelo={armadilha.modelo}
              />
            </div>
            <div className="trap-card__identity">
              <h3 className="trap-card__title" id={`titulo-${armadilha.id}`}>
                {armadilha.identificador}
              </h3>
              <p className="trap-card__location" title={localizacao}>{localizacao}</p>
            </div>
            {armadilha.status ? <StatusBadge status={armadilha.status} /> : null}
          </div>

          <div className="trap-card__reading">
            <AnelProgresso
              descricao={temLeitura
                ? `Saturação do refil ${formatIndiceSaturacao(armadilha.percentual_atual, armadilha.limiar_trocar)}`
                : `Sem leitura de saturação para ${armadilha.identificador}`}
              estado={temLeitura ? estado : 'neutro'}
              rotulo={rotuloSaturacao}
              tamanho={52}
              espessura={6}
              valor={saturacao}
            />
            <div className="trap-card__reading-copy">
              {temLeitura ? (
                <>
                  <p className="trap-card__forecast-label">Até saturar</p>
                  <p className="trap-card__forecast-value">
                    {formatDiasAteSaturar(armadilha.dias_ate_saturar)}
                  </p>
                </>
              ) : (
                <p className="trap-card__notice">Sem leitura</p>
              )}
            </div>
          </div>

          <div className="trap-card__footer">
            <span aria-hidden="true" className="trap-card__details-link">
              Ver detalhes
              <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
              </svg>
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
