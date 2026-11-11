interface CabecalhoNovaAnaliseProps {
  /** Informa que a página já apresenta o resultado do processamento. */
  resultado?: boolean
}

/** Apresenta o título e a orientação inicial da tela de análise.
 * @param props Define se o cabeçalho identifica a tela de resultado.
 * @returns O cabeçalho da etapa atual do fluxo de análise.
 */
export default function CabecalhoNovaAnalise({ resultado = false }: CabecalhoNovaAnaliseProps) {
  return (
    <header className="analysis-page-header page-header">
      <p className="page-kicker">
        Processamento de imagem
      </p>
      <h1 className="page-title">
        {resultado ? 'Resultado da análise' : 'Nova análise'}
      </h1>
      {resultado ? null : (
        <p className="analysis-page-header__description page-description">
          Envie uma foto da superfície adesiva para medir a cobertura e consultar
          o resultado do modelo.
        </p>
      )}
    </header>
  )
}
