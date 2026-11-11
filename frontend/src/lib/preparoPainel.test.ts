import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../services/armadilhas', () => ({ listArmadilhas: vi.fn() }))
vi.mock('../components/EvolucaoGrafico', () => ({ default: () => null }))

import { listArmadilhas } from '../services/armadilhas'
import { CHAVE_ARMADILHAS, lerCache } from './cacheLocal'
import {
  TETO_PREPARO_MS,
  aquecerGraficosOcioso,
  estadoInicialDoPreparo,
  percentualDoPreparo,
  prepararPainel,
  type EstadoPreparo,
} from './preparoPainel'

beforeEach(() => {
  vi.mocked(listArmadilhas).mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('percentualDoPreparo', () => {
  it('parte de um terço, com a sessão já confirmada, e chega a 100%', () => {
    expect(estadoInicialDoPreparo().percentual).toBe(33)
    expect(
      percentualDoPreparo({ sessao: 'feita', armadilhas: 'feita', graficos: 'feita' }),
    ).toBe(100)
  })
})

describe('prepararPainel', () => {
  it('guarda a lista no cache local e conclui as etapas', async () => {
    const lista = [{ id: 'a1' }]
    vi.mocked(listArmadilhas).mockResolvedValue(lista as never)
    const estados: EstadoPreparo[] = []

    await prepararPainel((estado) => estados.push(estado))

    expect(lerCache(CHAVE_ARMADILHAS, Array.isArray)).toEqual(lista)
    expect(estados[0].percentual).toBe(33)
    expect(estados[0].etapas).toMatchObject({ armadilhas: 'em_curso', graficos: 'em_curso' })
    expect(estados.at(-1)?.percentual).toBe(100)
    expect(estados.at(-1)?.etapas).toEqual({
      sessao: 'feita',
      armadilhas: 'feita',
      graficos: 'feita',
    })
  })

  it('ignora a falha da API: não lança e não grava nada', async () => {
    vi.mocked(listArmadilhas).mockRejectedValue(new Error('sem rede'))

    await expect(prepararPainel(() => undefined)).resolves.toBeUndefined()

    expect(lerCache(CHAVE_ARMADILHAS)).toBeNull()
  })

  it('não segura o usuário além do teto quando a API não responde', async () => {
    vi.useFakeTimers()
    vi.mocked(listArmadilhas).mockReturnValue(new Promise(() => undefined))
    const aoAvancar = vi.fn()
    let terminou = false

    const preparo = prepararPainel(aoAvancar).then(() => {
      terminou = true
    })
    await vi.advanceTimersByTimeAsync(TETO_PREPARO_MS - 100)
    expect(terminou).toBe(false)

    await vi.advanceTimersByTimeAsync(200)
    await preparo
    expect(terminou).toBe(true)

    // Depois de terminar, respostas atrasadas não atualizam mais a tela.
    const chamadas = aoAvancar.mock.calls.length
    await vi.advanceTimersByTimeAsync(10_000)
    expect(aoAvancar.mock.calls.length).toBe(chamadas)
  })
})

describe('aquecerGraficosOcioso', () => {
  it('agenda a pré-carga e permite cancelá-la', () => {
    vi.useFakeTimers()
    const cancelar = aquecerGraficosOcioso()

    expect(cancelar).toBeTypeOf('function')
    expect(() => cancelar()).not.toThrow()
  })
})
