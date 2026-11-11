import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { estadoInicialDoPreparo, type EstadoPreparo } from '../lib/preparoPainel'
import PreparandoPainel from './PreparandoPainel'

describe('PreparandoPainel', () => {
  it('mostra o título, o progresso e as três etapas no início', () => {
    render(<PreparandoPainel estado={estadoInicialDoPreparo()} />)

    expect(screen.getByRole('heading', { name: 'Preparando seu painel' })).toBeVisible()
    expect(screen.getByRole('progressbar', { name: 'Progresso do preparo' })).toHaveAttribute(
      'aria-valuenow',
      '33',
    )
    expect(screen.getByText('Sessão confirmada')).toBeVisible()
    expect(screen.getByText('Carregando armadilhas')).toBeVisible()
    expect(screen.getByText('Preparando gráficos')).toBeVisible()
  })

  it('troca os rótulos quando as etapas terminam', () => {
    const estado: EstadoPreparo = {
      etapas: { sessao: 'feita', armadilhas: 'feita', graficos: 'feita' },
      percentual: 100,
    }

    render(<PreparandoPainel estado={estado} />)

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Armadilhas carregadas')).toBeVisible()
    expect(screen.getByText('Gráficos prontos')).toBeVisible()
  })
})
