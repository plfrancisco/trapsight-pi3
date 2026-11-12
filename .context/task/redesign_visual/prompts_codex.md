# Redesenho visual mobile: prompts para o Codex

Referências, mockup e valores de cor/raio: `.context/reference/design/` (leia o `README.md` e abra `mockup-mobile.html` e as imagens em `referencias/`).

Execução em paralelo: as frentes C, D, E, F e H podem rodar **ao mesmo tempo**, cada uma só nos arquivos que são dela. As frentes A e B já foram entregues e commitadas (navegação flutuante, `AnelProgresso` e `BarrasHachuradas`). A G (verificação final) é feita depois, por mim.

| Bloco | Frentes | Depende de |
|---|---|---|
| 1 | A navegação flutuante (**entregue**), B componentes gráficos (**entregue**), C base visual (em andamento) | nada |
| 2 | D painel, E detalhe da armadilha, F análise (resultado e andamento), H login (visual) | em paralelo com a C; usam `AnelProgresso` e `BarrasHachuradas` (já commitados) e os tokens de raio da C **com valor padrão** |
| 2b | I1 enxugar textos (Configurações, cadastro, Contas, Alterar senha, login) | **pode rodar agora**: arquivos que nenhuma outra frente toca |
| 2c | I2 enxugar textos (painel, detalhe, análise) | só depois que D, E e F entregarem (mexe nos mesmos arquivos) |
| 2d | J acabamento do visual (4 itens achados na conferência no navegador) | **pode rodar junto com a G1**: não toca o `index.css` |
| 3 | G verificação final e documentação | Blocos 2, 2b, 2c e 2d integrados |

---

## Regras para todas as frentes

**O que é o projeto.** TrapSight: frontend React 19 + Vite 8 + TypeScript + Tailwind v4 em `frontend/`, PWA instalável. O backend não muda.

**O que muda.** Só a **forma**: bordas muito arredondadas, cartões gráficos, anéis de progresso, barras hachuradas, navegação flutuante em pílula. As **cores continuam as da marca** (petróleo e menta, tokens `--app-*` do `frontend/src/index.css`). Não use o roxo, o laranja nem o lima das referências. Os dois temas (`escuro` e `claro`) precisam continuar corretos: use sempre variáveis `--app-*`, nunca hexadecimal solto.

**Não desfaça decisões já tomadas:**
- No celular (até 720 px) o `.mobile-header` fica escondido e a logo fica na barra superior ao lado da busca (`.topbar-logo`).
- O avatar da conta é o item "Perfil" da barra inferior, com o menu abrindo para cima.
- O modo instalado (`:root[data-modo-instalado="true"]`) respeita a área segura (`env(safe-area-inset-*)`).
- A tela cheia de instalação, o cache local e o logout por inatividade ficam como estão.

**Acessibilidade e movimento (obrigatório).**
- Foco visível em tudo que é interativo, contraste suficiente nos dois temas, alvo de toque de pelo menos 44 px.
- Nenhuma informação só por cor: o status também aparece em texto.
- Toda animação respeita `prefers-reduced-motion` (já há uma regra global no `index.css`; confira que ela basta).
- Gráficos em SVG têm `role="img"` com `aria-label` descritivo, ou semântica de `progressbar` quando for progresso.

**Convenções do código.**
- Textos da interface em português do Brasil, em *sentence case*, sem ponto final em rótulos e títulos.
- Comentários e JSDoc em português. Sem dependência nova (já existem React, Recharts, Tailwind). **Não rode `npm install` nem `npm ci`** (sem rede): use o `node_modules` existente. Se não conseguir rodar um comando, diga qual e por quê.
- **O arquivo de estilo da sua frente já existe (vazio) e já está importado em `frontend/src/main.tsx`**: `superficies.css` (C), `painel.css` (D), `detalhe.css` (E), `analise.css` (F), `login.css` (H), além de `navegacao.css` e `graficos.css` das frentes já entregues. Preencha só o seu. **Não edite `main.tsx`** e **não edite o `index.css`** (ele tem mais de 5.000 linhas e várias frentes mexem ao mesmo tempo). Para sobrepor uma regra antiga, use seletor igual ou mais específico no arquivo novo. Se precisar *remover* uma regra antiga do `index.css`, não remova: avise no relatório.
- Cada componente novo tem teste (`*.test.tsx`) no mesmo padrão dos existentes (Vitest + Testing Library).

**Várias frentes rodam ao mesmo tempo na mesma pasta. Por isso:**
- Mexa **somente** nos arquivos que a sua frente lista. Se precisar alterar um arquivo que é de outra frente, não altere: descreva a necessidade no relatório. Se um arquivo seu já foi modificado por outra pessoa, leia-o antes de editar e preserve o que está lá.
- **Commit só dos seus arquivos, com caminhos explícitos:** `git add <seus arquivos>` e `git commit -m "..." -- <seus arquivos>`. Nunca use `git add -A`, `git add .`, `git commit -a`, `git stash`, `git reset`, `git checkout` nem `git clean`: eles pegam ou destroem o trabalho das outras frentes.
- **Testes:** rode `npx vitest run` **só nos arquivos de teste da sua frente** (por exemplo `npx vitest run src/pages/DashboardPage`). A suíte inteira pode falhar por causa do trabalho em andamento de outra frente; quem roda a suíte completa depois da integração sou eu. O mesmo vale para `npx tsc -b` e `npx eslint`: erros em arquivos que não são seus não são problema seu, mas **cite-os no relatório**. Rode o eslint só nos seus arquivos (`npx eslint <seus arquivos>`).
- Não rode `docker`, não suba servidor e não faça push.

**Antes de entregar, rode em `frontend/`** e informe o resultado: `npx tsc -b`, `npx eslint <seus arquivos>` e `npx vitest run <seus testes>`. Os testes que já existiam nos seus arquivos precisam continuar passando (a suíte inteira tem 437 testes; testes só podem mudar quando o comportamento mudou de propósito, e você diz qual).

**Commit.** Um commit por frente, de **uma linha só**, no formato `tipo: resumo` em português (`feat:`, `fix:`, `refactor:`, `test:`), **sem corpo e sem `Co-Authored-By`** nem qualquer marca de ferramenta. Não faça push. Não edite nada em `.context/` (relate no final o que a documentação deveria dizer, que eu atualizo). Se quiser, acrescente uma linha ao `CHANGELOG.md` na seção `[Não lançado]`, em "Alterado".

**Relatório final de cada frente:** arquivos criados e alterados, o que ficou de fora e por quê, resultado dos três comandos, decisões que mereçam revisão.

---

# Bloco 1

## Frente A: navegação flutuante

**Arquivos que são seus:** `frontend/src/components/Layout.tsx`, `frontend/src/components/Layout.test.tsx`, novo `frontend/src/hooks/useOcultarAoRolar.ts` (+ teste), novo `frontend/src/estilos/navegacao.css`.

**Objetivo.** Trocar a barra inferior do celular e a barra lateral do computador por navegação **flutuante, solta das bordas e toda arredondada**, como na referência `06-barra-flutuante-youtube.jpg` e no mockup.

**Celular (até 720 px): barra inferior em pílula.**
- Solta da borda: `left` e `right` de 18 px (mais a área segura), `bottom` de 16 px mais `env(safe-area-inset-bottom)`, altura 58 px, `border-radius: 999px`, fundo bem escuro (`#050b0d` no tema escuro; no claro use a superfície do tema com borda), borda de 1 px `--app-line`.
- Só o item **ativo** mostra ícone e nome, dentro de uma pílula mais clara (`#1d2c31` no escuro). Os outros mostram só o ícone, mas **mantêm `aria-label`** e continuam com alvo de 44 px.
- O último item é o avatar da conta ("Perfil"), como hoje; o menu continua abrindo para cima.
- A transição do item ativo é suave (150 a 200 ms).
- Mantenha os mesmos destinos de hoje (gerente tem 5 itens, operador 4). Com 5 itens a pílula precisa continuar legível a 360 px de largura.

**Comportamento ao rolar (como no YouTube): a barra some ao rolar para baixo e volta ao rolar para cima.**
- Crie o hook `useOcultarAoRolar` que devolve `oculta: boolean`.
- Esconde quando o usuário rola **para baixo** (diferença acumulada de mais de 8 px) e a página já desceu mais de 48 px do topo. Mostra ao rolar **para cima** (qualquer diferença acima de 4 px), ao chegar no **topo** e ao chegar no **fim** da página.
- Sempre visível quando: o foco do teclado está dentro da barra; o menu da conta está aberto; a rota mudou (volta a aparecer na navegação).
- Descubra qual elemento rola de fato (a janela ou o `.app-main`) e escute esse. Use `requestAnimationFrame` para limitar a frequência e listener `passive`. Limpe os listeners ao desmontar.
- Esconder = deslizar para baixo (`transform: translateY(calc(100% + 32px + env(safe-area-inset-bottom)))`) com 220 ms de `ease-out`, e `visibility` escondida ao fim da transição para que a barra oculta não receba foco. Com `prefers-reduced-motion`, troca sem animar.
- O conteúdo mantém o espaço reservado embaixo para a barra (não pode "pular" quando ela some).
- Teste o hook com eventos de rolagem simulados (rolar para baixo esconde, para cima mostra, topo mostra, foco dentro mantém).

**Computador (acima de 720 px): barra lateral flutuante.**
- A lateral deixa de colar nas bordas: margem de 12 px, `border-radius` de 28 px, altura que cabe na tela com a mesma margem, fundo de superfície com borda de 1 px. Conteúdo e navegação continuam os mesmos, inclusive o recolher/expandir. A barra lateral **não** some ao rolar.

**Pronto quando:** a navegação flutuante aparece nos dois tamanhos, some e volta ao rolar no celular, o modo instalado respeita a área segura, os testes do Layout cobrem a pílula (item ativo com nome, avatar como "Perfil") e o hook, e os três comandos passam.

**Commit sugerido:** `feat: navegação flutuante em pílula que some ao rolar para baixo`

---

## Frente B: componentes gráficos

**Arquivos que são seus (todos novos):** `frontend/src/components/AnelProgresso.tsx`, `BarrasHachuradas.tsx`, os dois testes, `frontend/src/estilos/graficos.css`. Não altere nenhum componente existente: as frentes D, E e F vão usar estes.

**`AnelProgresso`** (SVG, sem biblioteca)
- Props: `valor` (0 a 100, limitado), `tamanho` (px, padrão 104), `espessura` (padrão 11), `estado` (`'ok' | 'atencao' | 'trocar' | 'neutro'`, padrão `'neutro'` = menta), `rotulo` (conteúdo central, padrão o percentual formatado em pt-BR), `subrotulo` (texto pequeno abaixo do rótulo), `semantica` (`'imagem' | 'progresso'`, padrão `'imagem'`) e `descricao` (texto do `aria-label`).
- Trilho e arco de cores do status: arco `--app-status-ok` / `--app-attention` / `--app-danger` / `--app-primary`, trilho com a versão suave do mesmo estado (`--app-status-ok-soft` etc.). Só variáveis `--app-*`.
- Arco com `stroke-linecap: round`, começando às 12 horas, sentido horário.
- Animação de entrada do arco (0 até o valor em ~600 ms, `ease-out`), desligada com `prefers-reduced-motion`. Mudanças de valor também animam.
- `semantica="progresso"` usa `role="progressbar"` com `aria-valuenow/min/max`; `'imagem'` usa `role="img"`.
- Tamanhos usados no app: 52 (lista), 104 (resumo), 150 (destaque). O texto central escala com o tamanho.

**`BarrasHachuradas`** (SVG)
- Props: `dados: { rotulo: string; valor: number }[]`, `destaque?: number` (índice; padrão o último), `altura` (padrão 118), `formatarValor?: (n: number) => string`, `descricao` (`aria-label`).
- Barras arredondadas (raio ~9 px, largura ~24 px) com **hachura diagonal** (`<pattern>` com id único por instância, via `useId`), exceto a barra em destaque, **preenchida em menta**, com um balão arredondado acima mostrando o valor formatado. Rótulos do eixo em 11 px, cor secundária.
- Escala vertical a partir de 0 até o maior valor com folga; valores iguais a 0 ainda mostram um toco mínimo.
- Cada barra tem `<title>` com rótulo e valor (leitor de tela e dica do mouse). Com muitos dados (mais de 14), reduza a largura e mostre só alguns rótulos.
- Sem dados: não desenha nada e deixa a página mostrar o estado vazio.

**Testes:** valor limitado entre 0 e 100, arredondamento de pt-BR, `role` e `aria-*` corretos nas duas semânticas, `id` do `pattern` único com duas instâncias, barra em destaque e balão, lista vazia.

**Pronto quando:** os componentes existem, estão testados e documentados com JSDoc, os três comandos passam. Se criar um arquivo de demonstração para conferir o visual, não o deixe no app.

**Commit sugerido:** `feat: anel de progresso e barras hachuradas`

---

## Frente C: base visual (superfícies, raios e pílulas)

**Arquivos que são seus:** `frontend/src/estilos/superficies.css` (novo), `frontend/src/components/Botao.tsx`, `botaoStyles.ts`, `LinkBotao.tsx`, `StatusBadge.tsx`, `CampoFormulario.tsx` (+ os testes deles).

**Objetivo.** Dar a todo o app a mesma linguagem: **bordas bem arredondadas, cartões macios, pílulas**, sem mudar o conteúdo das telas.

**Tokens novos** (em `superficies.css`, em `:root`, valendo nos dois temas):
`--app-raio-cartao: 26px`, `--app-raio-cartao-pequeno: 20px`, `--app-raio-controle: 16px`, `--app-raio-pilula: 999px`, `--app-raio-barra: 9px`, `--app-esp-cartao: 14px` (espaçamento interno padrão) e uma superfície `--app-superficie-vidro` (superfície do tema com ~92% de opacidade, só quando `backdrop-filter` for suportado, com fallback sólido).

**O que reestilizar** (por seletores de classe já existentes, sobrepondo no arquivo novo; procure em `index.css` os nomes reais, entre eles `.surface-panel`, `.metric-card`, `.trap-card`, `.state-panel`, `.empty-state-panel`, `.loading-panel`, `.dashboard-hero`, `.section-*`):
- Cartões e painéis: raio de 26 px (20 px nos pequenos), borda de 1 px `--app-line`, fundo `--app-surface`, sem sombras pesadas.
- **Botões** viram **pílula** (`border-radius: 999px`), altura mínima de 44 px; variantes mantêm as cores atuais. Botão primário em menta, secundário com borda.
- Campos de formulário, selects e área de envio de arquivo: raio de 16 px, altura de 44 px; área de envio com borda tracejada arredondada.
- `StatusBadge` já é uma pílula? Se não for, torne-o: 11 a 12 px, peso 500, fundo e texto das variáveis `--app-status-*-soft/-ink`.
- Foco visível preservado (anel `--app-focus`).
- Cuidado com o modo claro: confira contraste e que nada fica "lavado".

**Fora do seu escopo:** navegação (frente A), gráficos (B) e o layout interno das telas (D, E, F). Você não muda estrutura de página.

**Pronto quando:** abrir o painel, o detalhe, o cadastro, a nova análise, Contas e Configurações mostra cartões, botões e campos arredondados de forma consistente nos dois temas; testes de `Botao`/`StatusBadge` atualizados e os três comandos passam. No relatório, liste os seletores antigos que ficaram redundantes e podem ser removidos do `index.css` depois.

**Commit sugerido:** `feat: bordas arredondadas, cartões macios e botões em pílula`

---

# Bloco 2 (roda em paralelo com a frente C)

Usa `AnelProgresso` e `BarrasHachuradas` (frente B, já em `frontend/src/components/`) e a navegação (frente A, já commitada). Os tokens de raio da frente C (`--app-raio-cartao`, `--app-raio-cartao-pequeno`, `--app-raio-controle`, `--app-raio-pilula`, `--app-raio-barra`, `--app-esp-cartao`) **podem ainda não existir quando você começar**: use sempre com valor padrão, por exemplo `border-radius: var(--app-raio-cartao, 26px)`, e não os defina você (quem os define é a frente C). Valores padrão: cartão 26 px, cartão pequeno 20 px, controle 16 px, pílula 999 px, barra 9 px, espaçamento 14 px. **Antes de começar, confira que `AnelProgresso.tsx` e `BarrasHachuradas.tsx` existem; se não existirem, pare e avise.**

## Frente D: painel

**Arquivos que são seus:** `frontend/src/pages/DashboardPage.tsx` (+ teste), `components/CartaoArmadilha.tsx`, `PainelAlertas.tsx`, `ResumoArmadilha.tsx` (+ testes), `frontend/src/estilos/painel.css`.

Ver tela "Painel" do mockup.
- **Cartão de resumo:** um cartão grande com `AnelProgresso` (104 px) da **saturação média** no tema do estado (ok/atenção/trocar pelo maior alerta presente) e ao lado os contadores: total de armadilhas, em atenção, trocar agora. Os valores continuam vindo do cálculo que já existe na página; sem leitura, o anel fica neutro com "—".
- **Filtros em pílula:** "Todas", "Atenção", "Trocar", como grupo de botões com `aria-pressed` (ou `role="radiogroup"`), filtrando a lista no cliente por `status`. Combina com a busca por texto que já existe. Estado vazio por filtro: "Nenhuma armadilha nesse filtro".
- **`CartaoArmadilha`:** cartão arredondado com mini-anel (52 px) da saturação, identificador, localização, etiqueta de status (`StatusBadge`) e a linha "até saturar". Sem leitura: anel neutro "—" e texto "Sem leitura". Mantém o link para o detalhe e a miniatura/foto onde já existir.
- Mantém: esqueleto de carregamento, "Atualizando…", aviso de falha ao atualizar com cache, estado vazio e o painel de alertas (reestilizado nos novos raios).

**Pronto quando:** painel igual ao mockup no celular e adaptado a duas ou três colunas no computador; testes dos filtros, do cartão e do resumo; os três comandos passam.
**Commit sugerido:** `feat: painel com anel de saturação, filtros em pílula e cartões gráficos`

## Frente E: detalhe da armadilha

**Arquivos que são seus:** `frontend/src/pages/DetalheArmadilhaPage.tsx` (+ teste), `components/ResumoRefil.tsx`, `EvolucaoCobertura.tsx`, `EvolucaoGrafico.tsx`, `ListaAnalises.tsx`, `TrocaRefil.tsx`, `ListaRefisAnteriores.tsx` (+ testes), `frontend/src/estilos/detalhe.css`.

Ver tela "Detalhe da armadilha" do mockup.
- **Topo:** botão redondo de voltar, identificador no centro, botão redondo de ações (use o que a página já oferece: editar e excluir) no padrão do mockup.
- **Cartão de destaque:** `AnelProgresso` (150 px) da saturação do refil, etiqueta de status e a previsão ("Troca prevista em N dias", ou "Sem estimativa" como hoje).
- **Cobertura da placa:** cartão com `BarrasHachuradas` das últimas leituras do refil ativo (barra mais recente em destaque, balão com o valor). Pílulas "7 dias", "30 dias", "Refil" filtram os pontos **que a página já carrega**; se os dados não tiverem datas suficientes para um período, a pílula fica desabilitada com `title` explicando. **Não invente dados nem endpoints.**
- Mantém o gráfico de evolução (Recharts, carregado sob demanda) logo abaixo, reestilizado nos novos raios e com as mesmas cores da marca, com carregamento, vazio e erro como hoje.
- Lista de análises, troca de refil e refis anteriores: só reestilização (cartões arredondados, botões em pílula).

**Pronto quando:** detalhe igual ao mockup no celular; testes do cartão de destaque, do filtro por período e do estado sem dados; os três comandos passam.
**Commit sugerido:** `feat: detalhe da armadilha com anel, barras hachuradas e filtro de período`

## Frente F: análise (resultado e andamento)

**Arquivos que são seus:** `frontend/src/pages/NovaAnalisePage.tsx` (+ teste), `components/EnvioAnalise.tsx`, `BarraProgressoAnalise.tsx`, `ResultadoAnalise.tsx`, `QuadroAnalise.tsx`, `ImagemAnalise.tsx`, `SeletorArmadilha.tsx`, `CabecalhoNovaAnalise.tsx` (+ testes), `frontend/src/estilos/analise.css`.

Ver telas "Resultado da análise" e "Nova análise" do mockup.
- **Em andamento:** troca a barra linear por `AnelProgresso` (150 px, `semantica="progresso"`) alimentado por `useProgressoEstimado` (já existe; **não mude a curva nem o tempo**), com o texto da fase ("Enviando a foto", "Medindo a cobertura", "Montando o resultado") e uma lista de três etapas (feita, em curso, pendente). Botão "Cancelar" em pílula, com o comportamento atual. Ao concluir, o anel vai a 100% antes do resultado, como a barra hoje.
- **Resultado:** a foto com a máscara em cartão arredondado (mantém `ImagemAnalise` com `variante="mascara"`, a legenda e a queda para a foto original), dois cartões de número ("Saturação do refil" com a etiqueta de status; "Placa coberta" com uma barra fina de progresso), versão do modelo em uma pílula monoespaçada, botão grande "Nova análise" em pílula. A moldura da imagem continua centralizada e com a proporção atual.
- Seleção da armadilha e envio de arquivo: só reestilização (seletor em pílula, área de envio arredondada). Todos os textos de erro e validação continuam.

**Pronto quando:** as duas telas iguais ao mockup no celular; testes do anel de progresso na análise (valores, fase, cancelar, conclusão) e do resultado; os três comandos passam.
**Commit sugerido:** `feat: análise com anel de progresso e resultado em cartões`

---

## Frente H: tela de login (visual)

**Já existe e não é seu:** o pré-carregamento. As fontes agora vêm do próprio app (`@fontsource`, sem Google Fonts). Depois da senha aceita, `AuthProvider` mantém `preparo` no contexto (`useAuth().preparo`) e a `LoginPage` mostra `components/PreparandoPainel.tsx` até o painel ter o que exibir. **Não mexa em** `auth/`, `lib/preparoPainel.ts`, `lib/cacheLocal.ts`, nem na lógica de envio da `LoginPage` (`enviar`, tratamento de erro, redirecionamento). Você muda só a apresentação.

**Arquivos que são seus:** `frontend/src/pages/LoginPage.tsx` (só a marcação e as classes), `LoginPage.test.tsx` (só o que a nova marcação exigir), `components/PreparandoPainel.tsx` (+ teste), `components/CampoFormulario.tsx` (se a frente C já não o tiver reestilizado; combine pelo relatório dela), `components/ConviteInstalacao.tsx`, `components/ControleTema.tsx` (+ testes), novo `frontend/src/estilos/login.css`. Ver as três telas "Login" do mockup em `.context/reference/design/` (se não estiverem no `mockup-mobile.html`, siga a descrição abaixo).

**Celular (até 720 px): formulário no primeiro olhar.**
- Hoje o painel de marketing (`.login-art`) ocupa a primeira tela e o formulário fica abaixo da dobra. No celular, **esconda o painel de marketing** (título longo, descrição e gráfico de sinal) e deixe: logo centralizada (`MarcaTrapSight`, símbolo de 56 px com um halo suave em menta atrás), título "Bem-vindo de volta", subtítulo "Entre para acompanhar as armadilhas" e o formulário. Tudo precisa caber em 360 x 640 px sem rolar, com o teclado fechado.
- Campos com raio de 16 px e altura de 44 px, **ícone à esquerda** (envelope no e-mail, cadeado na senha) e **botão de mostrar e ocultar a senha** à direita (`type` alternando entre `password` e `text`, `aria-label` "Mostrar senha"/"Ocultar senha", `aria-pressed`). O botão não pode roubar o foco do campo nem enviar o formulário.
- Botão "Entrar" em pílula, largura total, 44 px de altura ou mais. Enquanto envia, mostre "Entrando…" com um pequeno indicador giratório (o texto continua).
- Erro: a mensagem aparece **logo abaixo do campo de senha**, com um ícone de alerta, e as duas bordas dos campos ficam em `--app-danger`. Texto único e genérico, como hoje (`mensagemDeLogin`): **não** diga qual campo errou, **não** mostre tentativas restantes e **não** inclua o e-mail na mensagem.
- Aviso de sessão expirada ou encerrada por inatividade: cartão arredondado acima do formulário, mesmo texto de hoje.
- Rodapé: chips pequenos em pílula, "Escuro/Claro" (o controle de tema atual) e "Instalar app" (o convite atual, reduzido a um chip no lugar da faixa grande; o convite em tela cheia, `TelaInstalacao`, continua como está). "Esqueceu a senha? Fale com o administrador" em texto secundário.
- Respeite a área segura (`env(safe-area-inset-*)`) e o modo instalado.

**Computador (acima de 720 px): duas colunas, mais leves.** Mantenha o painel de marketing à esquerda e o formulário à direita, com os novos raios (26 px nos cartões), a logo com halo e o mesmo formulário do celular. O gráfico de sinal pode continuar. Sem mudar os textos de marketing.

**Preparo do painel (`PreparandoPainel`).** Hoje é uma versão mínima. Refine-a como a terceira tela do mockup: logo com halo no topo, **`AnelProgresso`** (da frente B, `semantica="progresso"`, 120 px) com o percentual no centro no lugar da barra, o título "Preparando seu painel" e a lista de três etapas com marcas (feita em menta com um ✓, em curso com o giro, pendente apagada). Mantenha as props (`estado: EstadoPreparo`) e os rótulos atuais, o `role="status"` e o texto acessível do progresso. Ela aparece de tela cheia, nos dois tamanhos.

**Acessibilidade e movimento.** Ordem de foco: e-mail, senha, mostrar senha, entrar. `autoComplete="username"` e `"current-password"` continuam (gerenciadores de senha). Sem animação com `prefers-reduced-motion`. Contraste nos dois temas.

**Pronto quando:** o login no celular mostra o formulário sem rolar e o do computador segue em duas colunas; o botão de mostrar senha funciona e é testado (alterna o `type` e o `aria-pressed`, não envia o formulário); o erro aparece sob a senha sem vazar informação (teste mantido); o preparo usa o `AnelProgresso` e é testado; os três comandos passam.
**Commit sugerido:** `feat: tela de login e preparo do painel no novo visual`

---

# Bloco 2b e 2c: menos texto

As referências de design quase não têm frase: têm número grande, ícone, um rótulo de uma ou duas palavras e o estado. O app hoje abre quase toda tela com um rótulo pequeno em cima, o título e uma frase explicando a tela, e ainda traz ajuda sob cada campo e descrição sob cada seção. Estas duas frentes **tiram o texto que não muda a decisão do usuário**. É só texto: nada de novas funções, e o comportamento continua o mesmo.

## Regra de texto (vale para I1 e I2)

**Pode ficar visível:**
- o **título** da tela (uma ou duas palavras: "Nova análise", "Configurações");
- **rótulos curtos** de campo, botão e filtro (1 a 3 palavras);
- **números, estados e etiquetas** ("62%", "5 d", "Atenção");
- **mensagens de erro e de validação**, que aparecem junto do campo com problema;
- **uma linha curta de consequência** quando a ação afeta algo que o usuário não vê ("Encerra as outras sessões"), colada à ação. Máximo de uma linha no celular (cerca de 40 caracteres).

**Sai da tela:**
- rótulo pequeno acima do título (*eyebrow*, como "Monitoramento da operação", "Processamento de imagem", "Preferências da conta", "Cadastro de equipamento");
- frase de descrição sob o título da tela ou da seção ("Prioridades de hoje…", "Cada cartão mostra…");
- texto de ajuda sob o campo que repete o rótulo ou explica o óbvio;
- frases que descrevem o que um ícone ou o próprio controle já mostram ("Fundo claro e alto contraste", "A preferência é salva automaticamente");
- "Ver detalhes", "Carregando…" repetido, "Sem estimativa" por extenso quando um "—" resolve.

**Acessibilidade: o significado não some, só o texto visível.** Toda ajuda que o leitor de tela usa hoje continua existindo, em um elemento visualmente oculto (classe `sr-only` do Tailwind) ligado ao campo por `aria-describedby`, e passa a aparecer na tela só quando o campo está com erro. Todo título de tela continua sendo um `h1`, mesmo quando só o leitor de tela o vê (login). Todo ícone que age sozinho tem `aria-label`.

**Não corte:** mensagens de erro e de validação, avisos de segurança que mudam o que a pessoa faz (por exemplo, "Compartilhe a senha inicial por um canal seguro", encurtada), confirmações de ações destrutivas (excluir) e o texto de estados vazios com ação ("Cadastrar primeira armadilha").

**Testes:** muitos testes conferem frases. Eles só mudam onde o texto mudou de propósito (ajuste a frase esperada) ou onde o texto virou `sr-only` (o teste passa a procurar pelo `aria-describedby` ou pela descrição acessível). Não apague asserções de comportamento.

**No relatório,** traga uma tabela "antes → depois" com cada texto removido ou encurtado, por tela.

## Frente I1: Configurações, cadastro, Contas, Alterar senha e login

**Pode rodar agora, junto com D, F e as demais.** Arquivos que são seus: `frontend/src/pages/ConfiguracoesPage.tsx`, `CadastroArmadilhaPage.tsx`, `ContasPage.tsx`, `AlterarSenhaPage.tsx`, `LoginPage.tsx` (**só os textos e as classes de texto**, sem tocar em `enviar`, `mensagemDeLogin` nem no redirecionamento), `frontend/src/components/FormularioArmadilha.tsx`, `CampoFormulario.tsx`, `CampoFotoArmadilha.tsx`, `SeletorModelo.tsx`, `AcaoExcluirConta.tsx`, `AcaoExcluirArmadilha.tsx` (+ os testes de todos eles) e o novo `frontend/src/estilos/enxuto.css` (já existe, vazio, e já está importado em `main.tsx`).

**Alvos por tela** (o que está hoje → o que deve ficar; use o bom senso para o que não estiver listado e traga tudo no relatório):

- **Configurações.** Fica só o `h1` "Configurações": sem "Preferências da conta" e sem "Ajuste a aparência do TrapSight…". Tema: duas opções lado a lado em cartões arredondados, **só ícone (sol, lua) e nome** ("Claro", "Escuro"), sem "Fundo claro e alto contraste", sem "Superfícies profundas…", sem "Escolha o tema usado…" e sem "A preferência é salva automaticamente…". Mantenha o controle como um grupo de opções acessível (`role="radiogroup"` ou botões com `aria-pressed`). Segurança: some o título "Segurança da conta" e a frase "Atualize sua senha…"; fica uma linha clicável com ícone de cadeado, "Alterar senha" e, como texto secundário, "Encerra as outras sessões".
- **Nova armadilha / Editar armadilha.** Some "Cadastro de equipamento" e "Informe os dados da armadilha…" (e a versão de edição). O título é "Nova armadilha" ou "Editar armadilha". Ajuda do identificador ("deve ser único e não pode começar ou terminar com espaços") e da data ("A data de hoje é preenchida automaticamente…") viram `sr-only` e só aparecem na tela se o campo estiver com erro. Opção de refil: rótulo "Iniciar o primeiro refil agora" e **uma** linha, "Sem refil ativo não há análises.", no lugar do parágrafo atual. Foto: opções "Padrão do modelo" e "Foto real". Botões: "Cadastrar" (ou "Salvar") e "Cancelar". Mantenha os asteriscos de obrigatório **só** se o campo não for óbvio; o padrão passa a ser marcar com `aria-required` e sem asterisco visível.
- **Contas.** Título curto; sem descrições de seção. Criar conta: "Defina uma senha inicial. A pessoa deverá trocá-la ao entrar." vira "A pessoa troca a senha ao entrar." e o aviso de sucesso vira "Conta criada. Envie a senha por um canal seguro.". Confirmação de exclusão: mantenha o que descreve a consequência, em uma frase.
- **Alterar senha.** Sem frase explicando a tela. Mantenha **uma** linha com a regra da senha nova, junto do campo ("8 a 128 caracteres, com letra e número"), porque ela é necessária antes de digitar; e "Encerra as outras sessões" junto do botão.
- **Login (só os textos).** Remova o subtítulo "Entre para acompanhar as armadilhas". O título "Bem-vindo de volta" passa a ser um `h1` visualmente oculto ("Entrar no TrapSight"): a tela fica com logo, campos e botão. Rótulos "E-mail" e "Senha" sem asterisco. Ajuda: "Esqueceu a senha? Fale com o administrador." Avisos: "Sessão expirada. Entre de novo." e "Sessão encerrada por inatividade."

**Pronto quando:** as telas acima mostram só o que a regra permite; a ajuda removida continua acessível por `aria-describedby`; os testes foram ajustados só onde o texto mudou; e os três comandos passam nos seus arquivos.
**Commit sugerido:** `feat: telas de configurações, cadastro, contas e login com menos texto`

## Frente I2: painel, detalhe da armadilha e análise (só depois de D, E e F)

**Só comece depois que as frentes D, E e F estiverem commitadas** (confira com `git log`; já estão: `b6ebd94`, `e22b18e` e `6074f98`). Ela mexe nos mesmos arquivos delas e **roda em paralelo com a I1**, que não toca nenhum destes arquivos. Arquivos que são seus: `DashboardPage.tsx`, `CartaoArmadilha.tsx`, `PainelAlertas.tsx`, `ResumoArmadilha.tsx`, `DetalheArmadilhaPage.tsx`, `ResumoRefil.tsx`, `NovaAnalisePage.tsx`, `CabecalhoNovaAnalise.tsx`, `EnvioAnalise.tsx`, `SeletorArmadilha.tsx`, `ResultadoAnalise.tsx`, `BarraProgressoAnalise.tsx`, `ListaAnalises.tsx`, `TrocaRefil.tsx`, `EstadoVazio.tsx` (+ os testes) e os estilos `frontend/src/estilos/painel.css`, `detalhe.css` e `analise.css` (as frentes D, E e F já terminaram; **não use o `enxuto.css`**, que é da I1).

**Alvos por tela:**
- **Painel.** Some "Monitoramento da operação", "Visão geral" e "Prioridades de hoje…". Em lugar deles, a saudação **"Olá, {primeiro nome}"**, com o nome de `useAuth().usuario.nome` (se não houver nome, "Início"). Indicadores: mantenha os rótulos curtos ("Armadilhas", "Em atenção", "Trocar agora") e os números. **Fila de ação:** sem ações, não mostre o painel "0 ações · Nenhuma ação necessária hoje"; mostre uma única linha com um ✓ e "Tudo em ordem". Com ações, a lista como hoje. Seção: "Armadilhas" com a contagem em uma etiqueta; some "Cada cartão mostra a leitura mais recente e o prazo até a saturação." **Cartão:** some "Até saturar", "Sem estimativa" e "Ver detalhes"; o prazo vira um número curto ("5 d"; sem estimativa, "—"), e o **cartão inteiro** é o link, com `aria-label` "Ver {identificador}".
- **Detalhe.** Sem frases de descrição sob títulos de seção. Previsão em uma linha curta ("Troca em 5 d" ou "Sem estimativa" só se precisar). Estados vazios continuam, com a frase mais curta possível e a ação.
- **Nova análise.** O cabeçalho é só "Nova análise" (sem o rótulo acima e sem "Envie uma foto da superfície adesiva…"). Seletor de armadilha com rótulo curto. Área de foto: ícone, "Escolher foto" e uma linha "JPG ou PNG · até 4 MB". Botão "Analisar". Sem "Preparando envio". **Resultado:** só números, status, a legenda curta da máscara ("Área coberta") e a versão do modelo; nenhuma frase explicativa.
- Em todas: onde o texto virou `sr-only`, mantenha-o acessível.

**Pronto quando:** painel, detalhe e análise seguem a regra de texto, a saudação usa o nome do usuário, o cartão inteiro é um link acessível, e os três comandos passam nos seus arquivos.
**Commit sugerido:** `feat: painel, detalhe e análise com menos texto`

---

# Bloco 2d: acabamento do visual (frente J)

Conferência no navegador (390 px, tema escuro) depois das frentes A a I achou quatro pontos em que o novo visual ainda não chegou ou tem defeito. **A G1 (limpeza do `index.css`) pode estar rodando ao mesmo tempo: esta frente não pode editar o `index.css` de jeito nenhum.** Todo CSS vai nos arquivos de `frontend/src/estilos/` indicados. Siga a "Regra de texto" e as "Regras para todas as frentes", inclusive as de execução em paralelo. **Um commit por item (J1 a J4)**, de uma linha, para eu poder desfazer um sem perder os outros.

## J1: rótulos do gráfico de barras se sobrepõem (defeito)

**Arquivos seus:** `frontend/src/components/BarrasHachuradas.tsx` (+ teste), `frontend/src/estilos/graficos.css` e, só no que for necessário para passar rótulos curtos, `frontend/src/components/EvolucaoCobertura.tsx` (+ teste).

**O defeito.** No detalhe da armadilha, a 390 px, o eixo das barras mostra **datas completas** ("05/11/2026") para cada barra e elas se sobrepõem num borrão ilegível ("5/11/2026/06/2026…"). Vale para 7 barras e piora até 14.

**O que fazer.**
- Rótulo do eixo **curto**: dia e mês ("05/11"), ou só o dia ("05") quando houver muitas barras. A data completa continua no `<title>` de cada barra e no balão da barra em destaque.
- O componente **nunca deixa rótulos se sobreporem**: calcule quantos rótulos cabem na largura (cerca de 34 px por rótulo curto) e mostre só um a cada N (sempre o primeiro, o último e o da barra em destaque); ou gire os rótulos 45°. Escolha uma das duas e cubra com teste.
- Valide a 360, 390 e 768 px de largura (por cálculo e pelo que o jsdom permite), com 3, 7 e 14 barras.
- O balão do valor da barra em destaque não pode sair do gráfico nem cobrir um rótulo.

**Pronto quando:** com 14 barras nenhum rótulo se sobrepõe, há teste da regra de "quantos cabem" e os comandos passam nos seus arquivos. **Commit:** `fix: rótulos curtos e sem sobreposição no gráfico de barras`

## J2: área de foto e botão da nova análise

**Arquivos seus:** `frontend/src/components/EnvioAnalise.tsx` (+ teste), `frontend/src/pages/NovaAnalisePage.tsx` (+ teste, só se preciso), `frontend/src/estilos/analise.css`.

**Hoje** a tela usa o seletor de arquivo nativo ("Escolher arquivo / Nenhum arquivo escolhido") e o botão "Analisar" é pequeno e fica à esquerda. O modelo (`.context/reference/design/mockup-mobile.html`, tela "Nova análise") tem outra coisa.

**O que fazer.**
- **Área de foto** em cartão arredondado (raio `var(--app-raio-cartao, 26px)`), borda **tracejada**, altura mínima de uns 170 px, centralizada: ícone de câmera com `+` em um círculo menta suave, "Escolher foto" e, abaixo, "JPG ou PNG · até 4 MB" em texto secundário.
- A área inteira é o **rótulo** do `input type="file"`: tocar em qualquer ponto abre o seletor. O `input` continua no DOM e **continua acessível**: oculte-o visualmente (`sr-only`), não com `display: none`, para manter foco por teclado, leitor de tela e os testes. Foco visível na área quando o input recebe foco.
- Com arquivo escolhido: o nome do arquivo (truncado com reticências) e uma ação "Trocar" no lugar de "Escolher foto"; mantenha as mensagens de erro de validação como estão.
- **Botão "Analisar"** em pílula, **largura total**, 44 px ou mais; desabilitado enquanto faltar armadilha ou foto, e já como hoje durante o envio.
- Os comportamentos (validação, cancelar, progresso, resultado) **não mudam**.

**Pronto quando:** a tela bate com o modelo no celular, a seleção de arquivo continua funcionando por teclado e nos testes existentes, e os comandos passam. **Commit:** `feat: área de foto e botão de largura total na nova análise`

## J3: detalhe da armadilha, o que ainda está no visual antigo

**Arquivos seus:** `frontend/src/pages/DetalheArmadilhaPage.tsx` (+ teste), `frontend/src/components/TrocaRefil.tsx`, `ListaAnalises.tsx`, `ResumoRefil.tsx`, `ListaRefisAnteriores.tsx` (+ testes) e `frontend/src/estilos/detalhe.css`.

**O que fazer.**
- **Identidade:** a linha com a foto e os rótulos "Modelo / Localização / Data de instalação" fica do jeito antigo (rótulo pequeno em cima do valor). Faça um cartão arredondado: foto à esquerda (64 px, raio de 20 px) e à direita duas linhas, **modelo** e **localização**, sem rótulos escritos (use ícones pequenos de etiqueta e de pino com `aria-label`/`title`). Remova "Data de instalação" dali: a mesma data já aparece como "Instalado em" no cartão do refil.
- **"Trocar refil":** hoje é um botão retangular pequeno. Passe a ser uma **pílula** secundária (borda, sem preenchimento forte), com ícone de troca, com a mesma altura mínima de 44 px dos outros botões. O fluxo de confirmação não muda.
- **Lista de análises:** remova o subtítulo "Histórico do ciclo atual" sob o título "Análises" (regra de texto). Cada item vira uma linha em cartão arredondado com data e hora, o percentual e a etiqueta de status, sem frases.
- **Refis anteriores:** mantenha o cartão, com o intervalo de datas e os dias de uso em linhas curtas.

**Pronto quando:** o detalhe, da identidade à lista de análises, usa cartões arredondados e pílulas, sem rótulos pequenos de texto onde um ícone resolve, e os comandos passam. **Commit:** `feat: detalhe da armadilha com identidade em cartão, troca de refil em pílula e lista enxuta`

## J4: item "Perfil" da barra inferior só fica ativo no menu da conta

**Arquivos seus:** `frontend/src/components/Layout.tsx` (+ `Layout.test.tsx`) e `frontend/src/estilos/navegacao.css`.

**Hoje**, ao abrir Configurações ou Alterar senha, nenhum item da barra inferior do celular aparece como ativo. No modelo, o avatar **"Perfil"** abre a pílula com o nome quando a tela é da conta.

**O que fazer.** Quando a rota atual for `/configuracoes` ou `/conta/senha`, o item do avatar fica no estado ativo (pílula mais clara, ícone e nome "Perfil", `aria-current="page"` no gatilho). O menu que abre para cima continua funcionando e a barra continua somindo ao rolar. Rota `/contas` (gerente) mantém o item "Contas" ativo, como já faz. Cubra com teste de rota.

**Pronto quando:** a barra mostra "Perfil" ativo nessas duas rotas, nenhum outro item fica ativo junto, e os comandos passam. **Commit:** `fix: destaca o item Perfil da barra inferior nas telas da conta`

**Relatório final da frente J:** por item (J1 a J4): o que mudou, arquivos, resultado dos comandos nos seus arquivos e qualquer dúvida. Não faça push.

---

# Bloco 3

A frente G tem duas partes. A **G1 (limpeza do CSS)** é do Codex e roda **sozinha**, depois das frentes I1 e I2. A **G2 (verificação final, documentação e envio)** é minha, depois da G1.

## Frente G1: limpeza do `index.css`

**Quando começar:** só depois que **todas** as outras frentes estiverem commitadas, inclusive I1 e I2 (elas mudam classes e textos). **Nenhuma outra frente pode estar rodando** nem editando `index.css` ou `frontend/src/estilos/`.

**Arquivo que é seu:** `frontend/src/index.css`. É o único arquivo que você altera, mais testes só se um deles conferir CSS. Scripts temporários de análise ficam fora do Git: não os commite.

**Objetivo:** reduzir o `index.css` (hoje com mais de 5.600 linhas, com seletores repetidos e várias camadas de sobreposição) **sem mudar um único pixel**. Você não pode subir servidor nem abrir navegador; por isso as regras de segurança abaixo são rígidas e o que for duvidoso **fica**.

**Quando uma regra pode ser removida (só estes dois casos):**
1. **Seletor morto.** Nenhuma das classes, ids ou atributos do seletor aparece em `frontend/src/**/*.{ts,tsx}` nem em `frontend/index.html`, **incluindo nomes montados em pedaços** (procure por partes do nome, por `className={` com crases e `${...}`, por `data-` com o atributo e por classes devolvidas por funções como `classeLink`). Cite no relatório a busca que prova.
2. **Declaração repetida no próprio `index.css`.** A mesma propriedade, no **mesmo** seletor e no mesmo contexto (`@media` idêntico, ou nenhum), é declarada **mais adiante** no `index.css` com especificidade igual ou maior. A anterior nunca vale e pode sair.

**O que nunca fazer:**
- **Não remova** uma declaração só porque um arquivo de `estilos/*.css` a sobrescreve, **a menos que** o seletor de lá tenha especificidade maior ou igual, valha **sempre** (sem `@media`, sem `:hover`, `:focus`, `[data-...]` ou estado) e seja importado depois (ele é: `main.tsx` importa o `index.css` primeiro). Qualquer dúvida: deixe e liste.
- **Não reordene** regras nem junte blocos de lugares diferentes: em CSS a ordem decide. Só remova.
- **Não toque** em: tokens `--app-*`, `@theme`, `@import`, `@keyframes` em uso (confira por `animation` e `animation-name`), as regras de `prefers-reduced-motion`, `:root[data-modo-instalado="true"]`, as classes do Tailwind e `.sr-only`, e os blocos da navegação (`mobile-bottom-nav`, `topbar-logo`, `account-menu`), do carregamento (`estado-carregando`, `skeleton-block`, `esqueleto-sessao`) e do preparo (`preparo`).
- Não "otimize", não renomeie, não converta valores.

**Candidatos que as frentes anteriores apontaram** (trate como *candidatos*: cada um precisa passar pelo caso 1 ou 2; os que não passarem ficam e vão para o relatório):
- Da frente C: `.dashboard-hero`, `.button`, `.metric-card` e irmãos, `.form-panel`, `.surface-panel`, `.trap-card`, `.section-count`, `.status-badge`, `.empty-state-panel`, `.loading-panel`, `.state-panel`: raio, borda, fundo, sombra e altura mínima repetidos.
- Da frente H: `.login-form-side__theme*`, `.login-form-content__theme*`, `.login-form-content::before`, `.login-form-content form`, `.login-form-content input`, as sobreposições antigas de `.login-page` e `.login-art` nos pontos de quebra 860, 720 e 440, `.preparo__trilho` e `.preparo__barra`.
- Das demais: o que a busca por classes sem uso revelar (por exemplo, restos de `.brand-mark` definido várias vezes e de `.topbar-*` de antes do redesenho).

**Como fazer, em etapas, cada uma com o seu commit** (assim posso desfazer só uma delas, se a verificação visual achar algo):
1. **Blocos mortos.** Com um script temporário em Node, liste as classes definidas no `index.css` e procure o uso de cada uma. Remova só o que for 100% morto (caso 1). Commit: `refactor: remove do index.css o CSS sem uso`.
2. **Duplicatas internas.** Declarações repetidas no mesmo seletor (caso 2). Commit: `refactor: remove do index.css declarações repetidas`.
3. **Redundâncias da frente C.** Só as que provarem o caso 2 ou a exceção de especificidade acima. Commit: `refactor: remove do index.css o que a base visual já define`.
4. **Redundâncias da frente H.** Mesmo critério. Commit: `refactor: remove do index.css o CSS antigo do login`.
Depois de **cada** etapa rode `npx tsc -b`, `npx eslint src`, `npx vitest run` e `npx vite build`, e anote o tamanho do CSS gerado (`dist/assets/index-*.css`, bruto e gzip) antes e depois.

**Relatório final:** linhas e KB (bruto e gzip) antes e depois, por etapa; lista do que removeu por categoria, com a prova de cada caso; lista do que **deixou** (candidatos que não passaram) e por quê; e qualquer lugar em que você teve dúvida de especificidade. Commits de uma linha, sem corpo e sem `Co-Authored-By`; não faça push.

**Pronto quando:** as quatro etapas estão commitadas, os quatro comandos passam depois de cada uma e o relatório está completo.

## Frente G2: verificação final, documentação e envio (faço eu)

Depois da G1: conferir no navegador a 360, 390 e 768 px e no computador, nos dois temas e no modo instalado simulado (menu da conta, os 5 itens da barra do gerente, barra que some ao rolar, foco por teclado, leitor de tela nos anéis, `prefers-reduced-motion`); comparar telas com o que havia antes da G1 e desfazer a etapa que quebrar algo; atualizar a documentação e o CHANGELOG; enviar a `dev` e testar no celular.
