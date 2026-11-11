interface CabecalhoNovaAnaliseProps {
  /** Informa que a página já apresenta o resultado do processamento. */
  resultado?: boolean
}

/** Apresenta o título da etapa atual da análise.
 * @param props Define se o cabeçalho identifica a tela de resultado.
 * @returns O cabeçalho da etapa atual do fluxo de análise.
 */
export default function CabecalhoNovaAnalise({ resultado = false }: CabecalhoNovaAnaliseProps) {
  return (
    <header className="analysis-page-header page-header">
      <h1 className="page-title">
        {resultado ? 'Resultado da análise' : 'Nova análise'}
      </h1>
    </header>
  )
}
