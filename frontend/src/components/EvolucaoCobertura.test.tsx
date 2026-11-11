import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import EvolucaoCobertura from './EvolucaoCobertura'
import type { Analise } from '../services/tipos'

function buildAnalise(
  id: string,
  analisadoEm: string,
  percentual: number,
): Analise {
  return {
    id,
    refil_id: 'refil-1',
    armadilha_id: 'armadilha-1',
    analisado_em: analisadoEm,
    percentual_coberto: percentual,
    status: percentual >= 20 ? 'trocar' : percentual >= 10 ? 'atencao' : 'ok',
    modelo_versao: '1.0.0',
    imagem_url: `/analises/${id}/imagem`,
  }
}

const analisesAtivas = [
  buildAnalise('analise-1', '2026-10-01T08:00:00Z', 20),
  buildAnalise('analise-2', '2026-10-05T08:00:00Z', 45),
  buildAnalise('analise-3', '2026-10-10T08:00:00Z', 72),
]

describe('EvolucaoCobertura', () => {
  // O gráfico entra por import dinâmico (lazy) e o Recharts é pesado: carregar o
  // módulo aqui, uma vez, faz o lazy resolver na hora e tira a espera do teste.
  // O limite maior vale só para esta carga, que é lenta quando a suíte roda em paralelo.
  beforeAll(async () => {
    await import('./EvolucaoGrafico')
  }, 60000)

  it('mantém o gráfico interativo e a foto do registro selecionado sem controles de vídeo', async () => {
    render(<EvolucaoCobertura analisesAtivas={analisesAtivas} diasAteSaturar={12} />)

    expect(await screen.findByText('Previsão de troca', {}, { timeout: 10_000 })).toBeVisible()
    expect(screen.getByRole('group', { name: /Evolução da saturação/ })).toBeVisible()
    expect(screen.getByText('Passe o cursor, toque ou use as setas no gráfico para ver a foto daquela data.')).toBeVisible()
    expect(
      screen.getByRole('img', { name: /Imagem com a máscara do modelo da análise/ }),
    ).toHaveAttribute('src', 'http://localhost:8000/api/analises/analise-1/mascara')
    expect(screen.queryByRole('button', { name: 'Ver foto original' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Escopo temporal' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Reproduzir|Pausar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('slider')).not.toBeInTheDocument()
  })

  it('exibe a foto quando há só uma medição', () => {
    render(<EvolucaoCobertura analisesAtivas={[analisesAtivas[0]]} />)

    expect(
      screen.getByRole('img', {
        name: /Imagem original da armadilha registrada/,
      }),
    ).toBeVisible()
    expect(screen.queryByRole('group', { name: /Evolução da saturação/ })).not.toBeInTheDocument()
  })

  it('não renderiza conteúdo quando não há análises', () => {
    const { container } = render(<EvolucaoCobertura analisesAtivas={[]} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('filtra apenas as barras com leituras reais e destaca a mais recente', () => {
    render(<EvolucaoCobertura analisesAtivas={analisesAtivas} />)
    const grafico = () => screen.getByRole('img', { name: /Cobertura real da placa/ })
    expect(grafico().querySelectorAll('title')).toHaveLength(3)
    expect(screen.getByRole('button', { name: '30 dias' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '30 dias' })).toHaveAttribute('title', 'O histórico carregado não cobre 30 dias')

    fireEvent.click(screen.getByRole('button', { name: '7 dias' }))
    expect(screen.getByRole('button', { name: '7 dias' })).toHaveAttribute('aria-pressed', 'true')
    expect(grafico().querySelectorAll('title')).toHaveLength(2)
    expect(within(grafico()).queryByText(/01\/10\/2026/)).not.toBeInTheDocument()
    expect(within(grafico()).getByText('72,00%')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Refil' }))
    expect(grafico().querySelectorAll('title')).toHaveLength(3)
  })

  it('desabilita períodos sem datas suficientes e mantém a única leitura no refil', () => {
    render(<EvolucaoCobertura analisesAtivas={[analisesAtivas[0]]} />)
    expect(screen.getByRole('button', { name: '7 dias' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '30 dias' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Refil' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: /Cobertura real da placa/ }).querySelectorAll('title')).toHaveLength(1)
  })

  it('habilita 30 dias quando o histórico cobre o período e mantém a ordem cronológica', () => {
    render(<EvolucaoCobertura analisesAtivas={[
      buildAnalise('ultima', '2026-10-31T08:00:00Z', 18),
      buildAnalise('primeira', '2026-09-01T08:00:00Z', 2),
      buildAnalise('intermediaria', '2026-10-15T08:00:00Z', 10),
    ]} />)
    fireEvent.click(screen.getByRole('button', { name: '30 dias' }))
    const titulos = screen.getByRole('img', { name: /Cobertura real da placa/ }).querySelectorAll('title')
    expect(titulos).toHaveLength(2)
    expect(titulos[0]).toHaveTextContent('15/10/2026')
    expect(titulos[1]).toHaveTextContent('31/10/2026')
    expect(screen.getByRole('button', { name: '30 dias' })).toHaveAttribute('aria-pressed', 'true')
  })
})
