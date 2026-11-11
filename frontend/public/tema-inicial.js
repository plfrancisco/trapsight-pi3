// Define o tema antes da primeira pintura, para a tela de abertura já sair na cor certa.
try {
  document.documentElement.dataset.theme =
    window.localStorage.getItem('trapsight:tema') === 'claro' ? 'claro' : 'escuro'
} catch {
  document.documentElement.dataset.theme = 'escuro'
}
