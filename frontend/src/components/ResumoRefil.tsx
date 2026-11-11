import { formatData, formatDiasAteSaturar } from '../lib/formatacao'
import { formatIndiceSaturacao, indiceSaturacao } from '../lib/saturacao'
import type { RefilAtivo, StatusAnalise } from '../services/tipos'
import StatusBadge from './StatusBadge'
import AnelProgresso from './AnelProgresso'

interface ResumoRefilProps {
  refil: RefilAtivo | null
  percentualAtual: number | null
  status: StatusAnalise | null
  diasAteSaturar: number | null
  limiarTrocar?: number
}

/** Apresenta somente os valores atuais fornecidos pela API.
 * @param props Refil ativo e estado consolidado recebido do backend.
 * @returns Dados atuais ou orientação para registrar o primeiro refil.
 */
export default function ResumoRefil({
  refil,
  percentualAtual,
  status,
  diasAteSaturar,
  limiarTrocar,
}: ResumoRefilProps) {
  return (
    <section
      aria-labelledby="titulo-refil-ativo"
      className="refill-summary surface-panel rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h2
        className="section-title"
        id="titulo-refil-ativo"
      >
        Refil ativo
      </h2>
      {refil ? (
        <>
          <div className="refill-summary__highlight">
            <AnelProgresso
              descricao={`Saturação do refil: ${formatIndiceSaturacao(percentualAtual, limiarTrocar)}`}
              estado={percentualAtual === null ? 'neutro' : status ?? 'neutro'}
              rotulo={formatIndiceSaturacao(percentualAtual, limiarTrocar)}
              subrotulo="saturação do refil"
              tamanho={150}
              valor={percentualAtual === null ? 0 : indiceSaturacao(percentualAtual, limiarTrocar)}
            />
            {status ? <StatusBadge status={status} /> : <p>Sem leitura</p>}
            <p className="refill-summary__forecast">
              {diasAteSaturar !== null && diasAteSaturar > 0
                ? `Troca prevista em ${diasAteSaturar} ${diasAteSaturar === 1 ? 'dia' : 'dias'}`
                : formatDiasAteSaturar(diasAteSaturar)}
            </p>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-slate-700">Instalado em</dt>
              <dd className="mt-1 break-words font-semibold text-slate-950">
                {formatData(refil.data_instalacao)}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-700">Dias em uso</dt>
              <dd className="mt-1 break-words font-semibold text-slate-950">
                {refil.dias_em_uso} {refil.dias_em_uso === 1 ? 'dia' : 'dias'}
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-700">
          Sem refil ativo. Registre um refil para iniciar o acompanhamento da saturação.
        </p>
      )}
    </section>
  )
}
