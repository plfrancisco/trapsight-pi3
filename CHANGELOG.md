# Changelog

Todas as mudanças relevantes do TrapSight ficam registradas aqui. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/). Enquanto a versão principal for `0`, a API e o comportamento podem mudar entre versões menores.

Cada versão tem uma tag Git (`vX.Y.Z`). Para ver o código de uma versão: `git checkout v0.2.0`.

## [Não lançado]

Nada por enquanto.

## [0.2.0] - 2026-11-23

Aplicativo instalável no celular (PWA), nova identidade visual com a logo Mosca T, abertura mais rápida com cache local e encerramento da sessão por inatividade. A tag aponta para o commit `2a54010`, o mesmo publicado em produção.

### Adicionado

- **Manifesto e ícones da PWA**, com `vite-plugin-pwa` 2.0.0: instalação standalone, ícones de 192 e 512 px, *maskable*, ícone da Apple e cores por tema nos metadados da página.
- **Pré-carregamento:** as fontes (Sora, Public Sans e IBM Plex Mono) passam a vir do próprio app, sem o Google Fonts: sem requisição externa, funcionam offline, entram no precache e cabem na CSP. Depois da senha aceita, a tela **"Preparando seu painel"** carrega a lista de armadilhas e o código dos gráficos em paralelo (até 2,5 s) e o painel abre já completo. Com sessão, o código dos gráficos também é baixado em segundo plano, e o detalhe da armadilha abre na hora.
- **Abertura rápida com cache local:** o aplicativo abre já logado e com a última lista de armadilhas, atualizando por baixo ("Atualizando…"). Guarda só id, nome e papel e a lista (24 h), no `localStorage`; nunca token, CSRF, e-mail nem fotos.
- **Logout por inatividade:** após 20 minutos sem toque, tecla ou rolagem (conferido também ao reabrir ou voltar do segundo plano), a sessão é revogada no servidor, o cache é apagado e o login avisa o motivo. O cache também é apagado no logout, em qualquer 401 e na troca de conta.
- **Convite de instalação** em Configurações e faixa dispensável no login, com instruções para iPhone e QR code no README.
- **Tela cheia de instalação no celular:** quem abre o site em iPhone ou Android, sem o app instalado, vê "Instale o TrapSight" (botão no Android, passos no iPhone). "Continuar no navegador" ou Escape dispensam, e a tela volta depois de 7 dias. Nunca bloqueia o uso.
- **Service worker do casco** com Workbox: somente estáticos públicos em cache, API sempre pela rede, registro só em produção e atualização na próxima navegação; aviso **"Sem conexão. A análise precisa de internet."** ao abrir offline.
- **Visual do aplicativo instalado**, com navegação inferior no celular, cabeçalho compacto e respeito à área segura, sem mudar telas ou fluxos.
- **Cabeçalhos da Vercel para a PWA:** revalidação de `/sw.js` e tipo `application/manifest+json` para `/manifest.webmanifest`.

- **Exclusão de operadores** na tela Contas, com confirmação (`DELETE /api/usuarios/{id}`): só o gerente pode excluir, a conta gerente não pode ser excluída, as sessões do operador são removidas junto com a conta e o evento `conta_excluida` é registrado.

- **Licença MIT** (`LICENSE`), política de segurança (`SECURITY.md`, com relato privado de vulnerabilidades) e guia de contribuição (`CONTRIBUTING.md`).
- **`.context/docs/ARQUITETURA.md`**, com a arquitetura, as decisões técnicas, as tecnologias, a estrutura do repositório e a situação das etapas.

### Alterado

- **Visual móvel novo:** barra de navegação flutuante em pílula, que some ao rolar para baixo e volta ao rolar para cima; anel de saturação e barras hachuradas nos cartões e no detalhe da armadilha; cartões, botões e campos bem arredondados; login com o formulário à primeira vista, botão de mostrar a senha e erro sob o campo; tela de resultado e de andamento da análise com anel de progresso; textos enxutos nas telas (saudação "Olá, nome" no painel, sem frases explicativas sob os títulos).
- **Nova logo, a Mosca T:** asas e corpo formam um T, com a lente no encontro, num quadrado arredondado com degradê menta. Substitui o T com lente no app, no favicon e nos ícones da PWA (192, 512, *maskable* e da Apple, gerados por `scripts/gerar-icones.py`). O manifesto passa a usar fundo e tema escuros (`#0a1316`), e uma **tela de abertura** com a logo aparece antes do app carregar, sem o clarão branco de antes.
- **Inatividade da sessão no servidor:** o padrão de `SESSAO_INATIVIDADE_SEGUNDOS` passou de 1800 (30 min) para 1200 (20 min). Quem definiu o valor no ambiente de produção precisa atualizá-lo.
- **Redesenho visual** com a identidade petróleo e menta: login, paleta e tipografia, navegação e menu da conta, painel com fila de ação e cartões de operação, favicon, títulos por tela, aviso de alterações não salvas no cadastro e contraste dos alertas nos dois temas.
- **Página Configurações** (`/configuracoes`), com a escolha do tema claro ou escuro e o acesso à troca de senha; o menu da conta agora reúne Configurações e Sair.
- **Imagens das análises:** o resultado da análise e o quadro do registro selecionado voltam a mostrar a foto com a máscara do modelo (área coberta em magenta, com legenda), sem o botão de alternância; se a máscara não carregar, a tela cai para a foto original. Miniaturas e listas seguem com a foto original. O quadro do resultado ficou centralizado e ocupa a largura da coluna.
- **Tasks arquivadas:** `current_task_modelo.md` e `current_task_autenticacao_hospedagem.md` foram para `.context/task/completed/`; os itens ainda abertos seguem no Trello.
- **README reescrito** como porta de entrada (cerca de metade do tamanho): problema e solução, resultados e limites do modelo, demonstração com login de teste e pasta de fotos, execução local, testes e links para a documentação.

### Removido

- **CI do GitHub Actions** (`.github/workflows/ci.yml`): o projeto tem um só mantenedor e os testes passam a rodar localmente. O arquivo continua no histórico do Git.

### Limitações conhecidas

- A PWA já está publicada em produção, mas a instalação no Android e no iPhone, o modo offline, a atualização e a ausência de dados autenticados no Cache Storage ainda aguardam verificação formal em aparelhos reais.
- Offline abre somente o casco após um acesso conectado; a análise precisa de internet. Não há fila de envio nem notificações push.
- No iOS não há imagem de abertura dedicada; no Android a abertura usa o ícone e o fundo escuro do manifesto.
- O envio continua pelo seletor de arquivos, sem câmera dedicada. Fotos acima de 4 MB são recusadas; use as fotos homologadas da demonstração.

## [0.1.0] - 2026-11-03

Primeiro protótipo funcional: análise de fotos com o modelo treinado, histórico por refil, previsão de saturação, login por papéis e publicação na Vercel com banco no Supabase.

### Adicionado

- **Análise por imagem:** envio de foto (JPEG ou PNG, até 4 MB), percentual coberto da placa, status (ok, atenção ou trocar) e versão do modelo.
- **Modelo de segmentação:** U-Net com encoder ResNet34 pré-treinado, em 3 classes (fundo, placa limpa e placa coberta), treinada em imagens sintéticas e exportada para ONNX (`backend/models/modelo.onnx`, versão `v0.1.0-e1+a982b9a5`). No conjunto de teste sintético de 450 imagens: Dice da classe "placa coberta" de 0,966, erro médio de 0,24 ponto percentual e 99,3% de acerto no status.
- **Inferência em ONNX Runtime**, em CPU e sem PyTorch em produção, com conferência do SHA-256, das dimensões e da saída do modelo na inicialização.
- **Painel** com as armadilhas ordenadas por urgência, miniatura da última foto e painel de alertas.
- **Histórico por refil, gráfico de evolução e previsão de dias até a saturação** por regressão linear.
- **Troca de refil** com a duração de cada ciclo registrada, catálogo de modelos de armadilha (StickFly K-45) e foto de identificação da armadilha.
- **Imagem com a máscara do modelo** (área coberta em magenta) nas telas de análise, com botão para ver a foto original.
- **Barra de progresso** durante a análise, que vai a 100% quando o resultado chega.
- **Índice de saturação do refil** nas telas: o limiar de troca (20% de cobertura) aparece como 80%.
- **Login e papéis:** contas criadas por um gerente (um só), troca da senha inicial, sessão em cookie `HttpOnly`, proteção contra CSRF, bloqueio por tentativas, limites de uso e senhas com Argon2id. Administração por linha de comando.
- **Publicação:** Vercel (frontend e API) e Supabase (PostgreSQL com RLS e papéis de permissão mínima).
- **Qualidade e segurança:** CI no GitHub Actions, suíte de testes de segurança e documentação (README, guia de execução em `.context/docs/EXECUCAO.md` e especificações em `.context/`).

### Alterado

- **Política de senha:** de 8 a 128 caracteres, com ao menos uma letra e um número (antes eram 15 caracteres sem regra de composição).

### Limitações conhecidas

- O modelo foi medido apenas em imagens sintéticas.
- A análise leva cerca de 5 segundos por foto em CPU, mais na primeira chamada depois de um período parado.
- Os limites de análises por minuto e de contas por hora valem por instância do servidor, não de forma global.
- O relatório final dos testes de invasão está em andamento.
- A CSP está imposta apenas no Preview da `dev`; na produção ela segue em modo de relatório.

[0.2.0]: https://github.com/plfrancisco/trapsight-pi3/releases/tag/v0.2.0
[0.1.0]: https://github.com/plfrancisco/trapsight-pi3/releases/tag/v0.1.0
