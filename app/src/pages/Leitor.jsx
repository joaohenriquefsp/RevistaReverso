import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import 'photoswipe/style.css'
import { caminhoPagina, PAGINAS_GRATIS, TEMAS } from '../data/revista.js'
import { useAuth } from '../auth/AuthContext.js'
import Pagina from '../components/Leitor/Pagina.jsx'
import Controles from '../components/Leitor/Controles.jsx'
import Progresso from '../components/Leitor/Progresso.jsx'
import Paywall from '../components/Leitor/Paywall.jsx'
import PortalReal from '../components/Portal/PortalReal.jsx'
import PortalLateral from '../components/Portal/PortalLateral.jsx'
import FundoAdulto from '../components/Decor/FundoAdulto.jsx'
import FundoInfantil from '../components/Decor/FundoInfantil.jsx'

// A última página é sempre um spread sozinho — não só "quando sobra" pra
// totais ímpares, como seria o padrão de parear a partir da 2. Isso importa
// porque a última página é sempre o wormhole (`ehSpreadDoPortal`, mais
// abaixo): sem essa garantia, num total ímpar (caso do infanto-juvenil, 7
// páginas) ela ficaria agrupada com a penúltima e essa penúltima nunca
// apareceria de verdade (o wormhole substitui o spread inteiro por
// `PortalReal`). Não muda nada pra totais pares (o adulto, 26 páginas, já
// termina sozinho nesse caso).
function construirSpreads(total) {
  const spreads = [[1]]
  for (let n = 2; n < total; n += 2) {
    spreads.push(n + 1 < total ? [n, n + 1] : [n])
  }
  spreads.push([total])
  return spreads
}

// Dimensão real das imagens extraídas do PDF (ver ARQUITETURA.md) — evita ter
// que carregar cada página só pra descobrir o tamanho antes de montar a galeria.
const LARGURA_PAGINA = 1200
const ALTURA_PAGINA = 1697

export default function Leitor() {
  const { tema: temaId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { autenticado, assinante } = useAuth()
  const tema = TEMAS[temaId]
  const outroTemaId = temaId === 'adulto' ? 'infantil' : 'adulto'
  const outroTema = TEMAS[outroTemaId]
  const spreads = useMemo(() => (tema ? construirSpreads(tema.totalPaginas) : []), [tema])
  // Guardado uma vez, não recalculado a cada render — precisa valer pra
  // sessão inteira de leitura (ver `inverterNavegacao` abaixo), não só na
  // primeira tela depois da travessia.
  const [entrouPeloMeio] = useState(() => Boolean(location.state?.entrarPeloMeio))
  const [indice, setIndice] = useState(() => (tema && entrouPeloMeio ? spreads.length - 1 : 0))
  const [direcao, setDirecao] = useState(1)

  // Regra simétrica pros dois temas: ao entrar atravessando o portal (não
  // pela própria capa), a travessia te deixa no wormhole (último spread) e
  // "continuar lendo" o conteúdo ainda não visto é ir DIMINUINDO o índice —
  // terminando na capa do tema em que você chegou. "Avançar" sempre entra
  // pela direita (`irPara(..., true)`), mesmo com o índice diminuindo — é
  // por isso que `irPara` recebe a direção explícita, não inferida
  // comparando os índices. Fora daqui (entrando por qualquer capa direto,
  // sem atravessar), tudo continua normal, crescente, terminando no
  // wormhole — nenhuma mudança nesse caso.
  const inverterNavegacao = entrouPeloMeio
  const touchStartX = useRef(null)

  // Cartão do portal (PortalReal.jsx): a travessia agora é só o botão lateral
  // (PortalLateral.jsx) — sem overlay full-screen, a animação acontece no
  // próprio cartão. `entrarPeloMeio` marca que acabamos de atravessar; nesse
  // caso o cartão já nasce animando "entra", vindo do lado oposto de onde
  // `outroTemaId` (o tema de onde viemos, já que só existem dois) sugou o
  // anterior — sem valor de pixel real pra reaproveitar (a página remontou
  // numa rota nova), usa uma distância fixa em vw, igual o fallback do
  // próprio protótipo de referência (`var(--dx-sugar, 70vw)`).
  const cardRef = useRef(null)
  const [animacaoCartao, setAnimacaoCartao] = useState(() => (location.state?.entrarPeloMeio ? 'entra' : null))
  const [resistindo, setResistindo] = useState(false)
  const [dxSugar, setDxSugar] = useState(outroTemaId === 'adulto' ? '90vw' : '-90vw')
  const [rotSugar, setRotSugar] = useState(outroTemaId === 'adulto' ? '35deg' : '-35deg')

  useEffect(() => {
    if (!tema) navigate('/', { replace: true })
  }, [tema, navigate])

  useEffect(() => {
    if (!tema) return
    const vizinhas = [spreads[indice - 1], spreads[indice + 1]].filter(Boolean).flat()
    vizinhas.forEach((numero) => {
      const imagem = new Image()
      imagem.src = caminhoPagina(tema.tema, numero)
    })
  }, [indice, spreads, tema])

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'ArrowRight') avancar()
      if (e.key === 'ArrowLeft') voltar()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, tema])

  if (!tema) return null

  // `avancando` diz de que lado a página nova deve entrar na animação —
  // precisa ser explícito (não inferido comparando os índices) porque, com
  // `inverterNavegacao`, avançar de verdade é diminuir o índice — a
  // comparação bruta acertaria a direção errada.
  function irPara(destino, avancando) {
    const alvo = Math.min(Math.max(destino, 0), spreads.length - 1)
    if (alvo === indice) return
    setDirecao(avancando ? 1 : -1)
    setIndice(alvo)
  }

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX
  }

  function onTouchEnd(e) {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 50) {
      if (delta < 0) avancar()
      else voltar()
    }
    touchStartX.current = null
  }

  const spreadAtual = spreads[indice]
  const chegouAoFim = indice === spreads.length - 1
  const bloqueado = !assinante && spreadAtual[0] > PAGINAS_GRATIS

  function avancar() {
    irPara(indice + (inverterNavegacao ? -1 : 1), true)
  }

  function voltar() {
    irPara(indice + (inverterNavegacao ? 1 : -1), false)
  }

  const podeAvancar = inverterNavegacao ? indice > 0 : indice < spreads.length - 1
  const podeVoltar = inverterNavegacao ? indice < spreads.length - 1 : indice > 0

  // O indicador de progresso (bolinhas) precisa acender sempre andando pra
  // direita conforme o usuário avança — com `inverterNavegacao`, o `indice`
  // bruto diminui, então a posição visual é o espelho dele.
  const posicaoVisual = inverterNavegacao ? spreads.length - 1 - indice : indice

  // Chamado pelo PortalLateral com a posição real dele na tela (a única
  // informação que ele sabe) — mede a posição do cartão aqui e calcula a
  // distância entre os dois, igual o protótipo de referência faz.
  function handleAtravessar(rectPortal) {
    if (animacaoCartao) return
    const rectCartao = cardRef.current.getBoundingClientRect()
    const dx = rectPortal.left + rectPortal.width / 2 - (rectCartao.left + rectCartao.width / 2)
    setDxSugar(`${dx}px`)
    setRotSugar(dx >= 0 ? '35deg' : '-35deg')
    setResistindo(false)
    setAnimacaoCartao('sugado')
  }

  function aoComecarResistir() {
    if (!animacaoCartao) setResistindo(true)
  }

  function aoPararResistir() {
    setResistindo(false)
  }

  // `sugar-cartao` termina com o cartão fora da tela — só então troca de
  // tema (a rota nova já nasce com `animacaoCartao: 'entra'`, ver acima).
  // `entrar-cartao` termina com o cartão de volta ao centro — some o estado.
  function aoTerminarAnimacaoCartao(nomeAnimacao) {
    if (nomeAnimacao === 'sugar-cartao') {
      navigate(`/leitor/${outroTemaId}`, { state: { entrarPeloMeio: true }, replace: true })
    } else if (nomeAnimacao === 'entrar-cartao') {
      setAnimacaoCartao(null)
    }
  }

  // Só as páginas que o usuário já pode ler entram na galeria de zoom — senão
  // as setas de "próxima" do PhotoSwipe dariam acesso a conteúdo bloqueado.
  const spreadsVisiveis = assinante ? spreads : spreads.filter((s) => s[0] <= PAGINAS_GRATIS)

  // Mesma lógica de `avancar`/`voltar`: com `inverterNavegacao`, a ordem de
  // leitura é o inverso da ordem natural do array — as setas nativas do
  // PhotoSwipe só andam pra frente/trás dentro do array que a gente entrega,
  // então basta entregar ele já na ordem certa (sem precisar ensinar o
  // PhotoSwipe sobre essa regra).
  const spreadsParaZoom = inverterNavegacao ? [...spreadsVisiveis].reverse() : spreadsVisiveis

  function carregarImagem(src) {
    return new Promise((resolve) => {
      const imagem = new Image()
      imagem.onload = () => resolve(imagem)
      imagem.src = src
    })
  }

  // O último spread de cada tema é sempre a mesma arte do portal (pág. 26 do
  // adulto + pág. 7 do infanto-juvenil, o mesmo par que o PortalReal.jsx
  // mostra na tela normal) — não é "a última página deste tema sozinha".
  function ehSpreadDoPortal(spread) {
    return spread.length === 1 && spread[0] === tema.totalPaginas
  }

  // Só o spread do portal inverte — não as páginas normais de leitura, que
  // continuam sempre legíveis nos dois temas. Quando lido pelo lado
  // infanto-juvenil, o spread do portal (as duas artes juntas,
  // adulto+infanto-juvenil) aparece de cabeça pra baixo — a ideia física do
  // tête-bêche, é o ponto em que a revista "vira". A navegação (seta de
  // "próxima") não muda em nada, sempre pra direita nos dois temas.
  async function comporSpread(spread) {
    const portal = ehSpreadDoPortal(spread)
    const srcs = portal
      ? [caminhoPagina('adulto', TEMAS.adulto.totalPaginas), caminhoPagina('infantil', TEMAS.infantil.totalPaginas)]
      : spread.map((numero) => caminhoPagina(tema.tema, numero))

    if (srcs.length === 1) {
      return { src: srcs[0], width: LARGURA_PAGINA, height: ALTURA_PAGINA }
    }

    const imagens = await Promise.all(srcs.map(carregarImagem))
    const canvas = document.createElement('canvas')
    canvas.width = LARGURA_PAGINA * imagens.length
    canvas.height = ALTURA_PAGINA
    const ctx = canvas.getContext('2d')

    // Gira o spread INTEIRO 180° (não cada folha isolada): assim as duas
    // metades trocam de lado entre si e cada uma fica de cabeça pra baixo,
    // exatamente como viraria a folha física.
    const inverterPortal = portal && tema.tema === 'infantil'
    if (inverterPortal) {
      ctx.save()
      ctx.translate(canvas.width, canvas.height)
      ctx.rotate(Math.PI)
    }
    imagens.forEach((img, i) => ctx.drawImage(img, i * LARGURA_PAGINA, 0, LARGURA_PAGINA, ALTURA_PAGINA))
    if (inverterPortal) ctx.restore()

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    return { src: URL.createObjectURL(blob), width: canvas.width, height: ALTURA_PAGINA, montado: true }
  }

  async function handleAmpliar(spreadClicado) {
    const indiceInicial = spreadsParaZoom.indexOf(spreadClicado)

    // Placeholder de cada slide: se for dupla, mostra só a primeira folha (já
    // conhecida, sem esperar nada) até ser substituída pela versão juntada.
    // `atualizado` rastreia se o conteúdo CORRETO já foi de fato empurrado pra
    // tela (via refreshSlideContent) — separado de `pronto` (dado composto),
    // porque a composição pode terminar enquanto o usuário está em outro
    // slide, e nesse caso o refresh precisa ficar pendente pra próxima vez
    // que ele voltar aqui, em vez de nunca mais acontecer.
    const dataSource = spreadsParaZoom.map((spread) => {
      // O spread do portal também "conta" como página única aqui, mas não
      // está pronto — precisa ser composto com a arte dos dois temas (e,
      // no infanto-juvenil, invertida — ver comporSpread).
      const jaCorreto = spread.length === 1 && !ehSpreadDoPortal(spread)
      return {
        spread,
        pronto: jaCorreto,
        atualizado: jaCorreto,
        src: caminhoPagina(tema.tema, spread[0]),
        width: LARGURA_PAGINA,
        height: ALTURA_PAGINA,
      }
    })

    const slideInicial = await comporSpread(spreadClicado)
    Object.assign(dataSource[indiceInicial], slideInicial, { pronto: true, atualizado: true })

    const { default: PhotoSwipe } = await import('photoswipe')
    const visualizador = new PhotoSwipe({
      dataSource,
      index: indiceInicial,
      mainClass: temaId === 'adulto' ? 'pswp--tema-adulto' : 'pswp--tema-infantil',
      showHideAnimationType: 'zoom',
      bgOpacity: 1,
      wheelToZoom: true,
    })

    // Compõe o slide `i` se ainda não estiver pronto e devolve a MESMA Promise
    // pra qualquer chamada concorrente (guardada em `item.promessa`) — assim,
    // não importa quantas vezes `garantirPronto` seja chamado pro mesmo índice
    // enquanto ele ainda está compondo, todo mundo espera o resultado real em
    // vez de "furar a fila" achando que já terminou.
    function garantirPronto(i) {
      const item = dataSource[i]
      if (!item) return Promise.resolve()
      if (item.pronto) return Promise.resolve()
      if (item.promessa) return item.promessa
      item.promessa = comporSpread(item.spread).then((slide) => {
        Object.assign(item, slide, { pronto: true })
      })
      return item.promessa
    }

    // Pré-compõe os vizinhos só DEPOIS que o slide atual termina — nunca ao
    // mesmo tempo, pra não competir por rede/CPU com o que o usuário está
    // esperando ver.
    function precomporVizinhos(i) {
      garantirPronto(i - 1).then(() => garantirPronto(i + 1))
    }

    // O PhotoSwipe dispara 'change' também pro slide com que a galeria já
    // abre (confirmado no código-fonte da lib) — não precisa (e não deve)
    // disparar isso de novo manualmente depois do init, senão duplica.
    visualizador.on('change', () => {
      const i = visualizador.currIndex
      const item = dataSource[i]
      garantirPronto(i).then(() => {
        // Só atualiza a tela na primeira vez que o slide fica correto — evita
        // recarregar o conteúdo de novo a cada visita a um slide já certo,
        // mas garante que, se a composição terminou enquanto o usuário estava
        // em outro lugar, o refresh pendente aconteça agora que ele voltou.
        if (visualizador.currIndex === i && !item.atualizado) {
          item.atualizado = true
          visualizador.refreshSlideContent(i)
        }
      })
      precomporVizinhos(i)
    })

    visualizador.on('destroy', () => {
      dataSource.forEach((item) => {
        if (item.montado) URL.revokeObjectURL(item.src)
      })
    })

    visualizador.init()
  }

  return (
    <div
      className="isolate relative flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden px-4 py-8"
      style={{ backgroundColor: tema.corFundo, color: tema.corTexto }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {temaId === 'adulto' ? <FundoAdulto universo3d universoInterativo={false} /> : <FundoInfantil />}

      <Link to="/" className="absolute top-4 left-4 text-sm opacity-60 transition hover:opacity-100">
        ← Voltar
      </Link>

      <Link
        to={autenticado ? '/conta' : '/login'}
        className="absolute top-4 right-4 text-sm opacity-60 transition hover:opacity-100"
      >
        {autenticado ? 'Minha conta' : 'Entrar'}
      </Link>

      {chegouAoFim && !bloqueado && (
        <PortalLateral
          tema={temaId}
          corFundo={tema.corFundo}
          rotulo={`Ir para o ${outroTema.titulo}`}
          espelhado={entrouPeloMeio}
          onAtravessar={handleAtravessar}
          aoComecarResistir={aoComecarResistir}
          aoPararResistir={aoPararResistir}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={indice}
          className="flex items-stretch justify-center"
          initial={{ opacity: 0, x: direcao * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direcao * 24 }}
          transition={{ duration: 0.25 }}
        >
          {bloqueado ? (
            <Paywall corDestaque={tema.corDestaque} />
          ) : chegouAoFim ? (
            <PortalReal
              ref={cardRef}
              tremendo={resistindo}
              animacao={animacaoCartao}
              dxSugar={dxSugar}
              rotSugar={rotSugar}
              aoTerminarAnimacao={aoTerminarAnimacaoCartao}
              invertida={temaId === 'infantil'}
            />
          ) : (
            spreadAtual.map((numero, i) => (
              <Pagina
                key={numero}
                tema={tema}
                numero={numero}
                total={tema.totalPaginas}
                posicao={spreadAtual.length === 1 ? 'unica' : i === 0 ? 'esquerda' : 'direita'}
                aoAmpliar={() => handleAmpliar(spreadAtual)}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>

      <Controles onAnterior={voltar} onProximo={avancar} podeAnterior={podeVoltar} podeProximo={podeAvancar} />

      <Progresso total={spreads.length} atual={posicaoVisual} corDestaque={tema.corDestaque} />

      {chegouAoFim && !animacaoCartao && !bloqueado && (
        <p className="text-sm opacity-60">Passe o mouse no portal ao lado e clique pra atravessar.</p>
      )}
    </div>
  )
}
