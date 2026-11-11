import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DashboardPage from './DashboardPage'
import { CHAVE_ARMADILHAS, gravarCache, lerCache } from '../lib/cacheLocal'
import type { ArmadilhaLista } from '../services/tipos'

vi.mock('../services/armadilhas', () => ({ listArmadilhas: vi.fn() }))
vi.mock('../auth/useAuth', () => ({ useAuth: vi.fn() }))

import { listArmadilhas } from '../services/armadilhas'
import { useAuth } from '../auth/useAuth'

const buildArmadilha = (
  dados: Partial<ArmadilhaLista> & Pick<ArmadilhaLista, 'id' | 'identificador'>,
): ArmadilhaLista => ({
  id: dados.id,
  identificador: dados.identificador,
  localizacao: dados.localizacao ?? 'Área de recebimento',
  modelo: null,
  modelo_id: null,
  refil_ativo:
    dados.refil_ativo === undefined
      ? { id: `refil-${dados.id}`, data_instalacao: '2026-10-01', dias_em_uso: 13 }
      : dados.refil_ativo,
  percentual_atual: dados.percentual_atual === undefined ? 42.5 : dados.percentual_atual,
  status: dados.status === undefined ? 'atencao' : dados.status,
  dias_ate_saturar: dados.dias_ate_saturar === undefined ? 5 : dados.dias_ate_saturar,
  limiar_trocar: 20,
  foto_tipo: 'padrao',
  foto_url: null,
  ultima_analise_em:
    dados.ultima_analise_em === undefined
      ? '2026-10-14T08:00:00Z'
      : dados.ultima_analise_em,
  em_alerta_desde: dados.em_alerta_desde ?? null,
})

const renderDashboard = (termoBusca = '') =>
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={{ termoBusca }} />} path="/">
          <Route element={<DashboardPage />} index />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  vi.mocked(listArmadilhas).mockReset()
  vi.mocked(useAuth).mockReturnValue({
    ativa: true,
    estado: 'autenticado',
    usuario: {
      id: 'u-1',
      email: 'ana@example.test',
      nome: 'Ana Clara',
      papel: 'gerente',
      troca_senha_pendente: false,
    },
    motivoSaida: null,
    preparo: null,
    login: vi.fn(),
    logout: vi.fn(),
    changeSenha: vi.fn(),
    recarregarSessao: vi.fn(),
  })
})

describe('DashboardPage', () => {
  it('cumprimenta pelo primeiro nome e usa Início sem nome', () => {
    vi.mocked(listArmadilhas).mockResolvedValue([])
    const { unmount } = renderDashboard()
    expect(screen.getByRole('heading', { name: 'Olá, Ana', level: 1 })).toBeVisible()

    unmount()
    vi.mocked(useAuth).mockReturnValue({
      ativa: true,
      estado: 'autenticado',
      usuario: null,
      motivoSaida: null,
      preparo: null,
      login: vi.fn(),
      logout: vi.fn(),
      changeSenha: vi.fn(),
      recarregarSessao: vi.fn(),
    })
    renderDashboard()
    expect(screen.getByRole('heading', { name: 'Início', level: 1 })).toBeVisible()
  })

  it('preserva a ordem recebida da API', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-TROCAR', status: 'trocar' }),
      buildArmadilha({
        id: 'arm-2',
        identificador: 'ARM-SEM-ANALISE',
        percentual_atual: null,
        status: null,
        dias_ate_saturar: null,
        limiar_trocar: 20,
        foto_tipo: 'padrao',
        foto_url: null,
        ultima_analise_em: null,
      }),
      buildArmadilha({ id: 'arm-3', identificador: 'ARM-ATENCAO', status: 'atencao' }),
    ])
    renderDashboard()

    await screen.findByRole('heading', { name: 'ARM-ATENCAO', level: 3 })
    const identificadores = screen
      .getAllByRole('article')
      .map((artigo) => within(artigo).getByRole('heading', { level: 3 }).textContent)
    expect(identificadores).toEqual([
      'ARM-TROCAR',
      'ARM-SEM-ANALISE',
      'ARM-ATENCAO',
    ])
  })

  it('abre com a última lista guardada, atualiza por baixo e grava a nova', async () => {
    gravarCache(CHAVE_ARMADILHAS, [buildArmadilha({ id: 'arm-velha', identificador: 'ARM-GUARDADA' })])
    let responder: (lista: ArmadilhaLista[]) => void = () => undefined
    vi.mocked(listArmadilhas).mockReturnValue(new Promise((resolver) => { responder = resolver }))

    renderDashboard()

    expect(screen.getByRole('heading', { name: 'ARM-GUARDADA', level: 3 })).toBeVisible()
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Atualizando…')
    expect(screen.queryByLabelText('Carregando armadilhas')).not.toBeInTheDocument()

    responder([buildArmadilha({ id: 'arm-nova', identificador: 'ARM-ATUAL' })])

    expect(await screen.findByRole('heading', { name: 'ARM-ATUAL', level: 3 })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'ARM-GUARDADA' })).not.toBeInTheDocument()
    expect(lerCache(CHAVE_ARMADILHAS, Array.isArray)).toHaveLength(1)
  })

  it('mantém a lista guardada e avisa quando não consegue atualizar', async () => {
    gravarCache(CHAVE_ARMADILHAS, [buildArmadilha({ id: 'arm-velha', identificador: 'ARM-GUARDADA' })])
    vi.mocked(listArmadilhas).mockRejectedValue(new Error('sem rede'))

    renderDashboard()

    expect(await screen.findByText(/Não foi possível atualizar/)).toBeVisible()
    expect(screen.getByRole('heading', { name: 'ARM-GUARDADA', level: 3 })).toBeVisible()
  })

  it('mantém a fila de ação visível durante o carregamento', () => {
    vi.mocked(listArmadilhas).mockImplementation(() => new Promise(() => undefined))
    renderDashboard()

    expect(screen.getByRole('heading', { name: 'Fila de ação' })).toBeVisible()
    expect(screen.getByText('Atualizando prioridades…')).toBeVisible()
  })

  it('mostra uma ação de cadastro quando a lista está vazia', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([])
    renderDashboard()

    expect(await screen.findByText('Nenhuma armadilha cadastrada')).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Cadastrar primeira armadilha' }),
    ).toHaveAttribute('href', '/armadilhas/nova')
    expect(screen.getByRole('status')).toHaveTextContent('Tudo em ordem')
  })

  it('exibe armadilha sem leitura sem percentual ou estimativa', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({
        id: 'arm-1',
        identificador: 'ARM-SEM-REFIL',
        refil_ativo: null,
        percentual_atual: null,
        status: null,
        dias_ate_saturar: null,
        limiar_trocar: 20,
        foto_tipo: 'padrao',
        foto_url: null,
        ultima_analise_em: null,
      }),
    ])
    renderDashboard()

    const artigo = await screen.findByRole('article')
    expect(within(artigo).getByText('Sem leitura')).toBeVisible()
    expect(within(artigo).getByRole('img', { name: 'Sem leitura de saturação para ARM-SEM-REFIL' })).toBeVisible()
    expect(within(artigo).queryByText('Sem estimativa')).not.toBeInTheDocument()
  })

  it('indica armadilha sem leitura quando não há análise para o refil ativo', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({
        id: 'arm-1',
        identificador: 'ARM-SEM-ANALISE',
        percentual_atual: null,
        status: null,
        dias_ate_saturar: null,
        limiar_trocar: 20,
        foto_tipo: 'padrao',
        foto_url: null,
        ultima_analise_em: null,
      }),
    ])
    renderDashboard()

    const artigo = await screen.findByRole('article')
    expect(within(artigo).getByText('Sem leitura')).toBeVisible()
    expect(within(artigo).queryByText('Estimativa: Sem estimativa')).not.toBeInTheDocument()
    expect(within(artigo).queryByText('Saturação do refil')).not.toBeInTheDocument()
  })

  it('formata estimativa ausente para uma armadilha com uma medição', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-UMA-MEDICAO', dias_ate_saturar: null }),
    ])
    renderDashboard()

    const artigo = await screen.findByRole('article')
    expect(within(artigo).getByText('—')).toBeVisible()
    expect(within(artigo).getByRole('img', { name: 'Saturação do refil 100,00%' })).toBeVisible()
  })

  it('permite repetir o carregamento depois de uma falha', async () => {
    vi.mocked(listArmadilhas)
      .mockRejectedValueOnce(new Error('falha interna'))
      .mockResolvedValueOnce([
        buildArmadilha({ id: 'arm-1', identificador: 'ARM-RECUPERADA' }),
      ])
    renderDashboard()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as armadilhas.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'ARM-RECUPERADA' })).toBeVisible(),
    )
    expect(listArmadilhas).toHaveBeenCalledTimes(2)
  })

  it('calcula a média de saturação somente com as armadilhas que têm leitura', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-001', percentual_atual: 5 }),
      buildArmadilha({ id: 'arm-2', identificador: 'ARM-002', percentual_atual: 10 }),
      buildArmadilha({
        id: 'arm-3',
        identificador: 'ARM-003',
        percentual_atual: null,
        status: null,
        dias_ate_saturar: null,
        ultima_analise_em: null,
      }),
    ])

    renderDashboard()

    expect(await screen.findByRole('img', { name: 'Saturação média 30%' })).toBeVisible()
    expect(screen.getByText('2 leituras')).toBeVisible()
    expect(screen.getByRole('region', { name: 'Resumo das armadilhas' })).toHaveTextContent('3')
  })

  it('filtra armadilhas por identificador sem alterar a resposta da API', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-001' }),
      buildArmadilha({ id: 'arm-2', identificador: 'ARM-002' }),
    ])

    renderDashboard('002')

    expect(await screen.findByRole('heading', { name: 'ARM-002', level: 3 })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'ARM-001', level: 3 })).not.toBeInTheDocument()
    const resumo = screen.getByRole('region', { name: 'Resumo das armadilhas' })
    expect(within(resumo).getByText('Armadilhas').parentElement).toHaveTextContent('1')
  })

  it('filtra a lista por status e conserva a seleção acessível', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-OK', status: 'ok' }),
      buildArmadilha({ id: 'arm-2', identificador: 'ARM-ATENCAO', status: 'atencao' }),
      buildArmadilha({ id: 'arm-3', identificador: 'ARM-TROCAR', status: 'trocar' }),
    ])
    renderDashboard()

    await screen.findByRole('heading', { name: 'ARM-OK', level: 3 })
    fireEvent.click(screen.getByRole('button', { name: 'Trocar' }))

    expect(screen.getByRole('button', { name: 'Trocar' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: 'ARM-TROCAR', level: 3 })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'ARM-OK', level: 3 })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'ARM-ATENCAO', level: 3 })).not.toBeInTheDocument()
  })

  it('combina o filtro de status com a busca por texto', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-2', identificador: 'ARM-002', status: 'atencao' }),
      buildArmadilha({ id: 'arm-3', identificador: 'ARM-003', status: 'trocar' }),
    ])
    renderDashboard('00')

    await screen.findByRole('heading', { name: 'ARM-002', level: 3 })
    fireEvent.click(screen.getByRole('button', { name: 'Atenção' }))

    expect(screen.getByRole('heading', { name: 'ARM-002', level: 3 })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'ARM-003', level: 3 })).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Filtrar armadilhas por status' })).toBeVisible()
  })

  it('informa quando o filtro de status não tem resultados', async () => {
    vi.mocked(listArmadilhas).mockResolvedValue([
      buildArmadilha({ id: 'arm-1', identificador: 'ARM-ATENCAO', status: 'atencao' }),
    ])
    renderDashboard()

    await screen.findByRole('heading', { name: 'ARM-ATENCAO', level: 3 })
    fireEvent.click(screen.getByRole('button', { name: 'Trocar' }))

    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma armadilha nesse filtro.')
    expect(screen.queryByRole('heading', { name: 'ARM-ATENCAO', level: 3 })).not.toBeInTheDocument()
  })
})
