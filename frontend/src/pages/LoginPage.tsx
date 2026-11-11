import { useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import Botao from '../components/Botao'
import EstadoCarregando from '../components/EstadoCarregando'
import ControleTema from '../components/ControleTema'
import MarcaTrapSight from '../components/MarcaTrapSight'
import { mensagemDeLogin } from '../lib/autenticacao'
import { destinoDoEstado } from '../lib/destino'
import { useTema } from '../hooks/useTema'
import ConviteInstalacao from '../components/ConviteInstalacao'
import PreparandoPainel from '../components/PreparandoPainel'

const ID_ERRO = 'login-erro'

interface CampoLoginProps {
  id: string
  nome: string
  rotulo: string
  tipo: 'email' | 'password' | 'text'
  autoComplete: string
  icone: ReactNode
  invalido: boolean
  referencia?: Ref<HTMLInputElement>
  /** Controle à direita do campo, como o botão de mostrar a senha. */
  acao?: ReactNode
}

/** Campo do login com ícone à esquerda e, opcionalmente, uma ação à direita.
 * A mensagem de erro fica fora do campo; ele só aponta para ela e marca a borda.
 */
function CampoLogin({
  id,
  nome,
  rotulo,
  tipo,
  autoComplete,
  icone,
  invalido,
  referencia,
  acao,
}: CampoLoginProps) {
  return (
    <div className="login-campo">
      <label className="login-campo__rotulo" htmlFor={id}>
        {rotulo}
        <span aria-hidden="true"> *</span>
      </label>
      <div className="login-campo__caixa" data-invalido={invalido ? 'true' : undefined}>
        <span aria-hidden="true" className="login-campo__icone">
          {icone}
        </span>
        <input
          aria-describedby={invalido ? ID_ERRO : undefined}
          aria-invalid={invalido ? true : undefined}
          autoCapitalize={tipo === 'email' ? 'none' : undefined}
          autoComplete={autoComplete}
          className="login-campo__entrada"
          id={id}
          name={nome}
          ref={referencia}
          required
          spellCheck={tipo === 'email' ? false : undefined}
          type={tipo}
        />
        {acao}
      </div>
    </div>
  )
}

function IconeEnvelope() {
  return (
    <svg fill="none" height="20" viewBox="0 0 24 24" width="20">
      <rect height="14" rx="3.5" stroke="currentColor" strokeWidth="1.7" width="18" x="3" y="5" />
      <path d="m4.5 7.5 7.5 5.5 7.5-5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  )
}

function IconeCadeado() {
  return (
    <svg fill="none" height="20" viewBox="0 0 24 24" width="20">
      <rect height="10" rx="3" stroke="currentColor" strokeWidth="1.7" width="14" x="5" y="10.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  )
}

function IconeOlho({ oculto }: { oculto: boolean }) {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 24 24" width="20">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
      {oculto ? <path d="m4 4 16 16" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" /> : null}
    </svg>
  )
}

function IconeAlerta() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5v5.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      <circle cx="12" cy="16.4" fill="currentColor" r="1.1" />
    </svg>
  )
}

/** Autentica o usuário e o leva ao destino que ele tentava acessar.
 * @returns A tela de login, ou o redirecionamento quando já há sessão.
 */
export default function LoginPage() {
  const { ativa, estado, motivoSaida, preparo, login } = useAuth()
  const { tema, alternarTema } = useTema()
  const localizacao = useLocation()
  const referenciaSenha = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [mostrarSenha, setMostrarSenha] = useState(false)

  // Com sessão (ou com a autenticação desligada) não há o que fazer aqui.
  if (!ativa || estado === 'autenticado') {
    return <Navigate replace to={destinoDoEstado(localizacao.state)} />
  }

  // Senha aceita: mostra o preparo do painel até ele ter o que exibir.
  if (preparo) return <PreparandoPainel estado={preparo} />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const formulario = new FormData(evento.currentTarget)
    const email = String(formulario.get('email') ?? '').trim()
    const senha = String(formulario.get('senha') ?? '')

    if (!email || !senha) {
      setErro('Informe o e-mail e a senha.')
      return
    }

    setEnviando(true)
    setErro(null)
    try {
      await login(email, senha)
    } catch (falha: unknown) {
      setErro(mensagemDeLogin(falha))
      // Uma senha recusada não fica na tela.
      if (referenciaSenha.current) referenciaSenha.current.value = ''
      referenciaSenha.current?.focus()
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login-page">
      <section aria-label="Sobre o TrapSight" className="login-art">
        <div className="login-art__brand">
          <MarcaTrapSight />
        </div>
        <div className="login-art__copy">
          <p className="login-art__eyebrow">MONITORAMENTO · CONTROLE · AÇÃO</p>
          <h2 className="login-art__title">
            Acompanhe cada ponto.
            <span> Planeje a próxima troca.</span>
          </h2>
          <p className="login-art__description">
            Monitore suas armadilhas e reúna leituras e trocas de refil para orientar a rotina da sua operação.
          </p>
        </div>
        <div aria-hidden="true" className="login-signal">
          <svg className="login-signal__drawing" fill="none" viewBox="0 0 560 190">
            <path className="login-signal__grid" d="M1 38.5h558M1 94.5h558M1 150.5h558M56.5 1v188M168.5 1v188M280.5 1v188M392.5 1v188M504.5 1v188" />
            <path className="login-signal__line" d="M8 147c54-5 66-59 119-52 46 6 48 45 93 38 45-8 50-81 103-78 48 3 55 48 102 34 40-12 50-47 127-54" />
            <circle className="login-signal__node" cx="127" cy="95" r="6" />
            <circle className="login-signal__node" cx="220" cy="133" r="6" />
            <circle className="login-signal__node" cx="323" cy="55" r="6" />
            <circle className="login-signal__node" cx="425" cy="89" r="6" />
            <circle className="login-signal__node login-signal__node--current" cx="552" cy="35" r="8" />
            <circle className="login-signal__halo" cx="552" cy="35" r="16" />
          </svg>
          <div className="login-signal__steps">
            <span>Capturar</span>
            <span>Acompanhar</span>
            <span>Planejar</span>
          </div>
        </div>
        <p className="login-art__footnote">TrapSight <span aria-hidden="true">·</span> Controle visual da sua operação</p>
      </section>

      <section className="login-form-side">
        <main className="login-form-content" id="conteudo-principal">
          <div className="login-brand">
            <MarcaTrapSight />
          </div>
          <p className="login-form-content__eyebrow">ÁREA DO CLIENTE</p>
          <h1>Bem-vindo de volta</h1>
          <p className="login-form-content__intro">Entre para acompanhar as armadilhas</p>

          {motivoSaida === 'expirou' ? (
            <p className="login-expired-message" role="status">
              Sua sessão expirou. Entre novamente.
            </p>
          ) : null}
          {motivoSaida === 'inativo' ? (
            <p className="login-expired-message" role="status">
              Sua sessão foi encerrada após 20 minutos sem uso. Entre novamente.
            </p>
          ) : null}

          {estado === 'carregando' ? (
            <EstadoCarregando />
          ) : (
            <form className="login-formulario" noValidate onSubmit={enviar}>
              <CampoLogin
                autoComplete="username"
                icone={<IconeEnvelope />}
                id="email"
                invalido={erro !== null}
                nome="email"
                rotulo="E-mail"
                tipo="email"
              />
              <CampoLogin
                acao={(
                  <button
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={mostrarSenha}
                    className="login-campo__olho"
                    // Evita que o clique tire o foco do campo da senha.
                    onMouseDown={(evento) => evento.preventDefault()}
                    onClick={() => setMostrarSenha((atual) => !atual)}
                    type="button"
                  >
                    <IconeOlho oculto={mostrarSenha} />
                  </button>
                )}
                autoComplete="current-password"
                icone={<IconeCadeado />}
                id="senha"
                invalido={erro !== null}
                nome="senha"
                referencia={referenciaSenha}
                rotulo="Senha"
                tipo={mostrarSenha ? 'text' : 'password'}
              />
              {erro ? (
                <p className="login-erro" id={ID_ERRO} role="alert">
                  <IconeAlerta />
                  <span>{erro}</span>
                </p>
              ) : null}
              <Botao className="login-botao w-full" disabled={enviando} type="submit" variante="primario">
                {enviando ? (
                  <>
                    <span aria-hidden="true" className="login-botao__giro" />
                    Entrando…
                  </>
                ) : (
                  'Entrar'
                )}
              </Botao>
              <p className="login-ajuda">Esqueceu a senha? Fale com o administrador para redefini-la.</p>
            </form>
          )}
        </main>

        <footer className="login-rodape">
          <ControleTema onAlternar={alternarTema} rotuloCurto tema={tema} />
          <ConviteInstalacao />
        </footer>
      </section>
    </div>
  )
}
