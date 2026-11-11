import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CabecalhoNovaAnalise from './CabecalhoNovaAnalise'

describe('CabecalhoNovaAnalise', () => {
  it('identifica o formulário como Nova análise', () => {
    render(<CabecalhoNovaAnalise />)

    expect(screen.getByText('Processamento de imagem')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'Nova análise' })).toBeVisible()
    expect(screen.getByText(/Envie uma foto da superfície adesiva/)).toBeVisible()
  })

  it('identifica o resultado sem repetir a orientação do formulário', () => {
    render(<CabecalhoNovaAnalise resultado />)

    expect(screen.getByRole('heading', { level: 1, name: 'Resultado da análise' })).toBeVisible()
    expect(screen.queryByText(/Envie uma foto da superfície adesiva/)).not.toBeInTheDocument()
  })
})
