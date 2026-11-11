import { renderHook, screen, act } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useOcultarAoRolar } from './useOcultarAoRolar'

interface PropriedadesHook {
  rota: string
  menuAberto: boolean
}

function Moldura({ children }: PropsWithChildren) {
  return (
    <>
      <nav className="mobile-bottom-nav">
        <button type="button">Perfil</button>
      </nav>
      <main className="app-main">{children}</main>
    </>
  )
}

const descritores = {
  scrollY: Object.getOwnPropertyDescriptor(window, 'scrollY'),
  innerHeight: Object.getOwnPropertyDescriptor(window, 'innerHeight'),
  alturaDocumento: Object.getOwnPropertyDescriptor(document.documentElement, 'scrollHeight'),
}

let posicao = 0
let proximoQuadro = 0
let quadros = new Map<number, FrameRequestCallback>()

function renderizarHook() {
  return renderHook(
    ({ rota, menuAberto }: PropriedadesHook) => useOcultarAoRolar(rota, menuAberto),
    { initialProps: { rota: '/', menuAberto: false }, wrapper: Moldura },
  )
}

function rolar(top: number) {
  posicao = top
  act(() => {
    window.dispatchEvent(new Event('scroll'))
    const pendentes = Array.from(quadros.values())
    quadros.clear()
    pendentes.forEach((callback) => callback(0))
  })
}

beforeEach(() => {
  posicao = 0
  proximoQuadro = 0
  quadros = new Map()
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => posicao })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 })
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 1400 })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = ++proximoQuadro
    quadros.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => quadros.delete(id))
})

afterEach(() => {
  vi.unstubAllGlobals()
  if (descritores.scrollY) Object.defineProperty(window, 'scrollY', descritores.scrollY)
  else Reflect.deleteProperty(window, 'scrollY')
  if (descritores.innerHeight) Object.defineProperty(window, 'innerHeight', descritores.innerHeight)
  else Reflect.deleteProperty(window, 'innerHeight')
  if (descritores.alturaDocumento) {
    Object.defineProperty(document.documentElement, 'scrollHeight', descritores.alturaDocumento)
  } else {
    Reflect.deleteProperty(document.documentElement, 'scrollHeight')
  }
})

describe('useOcultarAoRolar', () => {
  it('esconde ao descer, mostra ao subir, no topo e no fim', () => {
    const { result } = renderizarHook()

    rolar(60)
    expect(result.current.oculta).toBe(true)

    rolar(56)
    expect(result.current.oculta).toBe(false)

    rolar(70)
    expect(result.current.oculta).toBe(true)

    rolar(0)
    expect(result.current.oculta).toBe(false)

    rolar(800)
    expect(result.current.oculta).toBe(false)
  })

  it('mantém a barra visível quando o foco está dentro dela', () => {
    const { result } = renderizarHook()
    rolar(60)
    expect(result.current.oculta).toBe(true)

    act(() => screen.getByRole('button', { name: 'Perfil' }).focus())
    expect(result.current.oculta).toBe(false)

    rolar(100)
    expect(result.current.oculta).toBe(false)
  })

  it('mantém a barra visível com o menu da conta aberto e após mudar de rota', () => {
    const { result, rerender } = renderizarHook()
    rolar(60)
    expect(result.current.oculta).toBe(true)

    rerender({ rota: '/', menuAberto: true })
    expect(result.current.oculta).toBe(false)

    rolar(100)
    expect(result.current.oculta).toBe(false)

    rerender({ rota: '/analises/nova', menuAberto: false })
    expect(result.current.oculta).toBe(false)
  })

  it('escuta o contêiner local quando o conteúdo da página tem rolagem própria', () => {
    const { result, rerender } = renderizarHook()
    const conteudo = document.querySelector<HTMLElement>('.app-main')!
    let topoLocal = 0
    conteudo.style.overflowY = 'auto'
    Object.defineProperties(conteudo, {
      clientHeight: { configurable: true, value: 600 },
      scrollHeight: { configurable: true, value: 1400 },
      scrollTop: {
        configurable: true,
        get: () => topoLocal,
        set: (valor: number) => { topoLocal = valor },
      },
    })
    rerender({ rota: '/com-rolagem-local', menuAberto: false })

    act(() => {
      topoLocal = 60
      conteudo.dispatchEvent(new Event('scroll'))
      const pendentes = Array.from(quadros.values())
      quadros.clear()
      pendentes.forEach((callback) => callback(0))
    })

    expect(result.current.oculta).toBe(true)
  })
})
