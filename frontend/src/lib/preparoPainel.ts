import { listArmadilhas } from '../services/armadilhas'
import { CHAVE_ARMADILHAS, gravarCache } from './cacheLocal'

/** Etapas do preparo mostrado entre a senha aceita e a abertura do painel. */
export type EtapaPreparo = 'sessao' | 'armadilhas' | 'graficos'
export type SituacaoEtapa = 'feita' | 'em_curso' | 'pendente'

export interface EstadoPreparo {
  etapas: Record<EtapaPreparo, SituacaoEtapa>
  /** De 0 a 100, pela fração de etapas concluídas. */
  percentual: number
}

/** O preparo nunca segura o usuário além deste tempo: o que não chegou carrega depois. */
export const TETO_PREPARO_MS = 2500

const ORDEM: EtapaPreparo[] = ['sessao', 'armadilhas', 'graficos']

/** Calcula o percentual de um conjunto de etapas. */
export function percentualDoPreparo(etapas: Record<EtapaPreparo, SituacaoEtapa>): number {
  const feitas = ORDEM.filter((etapa) => etapas[etapa] === 'feita').length
  return Math.round((feitas / ORDEM.length) * 100)
}

/** Estado de partida: a sessão já foi confirmada pelo login; o resto está em curso. */
export function estadoInicialDoPreparo(): EstadoPreparo {
  const etapas: Record<EtapaPreparo, SituacaoEtapa> = {
    sessao: 'feita',
    armadilhas: 'em_curso',
    graficos: 'em_curso',
  }
  return { etapas, percentual: percentualDoPreparo(etapas) }
}

function carregarCodigoDosGraficos(): Promise<unknown> {
  // É o mesmo módulo que o detalhe da armadilha carrega sob demanda; baixá-lo antes o abre na hora.
  return import('../components/EvolucaoGrafico')
}

/** Deixa pronto o que o painel vai usar, em paralelo e sem nunca falhar.
 *
 * Busca a lista de armadilhas (e a guarda no cache local, de onde o painel a lê ao abrir) e baixa o
 * código dos gráficos. Falhas são ignoradas: o painel carrega o que faltar sozinho.
 * @param aoAvancar Chamada a cada etapa que termina, com o estado atualizado.
 * @param tetoMs Tempo máximo de espera.
 */
export async function prepararPainel(
  aoAvancar: (estado: EstadoPreparo) => void,
  tetoMs: number = TETO_PREPARO_MS,
): Promise<void> {
  const etapas = estadoInicialDoPreparo().etapas
  let acompanhando = true

  const emitir = () => {
    if (acompanhando) aoAvancar({ etapas: { ...etapas }, percentual: percentualDoPreparo(etapas) })
  }
  const concluir = (etapa: EtapaPreparo) => () => {
    etapas[etapa] = 'feita'
    emitir()
  }

  emitir()
  const tarefas = [
    listArmadilhas()
      .then((lista) => {
        if (Array.isArray(lista)) gravarCache(CHAVE_ARMADILHAS, lista)
      })
      .catch(() => undefined)
      .finally(concluir('armadilhas')),
    carregarCodigoDosGraficos()
      .catch(() => undefined)
      .finally(concluir('graficos')),
  ]

  let temporizador: ReturnType<typeof setTimeout> | undefined
  const limite = new Promise<void>((resolver) => {
    temporizador = setTimeout(resolver, tetoMs)
  })
  try {
    await Promise.race([Promise.allSettled(tarefas), limite])
  } finally {
    clearTimeout(temporizador)
    acompanhando = false
  }
}

/** Baixa o código dos gráficos quando o navegador está ocioso, para o detalhe abrir na hora.
 * @returns Função que cancela a pré-carga.
 */
export function aquecerGraficosOcioso(): () => void {
  const executar = () => {
    void carregarCodigoDosGraficos().catch(() => undefined)
  }

  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(executar, { timeout: 4000 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(executar, 2000)
  return () => window.clearTimeout(id)
}
