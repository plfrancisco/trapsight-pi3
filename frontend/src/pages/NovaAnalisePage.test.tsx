import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NovaAnalisePage from './NovaAnalisePage'
import { ApiError } from '../services/erros'
import type { Analise, ArmadilhaLista } from '../services/tipos'

vi.mock('../services/armadilhas', () => ({ listArmadilhas: vi.fn() }))
vi.mock('../services/analises', () => ({ createAnalise: vi.fn() }))

import { createAnalise } from '../services/analises'
import { listArmadilhas } from '../services/armadilhas'

const armadilhaComRefil: ArmadilhaLista = {
  id: 'arm-1',
  identificador: 'ARM-001',
  localizacao: 'Depósito',
  modelo: 'StickFly K-45',
  modelo_id: null,
  refil_ativo: { id: 'refil-1', data_instalacao: '2026-10-01', dias_em_uso: 13 },
  percentual_atual: null,
  status: null,
  dias_ate_saturar: null,
  limiar_trocar: 20,
  foto_tipo: 'padrao',
  foto_url: null,
  ultima_analise_em: null,
  em_alerta_desde: null,
}

const armadilhaSemRefil: ArmadilhaLista = {
  ...armadilhaComRefil,
  id: 'arm-sem-refil',
  identificador: 'ARM-SEM-REFIL',
  refil_ativo: null,
}

const analise: Analise = {
  id: 'analise-1',
  refil_id: 'refil-1',
  armadilha_id: 'arm-1',
  analisado_em: '2026-10-14T12:00:00Z',
  percentual_coberto: 64.3,
  status: 'atencao',
  modelo_versao: 'v1.2.0+a3f9c2e1',
  imagem_url: '/api/analises/analise-1/imagem',
}

const renderPage = () =>
  render(
    <MemoryRouter>
      <NovaAnalisePage />
    </MemoryRouter>,
  )

async function selectValidImage(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.upload(
    screen.getByLabelText('Escolher foto'),
    new File(['imagem'], 'placa.jpg', { type: 'image/jpeg' }),
  )
}

async function selectArmadilha(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.selectOptions(await screen.findByRole('combobox'), 'arm-1')
}

beforeEach(() => {
  vi.mocked(listArmadilhas).mockReset().mockResolvedValue([armadilhaComRefil])
  vi.mocked(createAnalise).mockReset()
})

describe('NovaAnalisePage', () => {
  it('mantém o seletor e a orientação da foto curtos', async () => {
    renderPage()

    expect(await screen.findByRole('combobox')).toBeVisible()
    expect(screen.getByLabelText('Escolher foto')).toBeVisible()
    expect(screen.getByText('JPG ou PNG · até 4 MB')).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Preparando envio' })).not.toBeInTheDocument()
  })

  it('bloqueia o envio de armadilha sem refil e oferece o link para registrá-lo', async () => {
    const usuario = userEvent.setup()
    vi.mocked(listArmadilhas).mockResolvedValue([armadilhaSemRefil])
    renderPage()

    await usuario.selectOptions(await screen.findByRole('combobox'), 'arm-sem-refil')
    await selectValidImage(usuario)

    expect(
      screen.getByText(/Esta armadilha está sem refil ativo/),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Abrir armadilha' })).toHaveAttribute(
      'href',
      '/armadilhas/arm-sem-refil',
    )
    expect(screen.getByRole('button', { name: 'Analisar' })).toBeDisabled()
    expect(createAnalise).not.toHaveBeenCalled()
  })

  it('mostra erro antes do envio quando tipo e extensão do arquivo não correspondem', async () => {
    const usuario = userEvent.setup({ applyAccept: false })
    renderPage()
    await selectArmadilha(usuario)
    await usuario.upload(
      screen.getByLabelText('Escolher foto'),
      new File(['imagem'], 'placa.png', { type: 'image/jpeg' }),
    )

    expect(
      await screen.findByText('Selecione um arquivo JPEG (.jpg ou .jpeg) ou PNG (.png).'),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Analisar' })).toBeDisabled()
    expect(createAnalise).not.toHaveBeenCalled()
  })

  it('exibe o resultado e permite começar outra análise limpando a seleção', async () => {
    const usuario = userEvent.setup()
    vi.mocked(createAnalise).mockResolvedValue(analise)
    renderPage()
    await selectArmadilha(usuario)
    await selectValidImage(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Analisar' }))

    expect(
      await screen.findByRole('heading', { name: 'Resultado da análise' }, { timeout: 3000 }),
    ).toBeVisible()
    expect(screen.getByText('100,00%')).toBeVisible()
    expect(screen.getByText('64,30%')).toBeVisible()
    expect(screen.getByText('v1.2.0+a3f9c2e1')).toBeVisible()
    const chamada = vi.mocked(createAnalise).mock.calls[0]
    expect(chamada?.[0]).toBe('arm-1')
    expect(chamada?.[1]).toBeInstanceOf(File)
    expect(chamada?.[2]).toBeInstanceOf(AbortSignal)

    await usuario.click(screen.getByRole('button', { name: 'Nova análise' }))
    expect(screen.queryByRole('heading', { name: 'Resultado da análise' })).not.toBeInTheDocument()
    expect(screen.getByRole('combobox')).toHaveValue('')
    expect(screen.getByLabelText('Escolher foto')).toHaveValue('')
  })

  it('permite cancelar o upload sem mostrar erro', async () => {
    const usuario = userEvent.setup()
    vi.mocked(createAnalise).mockImplementation(
      (_armadilhaId, _arquivo, signal) =>
        new Promise<Analise>((_resolve, reject) => {
          signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Cancelada', 'AbortError')),
            { once: true },
          )
        }),
    )
    renderPage()
    await selectArmadilha(usuario)
    await selectValidImage(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Analisar' }))

    expect(await screen.findByRole('progressbar')).toBeVisible()
    expect(screen.getByLabelText('Escolher foto').parentElement).toHaveClass(
      'analysis-form__file-field--oculta',
    )
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Analisar' })).toBeEnabled(),
    )
    expect(screen.queryByRole('progressbar', { name: /Progresso estimado da análise/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Resultado da análise' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Escolher foto').parentElement).not.toHaveClass(
      'analysis-form__file-field--oculta',
    )
  })

  it('mostra mensagem própria para falha de inferência e não mantém resultado parcial', async () => {
    const usuario = userEvent.setup()
    vi.mocked(createAnalise).mockRejectedValue(
      new ApiError('FALHA_INFERENCIA', 'mensagem técnica original', 500),
    )
    renderPage()
    await selectArmadilha(usuario)
    await selectValidImage(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Analisar' }))

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('A análise não pôde ser concluída. Tente novamente mais tarde.')
    expect(screen.queryByRole('heading', { name: 'Resultado da análise' })).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('mostra o anel durante a análise, leva a 100% e só então exibe o resultado', async () => {
    const usuario = userEvent.setup()
    let concluir!: (valor: Analise) => void
    vi.mocked(createAnalise).mockImplementation(
      () =>
        new Promise<Analise>((resolve) => {
          concluir = resolve
        }),
    )
    renderPage()
    await selectArmadilha(usuario)
    await selectValidImage(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Analisar' }))

    const barra = await screen.findByRole('progressbar')
    const durante = Number(barra.getAttribute('aria-valuenow'))
    expect(durante).toBeGreaterThanOrEqual(0)
    expect(durante).toBeLessThanOrEqual(95)
    expect(screen.queryByRole('heading', { name: 'Resultado da análise' })).not.toBeInTheDocument()

    concluir(analise)

    await waitFor(() =>
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100'),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Montando o resultado')
    expect(screen.queryByRole('heading', { name: 'Resultado da análise' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: 'Resultado da análise' }, { timeout: 3000 }),
    ).toBeVisible()
    expect(screen.getByRole('progressbar', { name: 'Cobertura da placa' })).toBeVisible()
    expect(screen.queryByRole('progressbar', { name: /Progresso estimado da análise/ })).not.toBeInTheDocument()
  })
})
