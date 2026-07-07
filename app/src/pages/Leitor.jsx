import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import 'photoswipe/style.css'
import { caminhoPagina, PAGINAS_GRATIS, TEMAS } from '../data/revista.js'
import { useAuth } from '../auth/AuthContext.js'
import Pagina from '../components/Leitor/Pagina.jsx'
import Controles from '../components/Leitor/Controles.jsx'
import Progresso from '../components/Leitor/Progresso.jsx'
import Paywall from '../components/Leitor/Paywall.jsx'
import PortalLateral from '../components/Portal/PortalLateral.jsx'
import FundoAdulto from '../components/Decor/FundoAdulto.jsx'
import FundoInfantil from '../components/Decor/FundoInfantil.jsx'

// Ordem de leitura de um tema completo (58 páginas do PDF de origem), com UM
// ajuste em relação à ordem bruta do PDF: a capa do OUTRO lado (a última
// página do PDF) é adiantada pra logo depois do wormhole, em vez de aparecer
// só no fim — assim quem cruza já é recebido pela capa do lado novo, como
// abrir uma revista de verdade, e a leitura termina na última matéria (sem
// repetir a capa duas vezes). Ex. (total=58): 1..27, 28,29,30,31 (wormhole),
// 58 (capa adiantada), 32..57.
function construirOrdemLeitura(total) {
  const meio = total / 2
  const ordem = []
  for (let n = 1; n <= meio - 2; n += 1) ordem.push(n)
  ordem.push(meio - 1, meio, meio + 1, meio + 2)
  ordem.push(total)
  for (let n = meio + 3; n <= total - 1; n += 1) ordem.push(n)
  return ordem
}

// Agrupa a ordem de leitura em spreads (aberturas duplas). As duas capas (a
// própria, no início, e a do outro lado, logo após o wormhole) sempre ficam
// sozinhas — nunca lado a lado com uma página de conteúdo — o resto é
// pareado normalmente 2 a 2.
function construirSpreads(ordem, total) {
  const solo = new Set([1, total])
  const spreads = []
  let i = 0
  while (i < ordem.length) {
    if (solo.has(ordem[i]) || i + 1 >= ordem.length || solo.has(ordem[i + 1])) {
      spreads.push([ordem[i]])
      i += 1
    } else {
      spreads.push([ordem[i], ordem[i + 1]])
      i += 2
    }
  }
  return spreads
}

// Dimensão real das imagens extraídas dos PDFs (ver ARQUITETURA.md) — evita
// ter que carregar cada página só pra descobrir o tamanho antes de montar a
// galeria.
const LARGURA_PAGINA = 1200
const ALTURA_PAGINA = 1697

export default function Leitor() {
  const { tema: temaId } = useParams()
  const navigate = useNavigate()
  const { autenticado, assinante } = useAuth()
  const tema = TEMAS[temaId]
  const outroTemaId = temaId === 'adulto' ? 'infantil' : 'adulto'
  const outroTema = TEMAS[outroTemaId]
  const spreads = useMemo(
    () => (tema ? construirSpreads(construirOrdemLeitura(tema.totalPaginas), tema.totalPaginas) : []),
    [tema],
  )

  // Cada tema agora é uma leitura completa e independente (58 páginas do PDF
  // correspondente, capa a capa) — o wormhole fica no meio, não mais no fim.
  // As 4 páginas centrais (pág. total/2-1 .. total/2+2) já vêm prontas do PDF
  // como imagens comuns (inclusive as de cabeça pra baixo, de propósito) —
  // não precisa compor nem girar nada em código. As duas viradas ao redor do
  // wormhole (indo e voltando) são as únicas que exigem o botão do portal em
  // vez da seta normal, com a mesma animação de sucção/entrada de sempre.
  const indicePortalIndo = useMemo(
    () => spreads.findIndex((s) => s.length === 2 && s[0] === tema.totalPaginas / 2 - 1),
    [spreads, tema],
  )
  const indicePortalVoltando = indicePortalIndo + 1
  const [indice, setIndice] = useState(0)
  const [direcao, setDirecao] = useState(1)
  const touchStartX = useRef(null)

  // Depois de cruzar o meio (índice > indicePortalIndo), o visual (fundo,
  // cores, decoração) passa a ser o do outro tema — mesmo que as imagens
  // continuem vindo da MESMA pasta/PDF de origem (`temaId`, nunca muda).
  // `ladoVisual` só controla estilo; `tema.tema` (a pasta) é sempre `temaId`.
  const cruzouPortal = indice > indicePortalIndo
  const ladoVisualId = cruzouPortal ? outroTemaId : temaId
  const temaVisual = TEMAS[ladoVisualId]

  // Animação de atravessar o portal: reaproveita a mesma sucção/entrada de
  // sempre, só que agora aplicada ao spread normal (duas `Pagina`), não a um
  // cartão hardcoded — a virada 28→29→30→31 já é a arte real dos dois lados.
  const spreadRef = useRef(null)
  const [animacaoCruzamento, setAnimacaoCruzamento] = useState(null) // null | 'sugado' | 'entra'
  const [indiceDestinoCruzamento, setIndiceDestinoCruzamento] = useState(null)
  const [resistindo, setResistindo] = useState(false)
  const [dxSugar, setDxSugar] = useState('90vw')
  const [rotSugar, setRotSugar] = useState('35deg')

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
  const bloqueado = !assinante && spreadAtual[0] > PAGINAS_GRATIS
  const naPortaDoWormholeIndo = indice === indicePortalIndo
  const naPortaDoWormholeVoltando = indice === indicePortalVoltando

  // As duas viradas ao redor do wormhole (indo pro outro lado e voltando)
  // exigem o botão do portal em vez da seta normal — todas as outras são
  // navegação comum.
  function avancar() {
    if (naPortaDoWormholeIndo || animacaoCruzamento) return
    irPara(indice + 1, true)
  }

  function voltar() {
    if (naPortaDoWormholeVoltando || animacaoCruzamento) return
    irPara(indice - 1, false)
  }

  const podeAvancar = indice < spreads.length - 1 && !naPortaDoWormholeIndo
  const podeVoltar = indice > 0 && !naPortaDoWormholeVoltando

  // Chamado pelo PortalLateral (dos dois lados: indo ou voltando) com a
  // posição real dele na tela — mede a posição do spread atual aqui e
  // calcula a distância entre os dois, igual o protótipo de referência faz.
  function iniciarCruzamento(rectPortal, indiceDestino) {
    const rectSpread = spreadRef.current.getBoundingClientRect()
    const dx = rectPortal.left + rectPortal.width / 2 - (rectSpread.left + rectSpread.width / 2)
    setDxSugar(`${dx}px`)
    setRotSugar(dx >= 0 ? '35deg' : '-35deg')
    setResistindo(false)
    setIndiceDestinoCruzamento(indiceDestino)
    setAnimacaoCruzamento('sugado')
  }

  function handleAtravessarIndo(rectPortal) {
    if (animacaoCruzamento || !naPortaDoWormholeIndo) return
    iniciarCruzamento(rectPortal, indicePortalVoltando)
  }

  function handleAtravessarVoltando(rectPortal) {
    if (animacaoCruzamento || !naPortaDoWormholeVoltando) return
    iniciarCruzamento(rectPortal, indicePortalIndo)
  }

  function aoComecarResistir() {
    if (!animacaoCruzamento) setResistindo(true)
  }

  function aoPararResistir() {
    setResistindo(false)
  }

  // `sugar-cartao` termina com o spread fora da tela — só então avança de
  // verdade pro outro lado do wormhole (já com o visual do outro tema).
  // `entrar-cartao` termina com o spread novo de volta ao centro — some o
  // estado da animação.
  function aoTerminarAnimacaoCruzamento(nomeAnimacao) {
    if (nomeAnimacao === 'sugar-cartao') {
      setDirecao(indiceDestinoCruzamento > indice ? 1 : -1)
      setIndice(indiceDestinoCruzamento)
      setAnimacaoCruzamento('entra')
    } else if (nomeAnimacao === 'entrar-cartao') {
      setAnimacaoCruzamento(null)
    }
  }

  // Só as páginas que o usuário já pode ler entram na galeria de zoom — senão
  // as setas de "próxima" do PhotoSwipe dariam acesso a conteúdo bloqueado.
  const spreadsVisiveis = assinante ? spreads : spreads.filter((s) => s[0] <= PAGINAS_GRATIS)

  function carregarImagem(src) {
    return new Promise((resolve) => {
      const imagem = new Image()
      imagem.onload = () => resolve(imagem)
      imagem.src = src
    })
  }

  async function comporSpread(spread) {
    const srcs = spread.map((numero) => caminhoPagina(tema.tema, numero))

    if (srcs.length === 1) {
      return { src: srcs[0], width: LARGURA_PAGINA, height: ALTURA_PAGINA }
    }

    const imagens = await Promise.all(srcs.map(carregarImagem))
    const canvas = document.createElement('canvas')
    canvas.width = LARGURA_PAGINA * imagens.length
    canvas.height = ALTURA_PAGINA
    const ctx = canvas.getContext('2d')
    imagens.forEach((img, i) => ctx.drawImage(img, i * LARGURA_PAGINA, 0, LARGURA_PAGINA, ALTURA_PAGINA))

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    return { src: URL.createObjectURL(blob), width: canvas.width, height: ALTURA_PAGINA, montado: true }
  }

  async function handleAmpliar(spreadClicado) {
    const indiceInicial = spreadsVisiveis.indexOf(spreadClicado)

    // Placeholder de cada slide: se for dupla, mostra só a primeira folha (já
    // conhecida, sem esperar nada) até ser substituída pela versão juntada.
    // `atualizado` rastreia se o conteúdo CORRETO já foi de fato empurrado pra
    // tela (via refreshSlideContent) — separado de `pronto` (dado composto),
    // porque a composição pode terminar enquanto o usuário está em outro
    // slide, e nesse caso o refresh precisa ficar pendente pra próxima vez
    // que ele voltar aqui, em vez de nunca mais acontecer.
    const dataSource = spreadsVisiveis.map((spread) => {
      const jaCorreto = spread.length === 1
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

  // `tema.tema` (a pasta/PDF de origem) nunca muda — só o acento visual
  // (corDestaque/título usados pra moldura e alt text) acompanha o lado em
  // que a página realmente está, depois de cruzar o meio.
  const temaParaPagina = { ...temaVisual, tema: tema.tema }

  return (
    <div
      className="isolate relative flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden px-4 py-8"
      style={{ backgroundColor: temaVisual.corFundo, color: temaVisual.corTexto }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {ladoVisualId === 'adulto' ? <FundoAdulto universo3d universoInterativo={false} /> : <FundoInfantil />}

      <Link to="/" className="absolute top-4 left-4 text-sm opacity-60 transition hover:opacity-100">
        ← Voltar
      </Link>

      <Link
        to={autenticado ? '/conta' : '/login'}
        className="absolute top-4 right-4 text-sm opacity-60 transition hover:opacity-100"
      >
        {autenticado ? 'Minha conta' : 'Entrar'}
      </Link>

      {naPortaDoWormholeIndo && !bloqueado && !animacaoCruzamento && (
        <PortalLateral
          tema={temaId}
          corFundo={tema.corFundo}
          rotulo={`Ir para o ${outroTema.titulo}`}
          onAtravessar={handleAtravessarIndo}
          aoComecarResistir={aoComecarResistir}
          aoPararResistir={aoPararResistir}
        />
      )}

      {naPortaDoWormholeVoltando && !bloqueado && !animacaoCruzamento && (
        <PortalLateral
          tema={outroTemaId}
          corFundo={outroTema.corFundo}
          rotulo={`Voltar para o ${tema.titulo}`}
          espelhado
          onAtravessar={handleAtravessarVoltando}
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
            <Paywall corDestaque={temaVisual.corDestaque} />
          ) : (
            <div
              ref={spreadRef}
              onAnimationEnd={(e) => aoTerminarAnimacaoCruzamento(e.animationName)}
              className={`flex items-stretch justify-center ${
                animacaoCruzamento === 'sugado'
                  ? 'animate-[sugar-cartao_0.5s_cubic-bezier(0.55,0,1,0.45)_forwards]'
                  : animacaoCruzamento === 'entra'
                    ? 'animate-[entrar-cartao_0.5s_cubic-bezier(0,0.55,0.45,1)_forwards]'
                    : ''
              } ${resistindo ? 'animate-[resistir-puxao_0.18s_ease-in-out_infinite]' : ''}`}
              style={{ '--dx-sugar': dxSugar, '--rot-sugar': rotSugar }}
            >
              {spreadAtual.map((numero, i) => (
                <Pagina
                  key={numero}
                  tema={temaParaPagina}
                  numero={numero}
                  total={tema.totalPaginas}
                  posicao={spreadAtual.length === 1 ? 'unica' : i === 0 ? 'esquerda' : 'direita'}
                  aoAmpliar={() => handleAmpliar(spreadAtual)}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <Controles onAnterior={voltar} onProximo={avancar} podeAnterior={podeVoltar} podeProximo={podeAvancar} />

      <Progresso total={spreads.length} atual={indice} corDestaque={temaVisual.corDestaque} />

      {(naPortaDoWormholeIndo || naPortaDoWormholeVoltando) && !bloqueado && !animacaoCruzamento && (
        <p className="text-sm opacity-60">Passe o mouse no portal ao lado e clique pra atravessar.</p>
      )}
    </div>
  )
}
