import AnelProgresso from './AnelProgresso'
import { indiceSaturacao } from '../lib/saturacao'
import type { ArmadilhaLista, StatusAnalise } from '../services/tipos'

interface ResumoArmadilhaProps {
  armadilhas: ArmadilhaLista[] | null
}

function obterEstado(armadilhas: ArmadilhaLista[], temLeitura: boolean): StatusAnalise | 'neutro' {
  if (armadilhas.some((armadilha) => armadilha.status === 'trocar')) return 'trocar'
  if (armadilhas.some((armadilha) => armadilha.status === 'atencao')) return 'atencao'
  return temLeitura ? 'ok' : 'neutro'
}

function formatarPercentual(valor: number): string {
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(valor)}%`
}

/** Resume a saturação média e a quantidade de armadilhas em cada prioridade. */
export default function ResumoArmadilha({ armadilhas }: ResumoArmadilhaProps) {
  const leituras = (armadilhas ?? []).filter(
    (armadilha) => armadilha.refil_ativo !== null && armadilha.percentual_atual !== null,
  )
  const media = leituras.length > 0
    ? leituras.reduce(
        (soma, armadilha) => soma + indiceSaturacao(armadilha.percentual_atual!, armadilha.limiar_trocar),
        0,
      ) / leituras.length
    : null
  const valorDisponivel = armadilhas !== null

  return (
    <section aria-label="Resumo das armadilhas" className="dashboard-summary">
      <div className="dashboard-summary__gauge">
        <p className="dashboard-summary__label">Saturação média</p>
        <AnelProgresso
          descricao={media === null
            ? 'Saturação média indisponível, sem leituras'
            : `Saturação média ${formatarPercentual(media)}`}
          estado={obterEstado(armadilhas ?? [], media !== null)}
          rotulo={media === null ? '—' : formatarPercentual(media)}
          tamanho={104}
          valor={media ?? 0}
        />
        <span className="dashboard-summary__gauge-detail">
          {media === null ? 'Sem leitura' : `${leituras.length} ${leituras.length === 1 ? 'leitura' : 'leituras'}`}
        </span>
      </div>

      <dl className="dashboard-summary__metrics">
        <div className="dashboard-summary__metric">
          <dt>Armadilhas</dt>
          <dd>{valorDisponivel ? armadilhas.length : '—'}</dd>
        </div>
        <div className="dashboard-summary__metric dashboard-summary__metric--attention">
          <dt>Em atenção</dt>
          <dd>{valorDisponivel ? armadilhas.filter((item) => item.status === 'atencao').length : '—'}</dd>
        </div>
        <div className="dashboard-summary__metric dashboard-summary__metric--danger">
          <dt>Trocar agora</dt>
          <dd>{valorDisponivel ? armadilhas.filter((item) => item.status === 'trocar').length : '—'}</dd>
        </div>
      </dl>
    </section>
  )
}
