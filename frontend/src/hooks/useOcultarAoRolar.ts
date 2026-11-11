import { useEffect, useState } from 'react'

interface PosicaoRolagem {
  topo: number
  alturaVisivel: number
  alturaConteudo: number
}

interface EstadoNavegacao {
  rota: string
  menuAberto: boolean
  oculta: boolean
}

function encontrarRolagemLocal(): HTMLElement | null {
  let elemento = document.querySelector<HTMLElement>('.app-main')

  while (elemento && elemento !== document.body) {
    const overflowY = window.getComputedStyle(elemento).overflowY
    if (overflowY === 'auto' || overflowY === 'scroll') return elemento
    elemento = elemento.parentElement
  }

  return null
}

function lerPosicao(elemento: HTMLElement | null): PosicaoRolagem {
  if (elemento) {
    return {
      topo: elemento.scrollTop,
      alturaVisivel: elemento.clientHeight,
      alturaConteudo: elemento.scrollHeight,
    }
  }

  const documento = document.scrollingElement ?? document.documentElement
  return {
    topo: window.scrollY || documento.scrollTop,
    alturaVisivel: window.innerHeight || documento.clientHeight,
    alturaConteudo: documento.scrollHeight,
  }
}

/** Oculta a navegação móvel ao descer e a revela ao subir, no topo ou no fim.
 * @param rota Caminho atual, usado para restaurar a barra ao navegar.
 * @param menuAberto Indica se o menu do avatar está aberto.
 * @returns `oculta`, indicando que a barra deve deslizar para fora da tela.
 */
export function useOcultarAoRolar(rota: string, menuAberto = false): { oculta: boolean } {
  const [estado, setEstado] = useState<EstadoNavegacao>(() => ({ rota, menuAberto, oculta: false }))

  if (estado.rota !== rota || estado.menuAberto !== menuAberto) {
    setEstado({ rota, menuAberto, oculta: false })
  }

  const oculta = estado.rota === rota && estado.menuAberto === menuAberto &&
    estado.oculta && !menuAberto

  useEffect(() => {
    const rolagemLocal = encontrarRolagemLocal()
    let ultimaPosicao = lerPosicao(rolagemLocal).topo
    let descidaAcumulada = 0
    let quadroPendente: number | null = null
    let barra: HTMLElement | null = null

    function deveManterVisivel() {
      barra ??= document.querySelector<HTMLElement>('.mobile-bottom-nav')
      return menuAberto || Boolean(barra?.contains(document.activeElement))
    }

    function definirVisibilidade(proxima: boolean) {
      setEstado((atual) => atual.rota === rota && atual.menuAberto === menuAberto &&
        atual.oculta !== proxima
        ? { ...atual, oculta: proxima }
        : atual)
    }

    function processarRolagem() {
      quadroPendente = null
      const posicao = lerPosicao(rolagemLocal)
      const variacao = posicao.topo - ultimaPosicao
      ultimaPosicao = posicao.topo

      if (deveManterVisivel()) {
        descidaAcumulada = 0
        definirVisibilidade(false)
        return
      }

      if (variacao > 0) {
        descidaAcumulada += variacao
      } else if (variacao <= -4) {
        descidaAcumulada = 0
        definirVisibilidade(false)
      } else if (variacao < 0) {
        descidaAcumulada = 0
      }

      const noTopo = posicao.topo <= 0
      const noFim = posicao.alturaConteudo > posicao.alturaVisivel &&
        posicao.topo + posicao.alturaVisivel >= posicao.alturaConteudo - 1

      if (noTopo || noFim) {
        descidaAcumulada = 0
        definirVisibilidade(false)
      } else if (posicao.topo > 48 && descidaAcumulada > 8) {
        definirVisibilidade(true)
      }
    }

    function agendarRolagem() {
      if (quadroPendente === null) {
        quadroPendente = window.requestAnimationFrame(processarRolagem)
      }
    }

    function tratarFoco(evento: FocusEvent) {
      const alvo = evento.target
      if (alvo instanceof Element && alvo.closest('.mobile-bottom-nav')) definirVisibilidade(false)
    }

    const alvoRolagem: Window | HTMLElement = rolagemLocal ?? window
    alvoRolagem.addEventListener('scroll', agendarRolagem, { passive: true })
    document.addEventListener('focusin', tratarFoco)
    document.addEventListener('focusout', agendarRolagem)

    return () => {
      alvoRolagem.removeEventListener('scroll', agendarRolagem)
      document.removeEventListener('focusin', tratarFoco)
      document.removeEventListener('focusout', agendarRolagem)
      if (quadroPendente !== null) window.cancelAnimationFrame(quadroPendente)
    }
  }, [menuAberto, rota])

  return { oculta }
}
