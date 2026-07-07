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

### Ordem de leitura ao atravessar o portal (simétrica pros dois temas) — e a página 6 que nunca aparecia
Regra confirmada com o usuário (com um desenho, depois de duas rodadas erradas — ver `PROGRESSO.md`): ao atravessar o portal (não entrando pela própria capa), a travessia te deixa no wormhole (`entrarPeloMeio: true` inicia `indice` no último spread) e, a partir daí, "próxima página" anda em ordem **decrescente** de página, terminando na capa do tema em que você chegou — simétrico pros dois lados:
- Adulto→infanto-juvenil: wormhole (pág. 7) → pág. 6 → págs. 4-5 → págs. 2-3 → capa (pág. 1).
- Infanto-juvenil→adulto: wormhole (pág. 26) → págs. 24-25 → ... → págs. 2-3 → capa (pág. 1).
- Entrando por qualquer capa direto (sem atravessar): continua igual a sempre, crescente, terminando no wormhole.

Duas correções entrelaçadas pra chegar nessa versão final (mais simples que as duas tentativas anteriores, que criavam uma ordem especial só pro infanto-juvenil e ainda pulavam a capa por engano):
1. **Página 6 nunca era mostrada**: `construirSpreads(total)` agrupava páginas em pares a partir da 2; como o infanto-juvenil tem 7 páginas (ímpar), o último par natural era `[6,7]` — e esse spread final é sempre substituído pelo cartão do portal (`chegouAoFim` → `PortalReal`), então a página 6 ficava escondida em QUALQUER fluxo. Corrigido: `construirSpreads` agora sempre isola a última página como spread próprio, não só "quando sobra" em totais ímpares — pra infanto-juvenil vira `[[1],[2,3],[4,5],[6],[7]]` (5 spreads, era 4). Não muda o adulto (total par, já terminava sozinho do mesmo jeito).
2. **A inversão precisa valer pra sessão inteira, não só a primeira tela, e simétrica pros dois temas**: persistido `entrouPeloMeio` (`useState`, lido uma vez de `location.state?.entrarPeloMeio`) — não recalculado a cada spread como uma tentativa anterior fazia (que perdia a inversão ao sair do wormhole). `inverterNavegacao = entrouPeloMeio` (sem checar tema — vale pra quem atravessou, adulto ou infanto-juvenil).

Com isso, a lógica fica simples: `avancar()` faz `indice + (inverterNavegacao ? -1 : 1)`, `voltar()` o inverso — sem lista de ordem especial, sem pular nenhum spread. Os limites (`podeAvancar`/`podeVoltar`) saem de checar `indice > 0`/`indice < spreads.length - 1` trocados de posição quando invertido — no wormhole não há "anterior" (chegou por ali), na capa não há "próxima" (é o fim), sem precisar de caso especial pra cada ponta.

`irPara(destino, avancando)` recebe explicitamente se o movimento é "avançando" (em vez de inferir comparando índices brutos) — senão a animação de deslizar erraria o lado: com `inverterNavegacao`, avançar de verdade é diminuir o índice, e a página ainda precisa entrar pela direita.

**Gap conhecido**: o preload de vizinhos (`useEffect` com `spreads[indice-1]`/`spreads[indice+1]`) usa índice bruto adjacente — com `inverterNavegacao`, o vizinho relevante é o de trás (`indice-1`), então o preload de `indice+1` (que nesse caso é POR ONDE VOCÊ VEIO, não pra onde vai) é inútil, mas não quebra nada, só perde o benefício.

**Zoom (PhotoSwipe) e indicador de progresso seguem a mesma regra**: as setas nativas do PhotoSwipe só andam pra frente/trás dentro do array `dataSource` que a gente entrega — não sabem nada sobre "inverter" ou não. Em vez de ensinar o PhotoSwipe sobre essa regra, `spreadsParaZoom` (`Leitor.jsx`) entrega o array já na ordem certa: `[...spreadsVisiveis].reverse()` quando `inverterNavegacao`, senão a ordem natural. `handleAmpliar` usa esse array (não mais `spreadsVisiveis` direto) tanto pra montar o `dataSource` quanto pra achar o `indiceInicial` do spread clicado — o resto da lógica de composição/pré-carregamento (`garantirPronto`, `precomporVizinhos`) não precisou mudar nada, porque já opera em posições relativas dentro do array, que agora já vem na ordem certa.

O indicador de progresso (`Progresso.jsx`, as bolinhas) tinha o mesmo problema: ele destaca a bolinha na posição `atual` da esquerda pra direita, então com o `indice` bruto diminuindo, a bolinha acesa andava visualmente da direita pra esquerda. Corrigido calculando `posicaoVisual = inverterNavegacao ? spreads.length - 1 - indice : indice` e passando essa posição espelhada pro componente em vez do `indice` bruto — assim a bolinha acesa sempre anda pra direita conforme o usuário avança, com ou sem inversão.

### Correção: spread do portal no zoom mostrava só 1 página
O último spread de cada tema (`construirSpreads`) é estruturalmente "a última página sozinha" (26 adulto / 7 infanto-juvenil) — na tela normal, esse spread nunca é renderizado como página comum: `Leitor.jsx` troca ele por `PortalReal.jsx`, que mostra as duas artes (26 adulto + 7 infanto-juvenil) juntas. O zoom (PhotoSwipe) não sabia disso — como só existe um `<Pagina aoAmpliar>` real (nunca no `PortalReal`), o único jeito de alcançar esse slide dentro do zoom é navegando pela seta a partir de uma página anterior já ampliada; ao chegar lá, `comporSpread` tratava como qualquer página única (`spread.length === 1` → já "pronta", sem composição) e mostrava só a página do tema atual.

Corrigido com `ehSpreadDoPortal(spread)` em `Leitor.jsx`: identifica esse spread específico (`spread.length === 1 && spread[0] === tema.totalPaginas`) e faz `comporSpread` montar o par `caminhoPagina('adulto', 26)` + `caminhoPagina('infantil', 7)` (fixo, igual ao `PortalReal`) em vez das páginas do tema atual. No `dataSource` inicial de `handleAmpliar`, esse spread também passou a **não** ser marcado como `pronto`/`atualizado` de cara (mesmo tendo `length === 1`), pra entrar no mesmo fluxo de composição assíncrona das duplas. O clique dentro do zoom não dispara a travessia — só corrige a exibição; isso é uma decisão pendente pra uma próxima rodada.

### Correção: flash da página sozinha antes da dupla, no zoom
Sintoma reportado pelo usuário: ao navegar dentro do zoom (PhotoSwipe) pra um spread ainda não visitado, a tela mostrava rapidamente a primeira folha sozinha antes de trocar pra dupla composta. Causa: o design "lazy" do zoom (ver seção abaixo) só chama `comporSpread` quando o `change` do PhotoSwipe dispara pro slide — entre esse disparo e a composição terminar (baixar as duas imagens, desenhar no canvas, gerar o blob), o placeholder de página única (largura errada) fica visível. Corrigido com pré-composição em segundo plano: `garantirPronto(i)` em `handleAmpliar` (`Leitor.jsx`) compõe o slide atual, e um campo `compondo` no próprio item do `dataSource` evita disparar `comporSpread` duas vezes pro mesmo slide.

**Efeito colateral da primeira versão da correção**: disparar `garantirPronto` pro slide atual e pros dois vizinhos (`i-1`/`i+1`) **ao mesmo tempo** trocou o flash rápido por uma demora de ~5s — as 3 composições (6 downloads de imagem + 3 `canvas.toBlob`) competiam por conexões de rede e CPU entre si, então a que o usuário estava esperando podia ficar atrás das outras na fila. Corrigido sequenciando: `precomporVizinhos(i)` só chama `garantirPronto(i-1)`/`garantirPronto(i+1)` **depois** que `garantirPronto(i)` (o slide atual) resolve — nunca em paralelo com ele. Isso vale tanto no `change` do PhotoSwipe quanto na chamada inicial logo após `visualizador.init()` (que existe porque o `change` não dispara pro índice em que a galeria já abre). Resultado: o slide atual sempre compõe isolado, sem concorrência; a pré-composição dos vizinhos só some depois, em segundo plano.

### Leitura ampliada com PhotoSwipe
Em vez de forçar o tamanho das páginas na tela (texto denso das matérias fica ilegível em qualquer largura razoável de spread), `Pagina.jsx` aceita um `aoAmpliar(src)` opcional — quando presente, a própria imagem vira clicável (`role="button"`, acessível via teclado) e abre o PhotoSwipe em tela cheia com zoom/pan de verdade (não o zoom nativo do navegador). Só o `Leitor.jsx` passa essa prop (não o `PortalReal` nem a `Travessia`, que reusam `Pagina` mas não devem ser clicáveis). O PhotoSwipe é importado dinamicamente (`import('photoswipe')`) só no momento do clique — fica num chunk próprio (~17KB gzip), não pesa no carregamento inicial do Leitor. Avaliamos combinar com `react-pageflip` (efeito de virar página física) mas decidimos adiar — trocaria a navegação inteira do Leitor por um modelo de páginas diferente, risco alto pra pouco ganho agora.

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
`construirSpreads(total)` em `Leitor.jsx` gera uma lista de páginas por "abertura": a primeira página fica sozinha (capa), as demais são agrupadas aos pares, e a última fica sozinha se o total for ímpar. Isso imita a abertura física da revista e faz a página única do meio virar naturalmente o ponto de entrada do portal na Fase 4.

### Remount forçado do Leitor por tema
`/leitor/adulto` e `/leitor/infantil` batem na mesma rota (`/leitor/:tema`) — por padrão o React Router reaproveita a mesma instância do componente ao trocar só o parâmetro, o que vazava o estado de página (`indice`) de um tema pro outro ao atravessar o portal. `App.jsx` usa um wrapper `LeitorRoute` que lê `useParams()` e passa `key={tema}` pro `Leitor`, forçando desmontagem/remontagem completa a cada troca de lado.

### Navegação centralizada
`Leitor.jsx` concentra os três modos de navegação — clique (`Controles`), teclado (`keydown` para ← →) e swipe (`touchstart`/`touchend`, threshold de 50px) — todos chamando a mesma função `irPara`, que faz o clamping dos limites do spread atual.

### Conteúdo real e extração do PDF (Fase 7)
As páginas reais vêm do PDF `REVERSO11.pdf` (44 páginas, tête-bêche de verdade: página 1 = capa adulto, página 44 = capa infantil impressa de cabeça pra baixo). Mapeamento aplicado:
- **Adulto**: PDF páginas 1-26 → `public/revista/adulto/pag-01.jpg` … `pag-26.jpg` (ordem direta).
- **Infantil**: só 7 páginas têm conteúdo pronto (as páginas 33-43 do PDF estão em branco — lado ainda em produção pelo cliente). Mapeamento: PDF 44→`pag-01` (capa), 28→`pag-02`, 29→`pag-03`, 30→`pag-04`, 31→`pag-05`, 32→`pag-06`, 27→`pag-07` (arte do portal, a mesma "virada" da página 26 do adulto, mas no estilo infantil). **Atenção**: dentro da faixa 28-32 a ordem de leitura é crescente (28 antes de 29, 30 antes de 31) — confirmado comparando o texto: a página 30 termina em "fí-" e a 31 continua "sica" (física partida ao meio entre páginas). A primeira extração inverteu isso (32,31,30,29,28) e foi corrigida depois que o usuário pediu validação da ordem.
- `totalPaginas` em `data/revista.js` reflete isso: 26 (adulto) e 7 (infantil) — assimétrico de propósito, não é bug.
- Extração feita sem instalar nada: `Windows.Data.Pdf.PdfDocument` (WinRT) via PowerShell renderiza cada página pro RGB diretamente (contorna a preocupação inicial com CMYK do export do InDesign — o rasterizador do Windows já entrega RGB), depois convertida pra JPEG qualidade 85 com `System.Drawing`, em 1200px de largura. Script não faz parte do repo (rodado uma vez manualmente); se o cliente mandar uma versão atualizada do PDF, repetir o processo.
- Página real é A4 (210×297mm) — `Pagina.jsx` usa `aspect-[210/297]` (antes era um placeholder em 3:4) e `object-contain` pra nunca cortar conteúdo da arte.
- `Pagina.jsx` agora renderiza um `<img loading="lazy">` de verdade via `caminhoPagina(tema, numero)` em vez do retângulo numerado. `Leitor.jsx` pré-carrega (`new Image()`) as páginas do spread anterior/seguinte a cada troca de página.

### Portal e travessia (Fase 4 → Fase 7 com arte real → refinação: portado fielmente de portal-wormhole.html)
O spread final (`chegouAoFim`) mostra `components/Portal/PortalReal.jsx`, que junta lado a lado a página 26 do adulto (`pag-26`, o buraco negro realista) e a página 7 do infantil (`pag-07`, a mesma cena em estilo colorido/infantil), já que essas duas artes formam um spread só na revista física, independente de qual lado o leitor está lendo.

**Mecanismo atual (substituiu o clique-no-cartão + overlay fullscreen que existia antes)**: portado o mais fielmente possível do protótipo de referência do usuário (`portal-wormhole.html`, baseado no pen "Design Wormhole" de RAFA3L/Mark Vassilevskiy) — a única forma de atravessar é `components/Portal/PortalLateral.jsx`, um botão fixo na lateral da tela, com a malha do vórtice + mist + 6 planetas sendo sugados (emoji, sem asset próprio ainda). O cartão central (`PortalReal.jsx`) não é mais clicável.

**Lado do botão — espelhado por `entrouPeloMeio`, não por tema**: a primeira versão espelhava com base no `tema` (direita fixo pro adulto, esquerda fixo pro infanto-juvenil) — funcionava só pra quem começa a leitura pelo adulto. Corrigido pra ser simétrico: `PortalLateral` recebe `espelhado` como prop de fora (`Leitor.jsx`: `espelhado={entrouPeloMeio}`), em vez de calcular sozinho a partir do tema. Regra: quem está lendo a partir da **própria capa** (`entrouPeloMeio` falso) vê o wormhole à **direita** (pra ir pro outro lado); quem **chegou atravessando** (`entrouPeloMeio` verdadeiro) vê o wormhole (de volta) à **esquerda** — verdade pros dois temas, não só um. Isso faz os quatro casos baterem: adulto direto→direita, adulto atravessado (chegando do infanto-juvenil)→esquerda, infanto-juvenil direto→direita, infanto-juvenil atravessado (chegando do adulto)→esquerda.

- **Tilt 3D**: `PortalReal.jsx` tem um `useEffect` com `mousemove`/`mouseleave` no elemento raiz + `requestAnimationFrame` com easing, setando `--xv`/`--yv` via `style.setProperty` direto no DOM (não via state — é contínuo/alta frequência). Portado do protótipo, que já deixava essa orientação nos próprios comentários.
- **Tremer (resistindo)**: hover ou foco no `PortalLateral` chama `aoComecarResistir`/`aoPararResistir` (props, geridos como state em `Leitor.jsx`), que aplicam a animação `resistir-puxao` (`@keyframes` em `index.css`, usa a propriedade `translate` — não `transform` — pra não brigar com o tilt 3D, que usa `transform`).
- **Sucção**: clique no `PortalLateral` mede a própria posição (`getBoundingClientRect`) e chama `onAtravessar(rect)`; `Leitor.jsx` mede a posição do cartão (`cardRef`) e calcula `dx` (diferença entre os centros) exatamente como o protótipo, guardando `--dx-sugar`/`--rot-sugar` que dirigem a animação `sugar-cartao` (`@keyframes`, também em `index.css`) — o cartão voa em direção ao portal (real, onde o botão está de verdade) e desaparece. *(Tentativa de trocar isso por uma direção sempre-pra-direita fixa foi revertida — não era o que o usuário pediu; a direção real do botão está correta.)*
- **Troca de tema + entrada**: `onAnimationEnd` do `sugar-cartao` dispara `navigate(..., { state: { entrarPeloMeio: true } })` — o `Leitor` remonta na outra rota já com `animacaoCartao: 'entra'`, tocando `entrar-cartao` (o inverso do `sugar-cartao`). Como a página remontou (não tem mais o cartão antigo pra reaproveitar a distância medida em pixel), a direção da entrada usa uma distância fixa em `vw` com o sinal determinado pelo tema de origem (saiu do adulto → entra da esquerda; saiu do infantil → entra da direita) — o mesmo tipo de fallback que o próprio protótipo usa (`var(--dx-sugar, 70vw)` quando não há valor calculado).
- **Simplificação assumida**: a cor de fundo troca instantânea no momento do remount, não em crossfade — não há como animar isso de verdade atravessando uma navegação de rota sem um overlay persistente, e acontece com o cartão fora de tela (invisível) de qualquer forma.

`components/Portal/PortalLateral.css` é **CSS puro, fora do padrão Tailwind-only do resto do site** (ver Convenções) — a matemática de `calc()` com `--sz`/`--vel` e os seletores `:nth-child` dos 6 planetas + 7 partículas de poeira cada ficariam ilegíveis e frágeis como classes utilitárias arbitrárias. As cores por tema (`--linhas`/`--glow`/`--glow-forte`/`--orb`/`--orb-luz`/`--bg`) entram via `style` inline no `PortalLateral.jsx`, reaproveitando os tokens `roxo`/`laranja` da marca pras cores principais (glow/glow-forte) — só os tons auxiliares (linhas, orb-luz) vêm direto do protótipo, sem token equivalente ainda.

Removidos nesta refinação: `Portal.jsx` (SVG genérico de anéis, Fase 4, substituído pela arte real na Fase 7), `Travessia.jsx` (overlay fullscreen com giro de 540°/crossfade — a animação agora acontece no próprio cartão, sem overlay separado) e `Vortice.jsx` (glow decorativo atrás do cartão parado — no mecanismo novo o vórtice vive só no botão lateral, o cartão parado não tem glow próprio).

### Sistema de design mínimo: tokens + Botão/Campo (refinação pós-Fase 8)
Tailwind v4 é CSS-first (sem `tailwind.config.js`) — os tokens da marca entraram via bloco `@theme` em `index.css`: `--color-roxo`/`--color-laranja`/`--color-fundo` (os mesmos hex já usados em `TEMAS` e no `PortalLateral.jsx`, agora centralizados — geram automaticamente `bg-roxo`, `text-roxo`, `border-roxo` etc.) e `--font-titulo`/`--font-corpo` (`Fraunces` + `Atkinson Hyperlegible`, o mesmo par de fontes já escolhido pelo usuário no protótipo `portal-wormhole.html`, carregadas via Google Fonts em `index.html`). `body { font-family: var(--font-corpo) }` aplica a fonte de corpo no site inteiro, incluindo o Leitor.

`components/UI/Botao.jsx`: componente polimórfico — recebe `to` e renderiza `<Link>` (react-router), senão renderiza `<button type="button">` (o `type` só muda se o caller passar explicitamente, ex. `type="submit"` no formulário de login). Três variantes: `primario` (fundo roxo + glow bicolor roxo/laranja, a assinatura visual da marca — o mesmo gesto de "dois lados, uma borda" do portal), `secundario` (contorno) e `texto` (ghost/underline, baixa ênfase). Substituiu botões/links duplicados com classes inconsistentes em `Login.jsx`, `Conta.jsx`, `Assinar.jsx`, `Cabecalho.jsx` e `BannerDestaque.jsx`.

`components/UI/Campo.jsx`: label + input com foco consistente (`focus:border-roxo`); quando `type="password"`, ganha um botão de mostrar/ocultar embutido (estado local, sem prop nova pra isso). Usado nos dois campos de `Login.jsx`.

Escopo desta rodada: só as telas "cruas" (`Home`/catálogo, `Login`, `Conta`, `Assinar`). `EdicaoAtual.jsx`, `Leitor.jsx` e `components/Portal/*` não foram tocados — decisão explícita do usuário, pra não arriscar regressão em telas já polidas visualmente. Sistema de ícones (o ☰ do `Cabecalho` continua feito de `<div>`s) e redesenho mais profundo dos cards de `GradeEdicoes` ficam como pendência pra uma próxima rodada.

### Home como catálogo/hemeroteca (refinação pós-Fase 8)
A rota `/` deixou de ser a tela dividida adulto/infanto-juvenil e virou uma página de catálogo, estrutura pedida pelo usuário com referência em páginas de arquivo de edições de revista (ex. `veja.abril.com.br/edicoes-veja`): cabeçalho + banner de destaque da edição atual + grade cronológica de edições anteriores. A tela dividida original foi movida, sem alterar sua lógica, pra `pages/EdicaoAtual.jsx` (rota `/edicao/atual`) — é aonde o CTA do banner leva. Como só existe uma edição publicada (a atual), a grade de "edições anteriores" (`components/Home/GradeEdicoes.jsx` + `data/edicoesAnteriores.js`) usa dados fictícios em cards **desabilitados** (sem `<Link>`, `aria-disabled`, capa em `grayscale`, selo "Em breve") — mostra a estrutura pronta sem prometer conteúdo que não existe.

`components/Home/Cabecalho.jsx` tem um botão `☰` propositalmente sem `onClick` — só reserva visualmente o lugar de um menu lateral que não foi implementado (decisão explícita do usuário: "não implemente o menu lateral abrindo, só deixe o botão"). Esse cabeçalho, o banner (`BannerDestaque.jsx`) e a grade só aparecem na Home — Leitor, Login, Conta e Assinar continuam com seus próprios links flutuantes, sem layout compartilhado (decisão explícita, pra não arriscar regressão nas telas que já funcionavam).

`BannerDestaque.jsx` reaproveita a mesma dupla de cores do portal (roxo `#7e14ff` / laranja `#fb8500`) como glow de fundo — não o efeito do wormhole em si, só a paleta, como identidade visual da marca.

Efeito colateral aceito: `Login.jsx` continua fazendo `navigate('/')` após entrar — antes caía na tela dividida, agora cai no catálogo. É consistente com "o site deve iniciar nessa página" e não foi tratado como bug.

### Página invertida — só o spread do portal, não a leitura normal
Ideia física do tête-bêche: no ponto em que a revista "vira" (o meio, o spread do portal — pág. 26 adulto + pág. 7 infanto-juvenil), o spread aparece de cabeça pra baixo quando chegado pelo lado infanto-juvenil — mas as páginas normais de leitura (2 a 6, capa) continuam sempre legíveis, sem inverter. **Primeira versão desta correção invertia TODAS as páginas do infanto-juvenil e deixava o spread do portal normal — exatamente o contrário do pedido; corrigido.** A navegação (seta de "próxima") nunca muda, sempre pra direita nos dois temas — isso é só sobre a imagem do spread do portal, não sobre nenhuma lógica de navegação.

- **Onde**: só o cartão do portal (`PortalReal.jsx`), tanto na tela normal quanto no zoom — nunca nas páginas normais (`Pagina.jsx` não tem (nem precisa de) nenhuma prop de inversão).
- **Tela normal**: `PortalReal.jsx` recebe `invertida` (de `Leitor.jsx`: `temaId === 'infantil'`) e aplica `rotate(180deg)` no **container inteiro** do cartão (não em cada `Pagina` isolada) — isso é importante: como as duas `Pagina` (adulto à esquerda, infanto-juvenil à direita) e suas próprias molduras (borda/sombra de lombada) giram juntas como um corpo rígido, elas trocam de lado entre si automaticamente e cada uma fica de cabeça pra baixo, sem precisar compensar a moldura manualmente (diferente de girar uma página isolada mantida na mesma posição, que precisaria da moldura oposta pra não ficar torta). O `rotate(180deg)` entra concatenado no mesmo `transform` que já tinha o tilt 3D (`rotateX`/`rotateY` via `--xv`/`--yv`).
- **Zoom (PhotoSwipe)**: `comporSpread` (`Leitor.jsx`) aplica a mesma ideia no canvas — quando é o spread do portal e `tema.tema === 'infantil'`, faz `ctx.translate(canvas.width, canvas.height)` + `ctx.rotate(Math.PI)` **antes** de desenhar as duas imagens nas posições normais; como a transformação é do canvas inteiro (não por imagem), o resultado é o mesmo giro-como-corpo-rígido: a arte do adulto acaba do lado direito e a do infanto-juvenil do lado esquerdo, ambas de cabeça pra baixo.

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
