import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import BarrasHachuradas from './BarrasHachuradas'

describe('BarrasHachuradas', () => {
  it('desenha a barra destacada, o balão formatado e os títulos das barras', () => {
    const dados = [
      { rotulo: '01/10', valor: 12 },
      { rotulo: '08/10', valor: 18.25 },
      { rotulo: '15/10', valor: 0 },
    ]
    render(
      <BarrasHachuradas
        dados={dados}
        descricao="Cobertura ao longo do ciclo"
        formatarValor={(valor) => `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
      />,
    )

    const grafico = screen.getByRole('img', { name: 'Cobertura ao longo do ciclo' })
    expect(grafico).toHaveAttribute('height', '118')
    expect(grafico.querySelectorAll('rect.barras-hachuradas__barra')).toHaveLength(3)
    expect(grafico.querySelector('.barras-hachuradas__barra--destaque')).toHaveAttribute(
      'fill',
      'var(--app-primary)',
    )
    expect(grafico.querySelector('.barras-hachuradas__balao text')).toHaveTextContent('0%')
    expect(grafico.querySelectorAll('title')).toHaveLength(3)
    expect(grafico.querySelector('title')).toHaveTextContent('01/10: 12')
  })

  it('gera identificadores de hachura únicos por instância', () => {
    const dados = [{ rotulo: 'Hoje', valor: 40 }, { rotulo: 'Ontem', valor: 35 }]
    const { container } = render(
      <>
        <BarrasHachuradas dados={dados} descricao="Gráfico A" />
        <BarrasHachuradas dados={dados} descricao="Gráfico B" />
      </>,
    )

    const padroes = Array.from(container.querySelectorAll('pattern'))
    const ids = padroes.map((padrao) => padrao.id)
    expect(padroes).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)

    const barrasHachuradas = Array.from(container.querySelectorAll(
      '.barras-hachuradas__barra:not(.barras-hachuradas__barra--destaque)',
    ))
    expect(barrasHachuradas[0]).toHaveAttribute('fill', `url(#${ids[0]})`)
    expect(barrasHachuradas[1]).toHaveAttribute('fill', `url(#${ids[1]})`)
  })

  it('reduz barras e rótulos quando há mais de 14 leituras', () => {
    const dados = Array.from({ length: 15 }, (_, indice) => ({
      rotulo: `Leitura ${indice + 1}`,
      valor: indice * 3,
    }))
    render(<BarrasHachuradas dados={dados} descricao="Histórico extenso" />)

    const grafico = screen.getByRole('img', { name: 'Histórico extenso' })
    expect(grafico.querySelector('.barras-hachuradas__barra')).toHaveAttribute('width', '12')
    expect(grafico.querySelectorAll('.barras-hachuradas__rotulo').length).toBeLessThan(15)
    expect(grafico.querySelectorAll('.barras-hachuradas__rotulo')).toHaveLength(6)
  })

  it('não desenha SVG quando não há leituras', () => {
    const { container } = render(<BarrasHachuradas dados={[]} descricao="Sem leituras" />)

    expect(container.querySelector('svg')).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Sem leituras' })).not.toBeInTheDocument()
  })
})
