import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ResumoArmadilha from './ResumoArmadilha'
import type { ArmadilhaLista } from '../services/tipos'

const criarArmadilha = (
  dados: Partial<ArmadilhaLista> & Pick<ArmadilhaLista, 'id' | 'identificador'>,
): ArmadilhaLista => ({
  id: dados.id,
  identificador: dados.identificador,
  localizacao: 'Depósito',
  modelo: null,
  modelo_id: null,
  refil_ativo: dados.refil_ativo === undefined
    ? { id: `refil-${dados.id}`, data_instalacao: '2026-10-01', dias_em_uso: 13 }
    : dados.refil_ativo,
  percentual_atual: dados.percentual_atual === undefined ? 5 : dados.percentual_atual,
  status: dados.status === undefined ? 'ok' : dados.status,
  dias_ate_saturar: 5,
  limiar_trocar: 20,
  foto_tipo: 'padrao',
  foto_url: null,
  ultima_analise_em: '2026-10-14T08:00:00Z',
  em_alerta_desde: null,
})

describe('ResumoArmadilha', () => {
  it('resume saturação média e contagens, usando a cor do alerta mais urgente', () => {
    render(
      <ResumoArmadilha
        armadilhas={[
          criarArmadilha({ id: 'arm-1', identificador: 'ARM-001', percentual_atual: 5, status: 'atencao' }),
          criarArmadilha({ id: 'arm-2', identificador: 'ARM-002', percentual_atual: 10, status: 'trocar' }),
          criarArmadilha({
            id: 'arm-3',
            identificador: 'ARM-003',
            percentual_atual: null,
            refil_ativo: null,
            status: null,
          }),
        ]}
      />,
    )

    const resumo = screen.getByRole('region', { name: 'Resumo das armadilhas' })
    expect(within(resumo).getByRole('img', { name: 'Saturação média 30%' })).toBeVisible()
    expect(within(resumo).getByText('2 leituras')).toBeVisible()
    expect(within(resumo).getByText('Armadilhas').parentElement).toHaveTextContent('3')
    expect(within(resumo).getByText('Em atenção').parentElement).toHaveTextContent('1')
    expect(within(resumo).getByText('Trocar agora').parentElement).toHaveTextContent('1')
    expect(within(resumo).getByRole('img', { name: 'Saturação média 30%' })).toHaveClass(
      'anel-progresso--trocar',
    )
  })

  it('mostra valores indisponíveis e anel neutro sem leituras', () => {
    render(<ResumoArmadilha armadilhas={[]} />)

    expect(screen.getByRole('img', { name: 'Saturação média indisponível, sem leituras' })).toBeVisible()
    expect(screen.getByText('Sem leitura')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Saturação média indisponível, sem leituras' })).toHaveClass(
      'anel-progresso--neutro',
    )
  })

  it('exibe traços enquanto os dados ainda não chegaram', () => {
    render(<ResumoArmadilha armadilhas={null} />)

    const resumo = screen.getByRole('region', { name: 'Resumo das armadilhas' })
    expect(within(resumo).getByRole('img', { name: 'Saturação média indisponível, sem leituras' })).toBeVisible()
    expect(within(resumo).getAllByText('—')).toHaveLength(4)
  })
})
