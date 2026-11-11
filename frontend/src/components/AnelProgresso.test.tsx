import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AnelProgresso from './AnelProgresso'

describe('AnelProgresso', () => {
  it('limita o valor e formata o percentual com arredondamento pt-BR', () => {
    const { rerender } = render(<AnelProgresso descricao="Cobertura do refil" valor={120} />)

    expect(screen.getByRole('img', { name: 'Cobertura do refil' })).toHaveAttribute('width', '104')
    expect(screen.getByText('100%')).toBeInTheDocument()

    rerender(<AnelProgresso descricao="Cobertura do refil" valor={-12} />)
    expect(screen.getByText('0%')).toBeInTheDocument()

    rerender(<AnelProgresso descricao="Cobertura do refil" valor={63.26} />)
    expect(screen.getByText('63,3%')).toBeInTheDocument()
  })

  it('usa papel de imagem por padrão e mantém os rótulos dentro do SVG', () => {
    render(
      <AnelProgresso
        descricao="Saturação média"
        estado="atencao"
        rotulo="72%"
        subrotulo="cobertura"
        tamanho={150}
        valor={72}
      />,
    )

    const anel = screen.getByRole('img', { name: 'Saturação média' })
    expect(anel).toHaveAttribute('width', '150')
    expect(anel.querySelector('.anel-progresso__arco')).toHaveAttribute('stroke-width', '11')
    expect(anel.querySelector('.anel-progresso__arco')).toHaveAttribute('stroke-dasharray')
    expect(anel.querySelector('.anel-progresso__rotulo')).toHaveTextContent('72%')
    expect(anel.querySelector('.anel-progresso__subrotulo')).toHaveTextContent('cobertura')
  })

  it('expõe os valores acessíveis quando representa progresso', () => {
    render(
      <AnelProgresso
        descricao="Progresso da análise"
        semantica="progresso"
        valor={48.6}
      />,
    )

    const anel = screen.getByRole('progressbar', { name: 'Progresso da análise' })
    expect(anel).toHaveAttribute('aria-valuemin', '0')
    expect(anel).toHaveAttribute('aria-valuemax', '100')
    expect(anel).toHaveAttribute('aria-valuenow', '48.6')
    expect(anel).toHaveAttribute('aria-valuetext', '48,6%')
  })
})
