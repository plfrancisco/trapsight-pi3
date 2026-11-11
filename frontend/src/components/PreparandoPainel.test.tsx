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

  it('usa o anel de progresso com o percentual no centro e a descrição acessível', () => {
    const { container } = render(<PreparandoPainel estado={estadoInicialDoPreparo()} />)

    const anel = screen.getByRole('progressbar', { name: 'Progresso do preparo' })
    expect(anel.tagName.toLowerCase()).toBe('svg')
    expect(anel).toHaveAttribute('aria-valuemin', '0')
    expect(anel).toHaveAttribute('aria-valuemax', '100')
    expect(anel).toHaveAttribute('width', '120')
    expect(container.querySelector('.anel-progresso__rotulo')).toHaveTextContent('33%')
    expect(container.querySelector('.preparo__trilho')).toBeNull()
  })

  it('marca cada etapa pela situação: feita com ✓, em curso e pendente', () => {
    const estado: EstadoPreparo = {
      etapas: { sessao: 'feita', armadilhas: 'em_curso', graficos: 'pendente' },
      percentual: 33,
    }
    const { container } = render(<PreparandoPainel estado={estado} />)

    const itens = Array.from(container.querySelectorAll('li'))
    expect(itens.map((item) => item.getAttribute('data-situacao'))).toEqual([
      'feita',
      'em_curso',
      'pendente',
    ])
    expect(itens[0].querySelector('.preparo__marca svg')).not.toBeNull()
    expect(itens[1].querySelector('.preparo__marca svg')).toBeNull()
    expect(itens[2].querySelector('.preparo__marca svg')).toBeNull()
  })

  it('mostra a logo e mantém a região de status', () => {
    render(<PreparandoPainel estado={estadoInicialDoPreparo()} />)

    expect(screen.getByRole('status')).toBeVisible()
    expect(screen.getByRole('img', { name: 'TrapSight' })).toBeVisible()
  })
})
