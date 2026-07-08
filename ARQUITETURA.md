# Arquitetura — Revista Reverso

## Stack
- Vite 8 + React 19
- React Router 7 (rotas client-side, `BrowserRouter`)
- Tailwind CSS 4 via `@tailwindcss/vite` (sem arquivo de config — utilitários direto no JSX)
- Framer Motion 12 (transições de página e, na Fase 4, do wormhole)
- Oxlint (lint)

## Estrutura de pastas
```
app/
  src/
    pages/            # uma por rota: Home, EdicaoAtual, Leitor, Assinar, Login, Conta
    components/
      Home/           # Cabecalho, BannerDestaque, GradeEdicoes (catálogo)
      UI/             # Botao, Campo — componentes compartilhados de design
      Leitor/         # Pagina, Controles, Progresso
    data/
      revista.js      # manifesto dos temas: cores, título, total de páginas
    App.jsx           # define as rotas
    main.jsx          # bootstrap + BrowserRouter
    index.css         # import do Tailwind + regras globais (prefers-reduced-motion)
```

## Decisões técnicas

### Galeria de zoom com navegação
`Leitor.jsx` monta a galeria inteira do PhotoSwipe (todos os spreads **visíveis** — respeitando `PAGINAS_GRATIS`/assinatura, senão as setas de "próxima" dariam acesso a conteúdo bloqueado) e abre já no índice do spread clicado; como o PhotoSwipe mostra setas de navegação nativamente quando há mais de um slide, isso já resolve "próxima página" sem precisar de botão customizado. `mainClass: 'pswp--tema-adulto'`/`'pswp--tema-infantil'` marca o tema no elemento raiz do PhotoSwipe, preparando terreno pra estilizações futuras por tema (hoje sem uso — cursor customizado que usaria isso foi revertido, ver `PROGRESSO.md`). `bgOpacity: 1` (fundo opaco, sem transparência). `LARGURA_PAGINA`/`ALTURA_PAGINA` (1200×1697) são hardcoded a partir do que sabemos da extração da Fase 7 — evita ter que carregar cada página só pra descobrir o tamanho antes de montar a galeria (só carrega de verdade as páginas que precisam ser compostas em canvas, ou seja, as duplas).

### Reformulação da paginação (58 páginas por lado, wormhole no meio)
Substituiu por completo o modelo antigo (26 págs. adulto / 7 infanto-juvenil, portal único compartilhado no fim da leitura — histórico em `PROGRESSO.md`) depois que o cliente entregou dois PDFs novos e completos, `reversositeADULTOS.pdf` e `reversositeINFANTOJUVENIL.pdf` (58 páginas cada — ver "Conteúdo real e extração dos PDFs" mais abaixo). Cada tema agora é uma leitura **completa e independente**: capa → 26 matérias → wormhole (4 págs.) → capa do outro lado → 26 matérias do outro lado. `TEMAS.adulto.totalPaginas`/`TEMAS.infantil.totalPaginas` = 58 e 58.

**Ordem de leitura ≠ ordem numérica bruta do PDF**: `construirOrdemLeitura(total)` (`Leitor.jsx`) monta a sequência de páginas a exibir a partir do total: 1..(meio-2), depois as 4 páginas do wormhole (meio-1..meio+2), depois a página `total` (a capa do outro lado) **adiantada** pra logo após o wormhole, depois o restante (meio+3..total-1). Ex. pra total=58: `1..27, 28,29,30,31, 58, 32..57`. Isso faz quem cruza o wormhole ser recebido pela capa do lado novo (como abrir uma revista de verdade) em vez de só encontrá-la relendo até o fim — e a leitura termina na última matéria, sem repetir a capa duas vezes.

`construirSpreads(ordem, total)` agrupa essa ordem em aberturas: as duas capas (a própria, pág. 1, e a do outro lado, pág. `total`, agora reposicionada) sempre ficam **sozinhas** — nunca lado a lado com conteúdo —, o resto é pareado 2 a 2 andando pela `ordem` (não pela sequência numérica). Isso é necessário porque, sem essa regra, o item recém-adiantado ficaria pareado por acidente com a primeira página do bloco seguinte.

**Wormhole sem rotação nem composição especial**: as 4 páginas centrais já vêm prontas do PDF exatamente como devem aparecer — inclusive as duas que ficam de cabeça pra baixo, de propósito (o design já embute o dois-lados-da-mesma-folha-física do tête-bêche). `PortalReal.jsx` (cartão hardcoded com pág. 26 adulto + pág. 7 infantil, girado via `rotate(180deg)`/canvas) e `ehSpreadDoPortal`/a rotação em `comporSpread` foram **removidos** — essas páginas hoje são spreads normais, renderizadas pelo `Pagina.jsx` de sempre.

**Portal bidirecional, aplicado ao spread normal**: `indicePortalIndo` é o índice do spread `[meio-1, meio]` (calculado achando o spread de 2 páginas cujo primeiro número é `total/2 - 1` — não hardcoded); `indicePortalVoltando = indicePortalIndo + 1`. Essas são as únicas duas viradas que exigem o botão do portal em vez da seta normal (`avancar`/`voltar` checam `naPortaDoWormholeIndo`/`naPortaDoWormholeVoltando` e saem cedo). Dois `PortalLateral` são renderizados condicionalmente: um em `indicePortalIndo` (lado do tema de origem, botão à direita) e outro em `indicePortalVoltando` (lado do tema de destino, `espelhado` à esquerda) — a mesma malha de vórtice/mist/planetas de sempre (ver "Malha do vórtice e visual do portal" abaixo), só que agora simétrica nos dois sentidos por **posição** (`indice`), não mais por um estado de rota (`entrouPeloMeio` foi removido).

**Visual troca de tema no meio da leitura, sem trocar de rota**: `cruzouPortal = indice > indicePortalIndo` decide `ladoVisualId` (`temaId` ou `outroTemaId`) — usado pra `corFundo`/`corTexto`/decoração (`FundoAdulto`/`FundoInfantil`) e pro acento visual (`corDestaque`/`titulo`) da moldura da `Pagina` (via `temaParaPagina = { ...temaVisual, tema: tema.tema }`, que troca só o estilo, nunca a pasta/PDF de origem das imagens — essa é sempre `temaId`, fixa a sessão inteira). Não existe mais navegação de rota (`navigate('/leitor/outrotema')`) no cruzamento — é só `setIndice` + a animação de sucção/entrada de sempre (`sugar-cartao`/`entrar-cartao`, `index.css`), aplicada ao container do spread normal (`spreadRef`) em vez de a um cartão dedicado. `iniciarCruzamento(rectPortal, indiceDestino)` mede a posição do spread atual contra a do botão clicado e guarda `dxSugar`/`rotSugar` — igual a antes, só que agora reutilizável nos dois sentidos (o destino passado explicitamente, em vez de sempre `indicePortal + 1`).

`entrouPeloMeio`/`inverterNavegacao` (ordem decrescente ao atravessar, `spreadsParaZoom` invertido, `posicaoVisual` espelhada no `Progresso`) foram **removidos por completo** — existiam só porque as pastas eram incompletas e compartilhavam uma única arte de portal fixa; como cada tema já é uma leitura completa e sempre andada pra frente, essa mecânica toda ficou obsoleta. `Progresso` agora recebe `indice` bruto direto.

### Correção: flash da página sozinha antes da dupla, no zoom
Sintoma reportado pelo usuário: ao navegar dentro do zoom (PhotoSwipe) pra um spread ainda não visitado, a tela mostrava rapidamente a primeira folha sozinha antes de trocar pra dupla composta. Causa: o design "lazy" do zoom (ver seção abaixo) só chama `comporSpread` quando o `change` do PhotoSwipe dispara pro slide — entre esse disparo e a composição terminar (baixar as duas imagens, desenhar no canvas, gerar o blob), o placeholder de página única (largura errada) fica visível. Corrigido com pré-composição em segundo plano: `garantirPronto(i)` em `handleAmpliar` (`Leitor.jsx`) compõe o slide atual, e um campo `compondo` no próprio item do `dataSource` evita disparar `comporSpread` duas vezes pro mesmo slide.

**Efeito colateral da primeira versão da correção**: disparar `garantirPronto` pro slide atual e pros dois vizinhos (`i-1`/`i+1`) **ao mesmo tempo** trocou o flash rápido por uma demora de ~5s — as 3 composições (6 downloads de imagem + 3 `canvas.toBlob`) competiam por conexões de rede e CPU entre si, então a que o usuário estava esperando podia ficar atrás das outras na fila. Corrigido sequenciando: `precomporVizinhos(i)` só chama `garantirPronto(i-1)`/`garantirPronto(i+1)` **depois** que `garantirPronto(i)` (o slide atual) resolve — nunca em paralelo com ele. Isso vale tanto no `change` do PhotoSwipe quanto na chamada inicial logo após `visualizador.init()` (que existe porque o `change` não dispara pro índice em que a galeria já abre). Resultado: o slide atual sempre compõe isolado, sem concorrência; a pré-composição dos vizinhos só some depois, em segundo plano.

### Leitura ampliada com PhotoSwipe
Em vez de forçar o tamanho das páginas na tela (texto denso das matérias fica ilegível em qualquer largura razoável de spread), `Pagina.jsx` aceita um `aoAmpliar(src)` opcional — quando presente, a própria imagem vira clicável (`role="button"`, acessível via teclado) e abre o PhotoSwipe em tela cheia com zoom/pan de verdade (não o zoom nativo do navegador). O PhotoSwipe é importado dinamicamente (`import('photoswipe')`) só no momento do clique — fica num chunk próprio (~17KB gzip), não pesa no carregamento inicial do Leitor. Avaliamos combinar com `react-pageflip` (efeito de virar página física) mas decidimos adiar — trocaria a navegação inteira do Leitor por um modelo de páginas diferente, risco alto pra pouco ganho agora.

### Bug de stacking context escondendo toda a decoração
Descoberto ao adicionar o universo 3D: `Capa` (Home) e o container do `Leitor` usavam `position: relative` **sem** z-index próprio, então não formavam um contexto de empilhamento isolado. Resultado: todo filho com `-z-10` (toda a decoração — estrelas, nebulosa, ilustrações, universo 3D) escapava pra trás de **tudo** na página em vez de ficar só atrás do conteúdo daquele card/container específico — incluindo atrás do próprio `background-color` do card, que fica no nível "normal" (z:auto) do contexto de empilhamento raiz da página. Ou seja, a decoração estava, na prática, invisível desde a Fase 5, só que passou despercebido até o universo 3D (mais chamativo) escancarar o problema. Corrigido com `isolate` (Tailwind) em `Capa` (`Home.jsx`) e no container raiz do `Leitor.jsx` — força um novo contexto de empilhamento local, contendo corretamente os `-z-10` dentro de cada card/página.

### Universo 3D reagindo ao mouse (Home, lado adulto)
`components/Decor/UniversoAdulto.jsx` usa **Three.js puro** (sem `@react-three/fiber`, pra manter só uma dependência nova) pra um campo de estrelas em efeito "velocidade de dobra": cada estrela é um `LineSegments` (ponta frente + rastro atrás) que acelera em direção à câmera; ao mover o mouse sobre o card do lado adulto, a velocidade aumenta (`VELOCIDADE_DOBRA`) e a câmera faz um leve parallax seguindo o cursor. Os listeners de mouse ficam no `window` (não no elemento do canvas), porque o container tem `pointer-events-none` — necessário pra cliques ainda passarem através dele e ativarem a navegação do `<Link>` da capa (senão o canvas "roubaria" o clique de entrar no leitor).

Carregado via `React.lazy()` + `Suspense` dentro de `FundoAdulto.jsx` (só quando `ilustrado=true`, ou seja, só na Home): isso separa o Three.js num chunk próprio, carregado sob demanda — o bundle principal continua ~373KB, e o chunk do Three.js (~130KB gzip) só baixa quando a Home é visitada, não pesando nas outras rotas (Leitor, Login etc.).

Isso reverte a regra original do `PLANO.md` de "SEM Three.js" — decisão explícita do usuário, que topou trocar performance/simplicidade por qualidade visual nessa parte específica.

### Ilustrações reais só na Home
`FundoAdulto` (`ilustrado`) e `FundoInfantil` (`interativo=false`) recebem ilustrações de verdade do cliente (astronauta, patch de Marte, sol+planeta, crianças com telescópio — de `C:\Users\jhfsp\Downloads\Revista Reverso\imagens`, redimensionadas e salvas em `public/decor/`) só quando usados na Home. No Leitor, o fundo continua simples (nebulosa/estrelas, blobs coloridos) — decisão do usuário pra não competir visualmente com as páginas da revista, que precisam ficar grandes e legíveis.

### Tema como dado, não como dark/light do Tailwind
Cada tema (`adulto` / `infantil`) é um objeto em `data/revista.js` com `corFundo`, `corDestaque`, `corTexto`, aplicados via `style` inline nos componentes. Não usamos o mecanismo de dark mode do Tailwind porque a dualidade real do produto não é clara/escura — é adulto/infantil (essa distinção foi um ajuste explícito pedido pelo usuário, pensando na evolução futura do produto para múltiplos temas/revistas).

### Leitor em spreads (páginas duplas)
`construirSpreads(ordem, total)` em `Leitor.jsx` gera uma lista de páginas por "abertura" a partir da ORDEM de leitura (não da sequência numérica bruta — ver seção "Reformulação da paginação" abaixo): a própria capa (pág. 1) e a capa do outro lado (pág. `total`, reposicionada logo após o wormhole) sempre ficam sozinhas; o resto é pareado 2 a 2. Isso imita a abertura física da revista e faz cada capa virar naturalmente um spread de "abertura" só dela.

### Remount forçado do Leitor por tema
`/leitor/adulto` e `/leitor/infantil` batem na mesma rota (`/leitor/:tema`) — por padrão o React Router reaproveita a mesma instância do componente ao trocar só o parâmetro, o que vazava o estado de página (`indice`) de um tema pro outro ao atravessar o portal. `App.jsx` usa um wrapper `LeitorRoute` que lê `useParams()` e passa `key={tema}` pro `Leitor`, forçando desmontagem/remontagem completa a cada troca de lado.

### Navegação centralizada
`Leitor.jsx` concentra os três modos de navegação — clique (`Controles`), teclado (`keydown` para ← →) e swipe (`touchstart`/`touchend`, threshold de 50px) — todos chamando a mesma função `irPara`, que faz o clamping dos limites do spread atual.

### Conteúdo real e extração dos PDFs
**Versão atual**: dois PDFs completos e independentes, `reversositeADULTOS.pdf` e `reversositeINFANTOJUVENIL.pdf` (58 páginas cada, um por lado), substituindo o `REVERSO11.pdf` original (44 páginas, tête-bêche única, com o lado infanto-juvenil só 7/18 páginas prontas — histórico completo desse mapeamento antigo em `PROGRESSO.md`). Cada PDF já vem na ordem física correta pra quem começa a leitura por aquela capa — nenhum precisa de página do outro para se completar. Mapeamento simples, sem intercalar pastas: `reversositeADULTOS.pdf` → `public/revista/adulto/pag-01.jpg`…`pag-58.jpg`; `reversositeINFANTOJUVENIL.pdf` → `public/revista/infantil/pag-01.jpg`…`pag-58.jpg` (ordem direta 1:1, página N do PDF = `pag-N.jpg`). `totalPaginas` em `data/revista.js` = 58 nos dois (era 26/7, assimétrico).

Extração feita sem instalar nada (mesma técnica da Fase 7): `Windows.Data.Pdf.PdfDocument` (WinRT) via PowerShell renderiza cada página pro RGB diretamente (contorna CMYK do export do InDesign), depois convertida pra JPEG qualidade 85 com `System.Drawing`, em 1200px de largura (saída real: 1200×1697, A4). Script não faz parte do repo (rodado uma vez manualmente); se o cliente mandar uma versão atualizada de qualquer um dos PDFs, repetir o processo pro lado correspondente.

`Pagina.jsx` renderiza um `<img loading="lazy">` via `caminhoPagina(tema, numero)`, `aspect-[210/297]` (A4) e `object-contain` pra nunca cortar a arte. `Leitor.jsx` pré-carrega (`new Image()`) as páginas do spread anterior/seguinte a cada troca de página.

### Malha do vórtice e visual do portal
`components/Portal/PortalLateral.jsx` é a única forma de atravessar o wormhole — um botão fixo na lateral da tela, com a malha do vórtice + mist + 6 planetas sendo sugados (emoji, sem asset próprio ainda), portado fielmente do protótipo de referência do usuário (`portal-wormhole.html`, baseado no pen "Design Wormhole" de RAFA3L/Mark Vassilevskiy). Ver "Reformulação da paginação" acima pra como e onde ele aparece hoje (dois botões, indo e voltando, por posição — não mais por rota).

- **Tremer (resistindo)**: hover ou foco no `PortalLateral` chama `aoComecarResistir`/`aoPararResistir` (props, geridos como state em `Leitor.jsx`), que aplicam a animação `resistir-puxao` (`@keyframes` em `index.css`).
- **Sucção/entrada**: clique no `PortalLateral` mede a própria posição (`getBoundingClientRect`) e chama `onAtravessar(rect)`; `Leitor.jsx` mede a posição do spread atual (`spreadRef`) e calcula `dx` (diferença entre os centros), guardando `--dx-sugar`/`--rot-sugar` que dirigem as animações `sugar-cartao`/`entrar-cartao` (`@keyframes`, `index.css`) — o spread voa em direção ao portal (real, onde o botão está de verdade) e desaparece; o spread do outro lado do wormhole entra vindo do lado oposto, usando os mesmos valores (negados via `calc()` no próprio CSS).

`components/Portal/PortalLateral.css` é **CSS puro, fora do padrão Tailwind-only do resto do site** (ver Convenções) — a matemática de `calc()` com `--sz`/`--vel` e os seletores `:nth-child` dos 6 planetas + 7 partículas de poeira cada ficariam ilegíveis e frágeis como classes utilitárias arbitrárias. As cores por tema (`--linhas`/`--glow`/`--glow-forte`/`--orb`/`--orb-luz`/`--bg`) entram via `style` inline no `PortalLateral.jsx`, reaproveitando os tokens `roxo`/`laranja` da marca pras cores principais (glow/glow-forte) — só os tons auxiliares (linhas, orb-luz) vêm direto do protótipo, sem token equivalente ainda.

### Sistema de design mínimo: tokens + Botão/Campo (refinação pós-Fase 8)
Tailwind v4 é CSS-first (sem `tailwind.config.js`) — os tokens da marca entraram via bloco `@theme` em `index.css`: `--color-roxo`/`--color-laranja`/`--color-fundo` (os mesmos hex já usados em `TEMAS` e no `PortalLateral.jsx`, agora centralizados — geram automaticamente `bg-roxo`, `text-roxo`, `border-roxo` etc.) e `--font-titulo`/`--font-corpo` (`Fraunces` + `Atkinson Hyperlegible`, o mesmo par de fontes já escolhido pelo usuário no protótipo `portal-wormhole.html`, carregadas via Google Fonts em `index.html`). `body { font-family: var(--font-corpo) }` aplica a fonte de corpo no site inteiro, incluindo o Leitor.

`components/UI/Botao.jsx`: componente polimórfico — recebe `to` e renderiza `<Link>` (react-router), senão renderiza `<button type="button">` (o `type` só muda se o caller passar explicitamente, ex. `type="submit"` no formulário de login). Três variantes: `primario` (fundo roxo + glow bicolor roxo/laranja, a assinatura visual da marca — o mesmo gesto de "dois lados, uma borda" do portal), `secundario` (contorno) e `texto` (ghost/underline, baixa ênfase). Substituiu botões/links duplicados com classes inconsistentes em `Login.jsx`, `Conta.jsx`, `Assinar.jsx`, `Cabecalho.jsx` e `BannerDestaque.jsx`.

`components/UI/Campo.jsx`: label + input com foco consistente (`focus:border-roxo`); quando `type="password"`, ganha um botão de mostrar/ocultar embutido (estado local, sem prop nova pra isso). Usado nos dois campos de `Login.jsx`.

Escopo desta rodada: só as telas "cruas" (`Home`/catálogo, `Login`, `Conta`, `Assinar`). `EdicaoAtual.jsx`, `Leitor.jsx` e `components/Portal/*` não foram tocados — decisão explícita do usuário, pra não arriscar regressão em telas já polidas visualmente. Sistema de ícones (o ☰ do `Cabecalho` continua feito de `<div>`s) e redesenho mais profundo dos cards de `GradeEdicoes` ficam como pendência pra uma próxima rodada.

### Home como catálogo/hemeroteca (refinação pós-Fase 8)
A rota `/` deixou de ser a tela dividida adulto/infanto-juvenil e virou uma página de catálogo, estrutura pedida pelo usuário com referência em páginas de arquivo de edições de revista (ex. `veja.abril.com.br/edicoes-veja`): cabeçalho + banner de destaque da edição atual + grade cronológica de edições anteriores. A tela dividida original foi movida, sem alterar sua lógica, pra `pages/EdicaoAtual.jsx` (rota `/edicao/atual`) — é aonde o CTA do banner leva. Como só existe uma edição publicada (a atual), a grade de "edições anteriores" (`components/Home/GradeEdicoes.jsx` + `data/edicoesAnteriores.js`) usa 4 edições fictícias em cards **desabilitados** (sem `<Link>`, `aria-disabled`, capa em `grayscale`, selo "Em breve") — mostra a estrutura pronta sem prometer conteúdo que não existe. As capas em si são reais (fornecidas pelo cliente, em `public/edicoes-anteriores/`): cada card mostra `capaAdulto` + `capaInfantil` lado a lado (duas `<img>` de metade da largura cada, sem gap) como um spread só, reproduzindo a ideia do tête-bêche igual ao resto do site.

`components/Home/Cabecalho.jsx` tem um botão `☰` propositalmente sem `onClick` — só reserva visualmente o lugar de um menu lateral que não foi implementado (decisão explícita do usuário: "não implemente o menu lateral abrindo, só deixe o botão"). Esse cabeçalho, o banner (`BannerDestaque.jsx`) e a grade só aparecem na Home — Leitor, Login, Conta e Assinar continuam com seus próprios links flutuantes, sem layout compartilhado (decisão explícita, pra não arriscar regressão nas telas que já funcionavam).

`BannerDestaque.jsx` reaproveita a mesma dupla de cores do portal (roxo `#7e14ff` / laranja `#fb8500`) como glow de fundo — não o efeito do wormhole em si, só a paleta, como identidade visual da marca.

Efeito colateral aceito: `Login.jsx` continua fazendo `navigate('/')` após entrar — antes caía na tela dividida, agora cai no catálogo. É consistente com "o site deve iniciar nessa página" e não foi tratado como bug.

### Auth isolado (Fase 6)
`src/auth/AuthContext.js` define o `Context`, o hook `useAuth()` e os dados mock (`USUARIO_DEMO`, chave de sessão); `src/auth/AuthProvider.jsx` implementa o componente `AuthProvider` que guarda a sessão em `sessionStorage`. Separado em dois arquivos porque misturar componente + hook no mesmo arquivo quebra o Fast Refresh do Vite (aviso do oxlint `react/only-export-components`). `entrar`/`sair`/`assinar` são as únicas operações — sem backend real. Isolar assim permite trocar por Supabase (Fase 9, ou a evolução para login/planos/biblioteca de revistas) sem tocar no resto do app: só reimplementar `AuthProvider` mantendo a mesma forma de `useAuth()`.

### Polimento (Fase 8)
`useReducedMotion()` do Framer Motion agora também controla a transição de virar página no `Leitor.jsx` (não só a `Travessia.jsx`), removendo o deslocamento horizontal e encurtando a duração quando o usuário pede menos movimento. Meta tags (descrição, Open Graph, Twitter Card, `theme-color`) adicionadas em `index.html`. Favicon trocado pelo ícone do portal (fundo dividido adulto/infantil + anéis concêntricos), substituindo o logo padrão do template Vite; `public/icons.svg` (ícones de redes sociais do template, não usados) removido.

### Paywall no Leitor
`PAGINAS_GRATIS` em `data/revista.js` define quantas páginas (de qualquer tema) ficam livres. `Leitor.jsx` calcula `bloqueado` comparando os números de página do spread atual contra esse limite e o `assinante` vindo de `useAuth()`; se bloqueado, renderiza `components/Leitor/Paywall.jsx` no lugar das páginas e some com o Portal (não dá pra atravessar o wormhole sem assinar).

## Convenções
- Nomes de domínio em português (`tema`, `pagina`, `spread`, `capa`), consistente com a linguagem do `PLANO.md`.
- **"infantil" (código) vs. "Infanto-Juvenil" (texto do site)**: por decisão do usuário, o lado antes chamado "infantil" não aparece mais com esse nome pra quem usa o site — todo texto visível (títulos, `aria-label`, alt text) usa "Infanto-Juvenil". A chave interna (`TEMAS.infantil`, rota `/leitor/infantil`, pasta `public/revista/infantil/`, componente `FundoInfantil`) continua `infantil` de propósito, pra não mexer em URL/arquivos — é só o rótulo visível que mudou.
- Sem CSS Modules / styled-components: só utilitários Tailwind, com `style` inline apenas quando o valor vem de um dado dinâmico (cor do tema). **Exceção**: `components/Portal/PortalLateral.css`, CSS puro importado direto no `.jsx` — porte fiel de um design de terceiro (protótipo `portal-wormhole.html`) com `calc()`/`:nth-child` elaborados demais pra virar classe utilitária arbitrária sem risco de erro de sintaxe.
- Sem gerenciador de estado global por enquanto — cada página guarda seu próprio estado local (`useState`). Reavaliar se Auth (Fase 6) precisar de estado compartilhado entre rotas (aí entra Context).
