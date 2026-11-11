import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import CartaoArmadilha from './CartaoArmadilha'
import type { ArmadilhaLista } from '../services/tipos'

const armadilhaBase: ArmadilhaLista = {
  id: 'arm-1',
  identificador: 'ARM-001',
  localizacao: 'Depósito',
  modelo: 'StickFly K-45',
  modelo_id: null,
  refil_ativo: { id: 'refil-1', data_instalacao: '2026-10-01', dias_em_uso: 13 },
  percentual_atual: 64.3,
  status: 'atencao',
  dias_ate_saturar: 5,
  limiar_trocar: 20,
  foto_tipo: 'padrao',
  foto_url: null,
  ultima_analise_em: '2026-10-14T08:00:00Z',
  em_alerta_desde: null,
}

const renderCartao = (armadilha: ArmadilhaLista) =>
  render(
    <MemoryRouter>
      <CartaoArmadilha armadilha={armadilha} />
    </MemoryRouter>,
  )

describe('CartaoArmadilha', () => {
  it('mostra o mini-anel, o status, a previsão e o atalho para o detalhe', () => {
    renderCartao(armadilhaBase)

    expect(screen.getByRole('img', { name: 'Saturação do refil 100,00%' })).toBeVisible()
    expect(screen.getByText('Atenção')).toBeVisible()
    expect(screen.getByText('Atenção').closest('dl')).toBeNull()
    expect(screen.getByText('5 d')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ver ARM-001' })).toHaveAttribute(
      'href',
      '/armadilhas/arm-1',
    )
  })

  it('mostra o anel neutro e “Sem leitura” quando não há refil ativo', () => {
    renderCartao({
      ...armadilhaBase,
      refil_ativo: null,
      percentual_atual: null,
      status: null,
      dias_ate_saturar: null,
      limiar_trocar: 20,
      foto_tipo: 'padrao',
      foto_url: null,
      ultima_analise_em: null,
    })

    expect(screen.getByText('Sem leitura')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Sem leitura de saturação para ARM-001' })).toBeVisible()
    expect(screen.getByRole('article').querySelector('.trap-card__forecast-value')).toBeNull()
    expect(screen.queryByText('Atenção')).not.toBeInTheDocument()
  })

  it('não exibe uma previsão quando a leitura do refil está ausente', () => {
    renderCartao({
      ...armadilhaBase,
      percentual_atual: null,
      status: null,
      dias_ate_saturar: null,
      limiar_trocar: 20,
      foto_tipo: 'padrao',
      foto_url: null,
      ultima_analise_em: null,
    })

    expect(screen.getByText('Sem leitura')).toBeVisible()
    expect(screen.queryByText('Até saturar')).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Sem leitura de saturação para ARM-001' })).toBeVisible()
  })

  it('usa um traço quando a leitura existe e a previsão não está disponível', () => {
    renderCartao({ ...armadilhaBase, dias_ate_saturar: null })

    expect(screen.getByText('—')).toBeVisible()
  })

  it('mostra a foto padrão do modelo quando a armadilha não tem foto real', () => {
    renderCartao(armadilhaBase)

    expect(screen.getByRole('img', { name: /Foto padrão do modelo StickFly K-45/ })).toBeVisible()
    expect(screen.getByTitle('Foto padrão do modelo')).toBeVisible()
  })

  it('mostra a foto real pela foto_url sem consultar as análises', () => {
    renderCartao({
      ...armadilhaBase,
      foto_tipo: 'real',
      foto_url: '/api/armadilhas/arm-1/foto?v=9',
    })

    expect(screen.getByRole('img', { name: 'Foto da armadilha ARM-001' })).toHaveAttribute(
      'src',
      'http://localhost:8000/api/armadilhas/arm-1/foto?v=9',
    )
    expect(screen.getByTitle('Foto da armadilha')).toBeVisible()
  })

  it.each([
    [5, '20,00%'],
    [10, '40,00%'],
    [20, '80,00%'],
    [25, '100,00%'],
  ])('converte cobertura %s em saturação %s', (cobertura, esperado) => {
    renderCartao({ ...armadilhaBase, percentual_atual: cobertura })

    expect(screen.getByRole('img', { name: `Saturação do refil ${esperado}` })).toBeVisible()
  })
})
