import type {
  ChangeEventHandler,
  FormEventHandler,
} from 'react'
import { Link } from 'react-router'
import type { ArmadilhaLista } from '../services/tipos'
import BarraProgressoAnalise from './BarraProgressoAnalise'
import Botao from './Botao'
import MensagemErro from './MensagemErro'

interface EnvioAnaliseProps {
  armadilhas: ArmadilhaLista[]
  armadilhaId: string
  armadilhaSelecionada: ArmadilhaLista | null
  arquivo: File | null
  erroArquivo: string | null
  erroAnalise: string | null
  enviando: boolean
  /** A resposta chegou e a barra está indo a 100% antes de mostrar o resultado. */
  concluindo?: boolean
  onChangeArmadilha: ChangeEventHandler<HTMLSelectElement>
  onChangeArquivo: ChangeEventHandler<HTMLInputElement>
  onCancel: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
}

/** Seleciona a armadilha, valida o arquivo e controla o envio da análise.
 * @param props Dados atuais do fluxo e ações oferecidas pelo formulário.
 * @returns O formulário completo para iniciar uma análise.
 */
export default function EnvioAnalise({
  armadilhas,
  armadilhaId,
  armadilhaSelecionada,
  arquivo,
  erroArquivo,
  erroAnalise,
  enviando,
  concluindo = false,
  onChangeArmadilha,
  onChangeArquivo,
  onCancel,
  onSubmit,
}: EnvioAnaliseProps) {
  const semRefilAtivo = armadilhaSelecionada?.refil_ativo === null

  return (
    <form
      className="analysis-form form-panel space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      onSubmit={onSubmit}
    >
      {erroAnalise ? <MensagemErro erro={erroAnalise} /> : null}

      <div className="analysis-form__field space-y-2">
        <label className="block text-sm font-semibold text-slate-900" htmlFor="armadilha-id">
          Armadilha
        </label>
        <select
          className="analysis-form__select min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 shadow-sm focus-visible:border-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-100"
          disabled={enviando}
          id="armadilha-id"
          onChange={onChangeArmadilha}
          value={armadilhaId}
        >
          <option value="">Selecione uma armadilha</option>
          {armadilhas.map((armadilha) => (
            <option key={armadilha.id} value={armadilha.id}>
              {armadilha.identificador} — {armadilha.localizacao ?? 'Localização não informada'}
              {armadilha.refil_ativo ? '' : ' — sem refil ativo'}
            </option>
          ))}
        </select>
      </div>

      {semRefilAtivo && armadilhaSelecionada ? (
        <p className="analysis-form__notice rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
          Esta armadilha está sem refil ativo. Registre um refil para liberar
          novas análises.{' '}
          <Link
            className="font-semibold underline decoration-amber-800 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900"
            to={`/armadilhas/${armadilhaSelecionada.id}`}
          >
            Abrir armadilha
          </Link>
        </p>
      ) : null}

      <div className={`analysis-form__field analysis-form__file-field space-y-2${enviando ? ' analysis-form__file-field--oculta' : ''}`}>
        <label className="analysis-form__file-label block text-sm font-semibold text-slate-900" htmlFor="arquivo-imagem">
          <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
            <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 12.5v3A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5v-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
          </svg>
          <span>Escolher foto</span>
        </label>
        <input
          accept="image/jpeg,.jpg,.jpeg,image/png,.png"
          aria-describedby={erroArquivo ? 'erro-arquivo-imagem' : 'ajuda-arquivo-imagem'}
          aria-invalid={erroArquivo ? true : undefined}
          className="analysis-form__file min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 file:mr-4 file:min-h-9 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:font-semibold file:text-emerald-950 hover:file:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-100"
          disabled={enviando}
          id="arquivo-imagem"
          name="imagem"
          onChange={onChangeArquivo}
          type="file"
        />
        {erroArquivo ? (
          <p
            className="text-sm font-medium text-red-800"
            id="erro-arquivo-imagem"
            role="alert"
          >
            {erroArquivo}
          </p>
        ) : (
          <p className="text-sm leading-5 text-slate-700" id="ajuda-arquivo-imagem">
            JPG ou PNG · até 4 MB
          </p>
        )}
        {arquivo && !erroArquivo ? (
          <p className="text-sm text-slate-700">{arquivo.name}</p>
        ) : null}
      </div>

      {enviando ? (
        <div className="analysis-upload-state space-y-3 rounded-xl bg-emerald-50 p-4">
          <BarraProgressoAnalise concluido={concluindo} />
          <div className="analysis-upload-state__footer flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {concluindo ? null : (
              <Botao onClick={onCancel} variante="secundario">
                Cancelar
              </Botao>
            )}
          </div>
        </div>
      ) : null}

      <div className={`analysis-form__submit border-t border-slate-200 pt-5${enviando ? ' analysis-form__submit--oculto' : ''}`}>
        <Botao
          disabled={
            enviando ||
            !armadilhaSelecionada ||
            semRefilAtivo ||
            !arquivo ||
            Boolean(erroArquivo)
          }
          tamanho="amplo"
          type="submit"
          variante="primario"
        >
          Analisar
        </Botao>
      </div>
    </form>
  )
}
