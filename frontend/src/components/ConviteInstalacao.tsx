import { useState } from 'react'
import { detectarCelular, useInstalacao } from '../hooks/useInstalacao'

const CHAVE_DISPENSA = 'trapsight:convite-instalacao-dispensado'

function lerDispensa(): boolean {
  if (typeof window === 'undefined') return false

  try {
    return window.localStorage.getItem(CHAVE_DISPENSA) === 'true'
  } catch {
    return false
  }
}

function IconeInstalar() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path d="M12 3v11m0 0 4-4m-4 4-4-4M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  )
}

/** Convida usuários de celular a instalar o aplicativo sem interromper o login.
 *
 * Aparece como um chip em pílula no rodapé do login. No iPhone, onde não há botão de instalação,
 * o chip só indica a ação e as instruções do Safari ficam logo abaixo.
 * @returns O chip de instalação ou `null` quando a plataforma não oferece o fluxo.
 */
export default function ConviteInstalacao() {
  const { podeInstalar, instalado, ehIos, instalar } = useInstalacao()
  const ehCelular = detectarCelular()
  const [dispensada, setDispensada] = useState(lerDispensa)

  if (!ehCelular || instalado || dispensada || (!ehIos && !podeInstalar)) {
    return null
  }

  function dispensar() {
    setDispensada(true)

    try {
      window.localStorage.setItem(CHAVE_DISPENSA, 'true')
    } catch {
      // O chip continua dispensado nesta sessão mesmo quando o navegador bloqueia armazenamento.
    }
  }

  return (
    <aside aria-label="Instalar o TrapSight" className="convite-chip">
      <div className="convite-chip__linha">
        {podeInstalar ? (
          <button className="convite-chip__acao" onClick={() => void instalar()} type="button">
            <IconeInstalar />
            Instalar app
          </button>
        ) : (
          <span className="convite-chip__acao convite-chip__acao--info">
            <IconeInstalar />
            Instalar app
          </span>
        )}
        <button
          aria-label="Dispensar convite de instalação"
          className="convite-chip__fechar"
          onClick={dispensar}
          type="button"
        >
          <svg aria-hidden="true" fill="none" height="14" viewBox="0 0 20 20" width="14">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          </svg>
        </button>
      </div>
      {ehIos ? (
        <p className="convite-chip__ajuda">
          No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.
        </p>
      ) : null}
    </aside>
  )
}
