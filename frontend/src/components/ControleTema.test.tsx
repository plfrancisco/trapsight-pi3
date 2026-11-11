import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ControleTema from './ControleTema'

describe('ControleTema', () => {
  it('mostra o rótulo completo do tema de destino por padrão', () => {
    render(<ControleTema onAlternar={vi.fn()} tema="claro" />)

    const botao = screen.getByRole('button', { name: 'Ativar tema escuro' })
    expect(botao).toHaveTextContent('Tema escuro')
  })

  it('mostra só o nome do tema de destino no formato de chip', () => {
    const { rerender } = render(<ControleTema onAlternar={vi.fn()} rotuloCurto tema="claro" />)
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toHaveTextContent(/^Escuro$/)

    rerender(<ControleTema onAlternar={vi.fn()} rotuloCurto tema="escuro" />)
    expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toHaveTextContent(/^Claro$/)
  })

  it('chama a alternância ao clicar', async () => {
    const aoAlternar = vi.fn()
    render(<ControleTema onAlternar={aoAlternar} rotuloCurto tema="claro" />)

    await userEvent.setup().click(screen.getByRole('button'))

    expect(aoAlternar).toHaveBeenCalledTimes(1)
  })
})
