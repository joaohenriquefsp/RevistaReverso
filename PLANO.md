# Revista Reverso — Site Interativo (Projeto de Jornalismo)

> Nome da revista: **Revista Reverso** (era chamada de "Tête-Bêche" nestes documentos antes — esse é só o nome da técnica de encadernação usada, dois lados de cabeça pra baixo um pro outro; o nome do produto, exibido no site, é Revista Reverso).

## Conceito
Site que apresenta uma revista impressa de dois temas sobre espaço/universo, sem contracapa:
- **Lado Adulto**: estética dark (pretos, roxos profundos, azul espacial escuro).
- **Lado Infantil**: paleta vermelho, amarelo, laranja, preto e branco — fundo claro.
- No **meio** da revista existe um **wormhole (buraco de minhoca)**: ponto de transição onde a revista "vira de cabeça para baixo" e o leitor passa de um tema ao outro.
- O site reproduz essa experiência: o usuário pode começar por qualquer capa, navegar página a página até o meio, atravessar o portal (animação de rotação 180° + crossfade de cores) e continuar no outro tema.

## Stack
- React + Vite
- Tailwind CSS
- Framer Motion (transições de página e animação do wormhole)
- SVG + CSS puro para elementos decorativos animados (estrelas, planetas, foguetes)
- SEM Three.js, SEM backend real
- Deploy: Vercel (build estático)

## Conteúdo da revista
- Páginas exportadas do InDesign como imagens (PNG/JPEG), em `/public/revista/adulto/pag-01.png ... pag-N.png` e `/public/revista/infantil/pag-01.png ...`
- Enquanto as imagens finais não chegam, usar placeholders gerados (retângulos com o número da página e a paleta do tema) para desenvolver toda a mecânica.
- Imagens com `loading="lazy"` e pré-carregamento da página seguinte/anterior.

## Estrutura de rotas
- `/` — Home: tela dividida ao meio (diagonal ou vertical). Metade superior/esquerda = capa adulta (dark), metade inferior/direita = capa infantil (clara). Hover expande levemente o lado. Clique entra no leitor daquele tema.
- `/leitor/:tema` — Leitor da revista (tema = `adulto` | `infantil`). Uma página por vez, navegação por setas, teclado (← →) e swipe. Indicador de progresso estilizado (órbita/constelação).
- `/portal` — Tela do wormhole (transição). Pode ser overlay dentro do leitor em vez de rota separada.
- `/assinar` — Página de "assinatura" (mock).
- `/login` — Login mock.
- `/conta` — Área do assinante (mock): lista de edições.

## Mecânica do leitor (tipo jogo)
1. Usuário entra por uma das capas.
2. Avança por **spreads** (páginas duplas, lado a lado, como uma revista física aberta) — a capa (página 1) e, se o total for ímpar, a última página do tema aparecem sozinhas. Cada página tem moldura/fundo temático animado (estrelas piscando no adulto; sóis/planetas nas cores vermelho-amarelo-laranja no infantil).
3. Ao chegar na última página do tema (sozinha, o meio da revista), aparece o **portal**. *(Atualizado na Fase 7/refinação: em vez do SVG genérico originalmente planejado, mostra o spread real da revista — págs. 26 adulto + 7 infantil, as duas artes do buraco negro — girando ao passar o mouse. Ver `ARQUITETURA.md`.)*
4. Ao clicar: animação — o spread gira (~1,5 volta, termina de cabeça pra baixo) e desliza pra direita até sair da tela, enquanto as cores fazem crossfade do tema atual para o outro; o leitor continua a partir do meio do outro tema. *(Atualizado: sempre desliza pra direita, nos dois sentidos — ver `ARQUITETURA.md`.)*
5. O usuário pode atravessar o portal nos dois sentidos.

## Detalhes visuais
- **Tema adulto**: fundo #0a0a12 a #1a0b2e, estrelas SVG com `animation: twinkle`, nebulosas com gradientes radiais em roxo, tipografia serifada ou display elegante.
- **Tema infantil**: fundo branco/creme, formas geométricas grandes em #e63946 (vermelho), #ffb703 (amarelo), #fb8500 (laranja) e preto, estilo colagem/cartoon, tipografia arredondada e grossa. Elementos clicáveis com microinterações (planeta que balança, estrela que gira ao clique).
- **Wormhole**: *(planejado como anéis SVG; substituído na prática pela arte real da revista — ver Mecânica do leitor acima e `ARQUITETURA.md`)*.
- Acessibilidade mínima: alt text nas páginas, navegação por teclado no leitor. *(`prefers-reduced-motion` foi removido do site inteiro por decisão explícita do usuário — reverte o que estava planejado aqui; ver `PROGRESSO.md`.)*

## Auth e assinatura (100% mock)
- `AuthContext` (React Context) com usuário demo: `demo@revista.com` / senha `1234`.
- Estado persiste em memória (ou sessionStorage) — sem backend, sem cookies reais.
- "Assinar" apenas seta `assinante: true` no contexto e libera acesso completo; sem assinatura, o leitor mostra apenas as N primeiras páginas de cada lado e bloqueia o restante com um convite para assinar.
- Deixar o código de auth isolado em um único módulo (`src/auth/`) para, se sobrar tempo, trocar por Supabase sem tocar no resto (fase bônus, não prioritária).

## Estrutura de pastas sugerida
```
src/
  auth/            # AuthContext mock (isolado para futura troca por Supabase)
  components/
    Home/          # tela dividida com as duas capas
    Leitor/        # PageViewer, controles, indicador de progresso
    Portal/        # animação do wormhole + transição de 180°
    Decor/         # Estrelas, Planetas, Formas (SVGs animados por tema)
    UI/            # botões, modais no estilo de cada tema
  data/
    revista.js     # manifesto: lista de páginas por tema, títulos, alts
  pages/           # rotas (Home, Leitor, Assinar, Login, Conta)
  styles/
```

## Fases de implementação (nesta ordem)
1. ✅ **Setup**: Vite + React + Tailwind + Framer Motion + React Router. Deploy inicial na Vercel já na fase 1 (deploy contínuo desde o começo).
2. ✅ **Home dividida**: duas capas com placeholders, hover, navegação para o leitor.
3. ✅ **Leitor**: exibição de páginas placeholder em spreads duplos, navegação (setas/teclado/swipe), progresso, lazy loading.
4. ✅ **Wormhole**: tela do portal + animação de transição 180° com troca de tema. É a peça central — reservar tempo.
5. ✅ **Decoração temática**: fundos animados, microinterações do lado infantil.
6. ✅ **Auth mock + paywall suave**: login, assinatura fake, bloqueio de páginas.
7. ✅ **Conteúdo real**: substituir placeholders pelas imagens do InDesign, ajustar proporções.
8. ✅ **Polimento**: responsivo (mobile = swipe vertical ou horizontal), `prefers-reduced-motion`, meta tags/OG image, favicon com o portal.
9. ⏸ **(Bônus, se sobrar tempo)** trocar auth mock por Supabase — **adiada**: exige criar um projeto Supabase de verdade e passar credenciais; núcleo do trabalho (fases 1-8) está completo sem ela.

> Progresso e decisões técnicas detalhadas: ver `PROGRESSO.md` e `ARQUITETURA.md`. Roteiro de testes manuais: ver `TESTES.md`.

## Regras para o desenvolvimento
- Mobile-first no leitor (provável uso em celular na apresentação).
- Nenhuma dependência pesada além das listadas.
- Imagens da revista nunca no bundle: sempre em `/public` com lazy loading.
- Commits pequenos por fase; cada fase termina com deploy funcional na Vercel.
