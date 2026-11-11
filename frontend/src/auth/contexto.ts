import { createContext } from 'react'
import type { EstadoPreparo } from '../lib/preparoPainel'
import type { Usuario } from '../services/tipos'

/** Situação da autenticação do aplicativo. */
export type EstadoAuth = 'carregando' | 'autenticado' | 'anonimo' | 'erro'

/** Como a sessão terminou: expirou no servidor, o usuário saiu ou ficou 20 min inativo. */
export type MotivoSaida = 'expirou' | 'saiu' | 'inativo' | null

/** Valor compartilhado pelo provedor de autenticação. */
export interface AuthContextoValor {
  /** Falso quando a exigência de login está desligada (chave temporária). */
  ativa: boolean
  estado: EstadoAuth
  usuario: Usuario | null
  motivoSaida: MotivoSaida
  /** Preenchido entre a senha aceita e a abertura do painel; `null` fora desse intervalo. */
  preparo: EstadoPreparo | null
  login: (email: string, senha: string) => Promise<void>
  logout: () => Promise<void>
  changeSenha: (senhaAtual: string, senhaNova: string) => Promise<void>
  recarregarSessao: () => void
}

export const AuthContexto = createContext<AuthContextoValor | null>(null)
