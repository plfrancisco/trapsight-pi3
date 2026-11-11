import { useCallback, useState } from 'react'
import { useOutletContext } from 'react-router'
import Botao from '../components/Botao'
import CartaoArmadilha from '../components/CartaoArmadilha'
import LinkBotao from '../components/LinkBotao'
import MensagemErro from '../components/MensagemErro'
import PainelAlertas from '../components/PainelAlertas'
import ResumoArmadilha from '../components/ResumoArmadilha'
import { useCarregamento } from '../hooks/useCarregamento'
import { CHAVE_ARMADILHAS } from '../lib/cacheLocal'
import { ApiError } from '../services/erros'
import { listArmadilhas } from '../services/armadilhas'
import type { ArmadilhaLista } from '../services/tipos'

/** A última lista abre na hora e é atualizada por baixo; o cache é apagado ao sair. */
const CACHE_ARMADILHAS = {
  chave: CHAVE_ARMADILHAS,
  validar: (valor: unknown): valor is ArmadilhaLista[] => Array.isArray(valor),
}

interface ContextoBuscaDashboard {
  termoBusca?: string
}

type FiltroStatus = 'todas' | 'atencao' | 'trocar'

function filtrarArmadilhas(armadilhas: ArmadilhaLista[], termo: string): ArmadilhaLista[] {
  const busca = termo.trim().toLocaleLowerCase('pt-BR')
  if (!busca) return armadilhas

  return armadilhas.filter((armadilha) =>
    [armadilha.identificador, armadilha.localizacao, armadilha.modelo]
      .some((campo) => campo?.toLocaleLowerCase('pt-BR').includes(busca)),
  )
}

/** Apresenta o que pede ação hoje e as armadilhas que sustentam essa fila. */
export default function DashboardPage() {
  const loadArmadilhas = useCallback(
    (signal: AbortSignal) => listArmadilhas(signal),
    [],
  )
  const { dados, erro, carregando, recarregar: reload } = useCarregamento(
    loadArmadilhas,
    CACHE_ARMADILHAS,
  )
  // Com dados guardados a tela já aparece; só sem eles vale o esqueleto ou o erro bloqueante.
  const carregandoSemDados = carregando && dados === null
  const atualizando = carregando && dados !== null
  const erroBloqueante = erro !== null && dados === null
  const falhaAoAtualizar = erro !== null && dados !== null
  const contextoBusca = useOutletContext<ContextoBuscaDashboard | null>()
  const termoBusca = contextoBusca?.termoBusca ?? ''
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('todas')
  const armadilhasDaBusca = dados === null ? [] : filtrarArmadilhas(dados, termoBusca)
  const armadilhasVisiveis = filtroStatus === 'todas'
    ? armadilhasDaBusca
    : armadilhasDaBusca.filter((armadilha) => armadilha.status === filtroStatus)

  return (
    <div className="dashboard-page page-stack">
      <header className="dashboard-hero">
        <p className="page-kicker">Monitoramento da operação</p>
        <h1 className="dashboard-hero__title">Visão geral</h1>
        <p className="dashboard-hero__description">
          Prioridades de hoje, leituras de saturação e tempo previsto para a próxima troca.
        </p>
      </header>

      <ResumoArmadilha armadilhas={dados === null ? null : armadilhasDaBusca} />

      <PainelAlertas
        armadilhas={dados === null ? null : armadilhasDaBusca}
        carregando={carregandoSemDados}
        erro={erroBloqueante}
        instanteReferencia={new Date()}
      />

      <section aria-labelledby="titulo-armadilhas" className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2 className="section-title" id="titulo-armadilhas">
              Armadilhas monitoradas
            </h2>
            <p className="section-description">
              {termoBusca.trim()
                ? `Resultados para “${termoBusca.trim()}”.`
                : 'Cada cartão mostra a leitura mais recente e o prazo até a saturação.'}
            </p>
          </div>
          {atualizando ? (
            <span className="section-count" role="status">Atualizando…</span>
          ) : dados !== null ? (
            <span className="section-count">
              {armadilhasVisiveis.length === 1
                ? '1 armadilha'
                : `${armadilhasVisiveis.length} armadilhas`}
            </span>
          ) : null}
        </div>

        <div aria-label="Filtrar armadilhas por status" className="dashboard-filters" role="group">
          {([
            ['todas', 'Todas'],
            ['atencao', 'Atenção'],
            ['trocar', 'Trocar'],
          ] as const).map(([valor, rotulo]) => (
            <button
              aria-pressed={filtroStatus === valor}
              className="dashboard-filter"
              key={valor}
              onClick={() => setFiltroStatus(valor)}
              type="button"
            >
              {rotulo}
            </button>
          ))}
        </div>

        {carregandoSemDados ? (
          <ul aria-label="Carregando armadilhas" aria-busy="true" className="trap-grid trap-grid--loading">
            {Array.from({ length: 4 }, (_, indice) => (
              <li aria-hidden="true" className="trap-card-skeleton" key={indice}>
                <span className="skeleton-block skeleton-block--thumb" />
                <span className="skeleton-block skeleton-block--title" />
                <span className="skeleton-block skeleton-block--reading" />
              </li>
            ))}
          </ul>
        ) : null}

        {falhaAoAtualizar ? (
          <p className="empty-state-panel" role="status">
            Não foi possível atualizar. Mostrando os dados da última visita.
          </p>
        ) : null}

        {erroBloqueante ? (
          <div className="state-panel state-panel--error">
            <MensagemErro
              erro={
                erro instanceof ApiError
                  ? erro
                  : 'Não foi possível carregar as armadilhas.'
              }
            />
            <Botao onClick={reload} variante="primario">
              Tentar novamente
            </Botao>
          </div>
        ) : null}

        {dados?.length === 0 ? (
          <section aria-labelledby="titulo-vazio" className="empty-state-panel">
            <h3 className="section-title" id="titulo-vazio">Nenhuma armadilha cadastrada</h3>
            <p className="section-description">
              Cadastre a primeira armadilha para começar a acompanhar as leituras e os refis.
            </p>
            <LinkBotao to="/armadilhas/nova" variante="primario">
              Cadastrar primeira armadilha
            </LinkBotao>
          </section>
        ) : null}

        {armadilhasDaBusca.length > 0 && armadilhasVisiveis.length === 0 && filtroStatus !== 'todas' ? (
          <p className="empty-state-panel" role="status">
            Nenhuma armadilha nesse filtro.
          </p>
        ) : null}

        {dados && dados.length > 0 && armadilhasDaBusca.length === 0 && termoBusca.trim() ? (
          <p className="empty-state-panel" role="status">
            Nenhuma armadilha encontrada para “{termoBusca.trim()}”.
          </p>
        ) : null}

        {armadilhasVisiveis.length > 0 ? (
          <ul className="trap-grid">
            {armadilhasVisiveis.map((armadilha) => (
              <li key={armadilha.id}>
                <CartaoArmadilha armadilha={armadilha} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  )
}
