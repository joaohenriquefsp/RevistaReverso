import { forwardRef, useEffect } from 'react'
import { TEMAS } from '../../data/revista.js'
import Pagina from '../Leitor/Pagina.jsx'

const SENSIBILIDADE = 42 // graus máximos do tilt

function facilitarSaida(t) {
  return t * (2 - t)
}

// O cartão do meio da revista (pág. 26 adulto + pág. 7 infanto-juvenil).
// Não é clicável — a única forma de atravessar é o PortalLateral.jsx, ao
// lado. Duas coisas são controladas de fora (Leitor.jsx), via props:
// `tremendo` (o mouse/foco está no PortalLateral) e `animacao` (`'sugado'`
// quando está sendo puxado pro portal, `'entra'` quando é o cartão do tema
// novo chegando, ou `null` parado).
//
// O tilt 3D ao mouse é local: `useEffect` com `mousemove`/`mouseleave` +
// `requestAnimationFrame` (com easing), setando `--xv`/`--yv` direto no DOM
// via `style.setProperty` — não passa por state do React de propósito, é
// contínuo/de alta frequência (re-renderizar a cada frame seria desperdício).
// Portado do protótipo de referência (portal-wormhole.html).
const PortalReal = forwardRef(function PortalReal(
  { tremendo, animacao, dxSugar, rotSugar, aoTerminarAnimacao, invertida },
  ref,
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let quadro
    let facilitando = false

    function lerVar(nome) {
      return parseFloat(getComputedStyle(el).getPropertyValue(nome)) || 0
    }

    function animarFacilitado(xIni, yIni, xFim, yFim, duracao) {
      const inicio = performance.now()
      function passo(agora) {
        const progresso = Math.min((agora - inicio) / duracao, 1)
        const suavizado = facilitarSaida(progresso)
        el.style.setProperty('--xv', xIni + (xFim - xIni) * suavizado)
        el.style.setProperty('--yv', yIni + (yFim - yIni) * suavizado)
        if (progresso < 1) {
          quadro = requestAnimationFrame(passo)
        } else {
          facilitando = false
        }
      }
      facilitando = true
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(passo)
    }

    function aoMoverMouse(e) {
      if (facilitando) return
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const rotateX = (y / rect.height - 0.5) * SENSIBILIDADE
      const rotateY = (x / rect.width - 0.5) * SENSIBILIDADE
      animarFacilitado(lerVar('--xv'), lerVar('--yv'), rotateX, rotateY, 100)
    }

    function aoSairMouse() {
      animarFacilitado(lerVar('--xv'), lerVar('--yv'), 0, 0, 200)
    }

    el.addEventListener('mousemove', aoMoverMouse)
    el.addEventListener('mouseleave', aoSairMouse)
    return () => {
      el.removeEventListener('mousemove', aoMoverMouse)
      el.removeEventListener('mouseleave', aoSairMouse)
      cancelAnimationFrame(quadro)
    }
  }, [ref])

  function aoAnimar(e) {
    if (e.animationName === 'sugar-cartao' || e.animationName === 'entrar-cartao') {
      aoTerminarAnimacao(e.animationName)
    }
  }

  const classesAnimacao =
    animacao === 'sugado'
      ? 'animate-[sugar-cartao_0.5s_cubic-bezier(0.55,0,1,0.45)_forwards]'
      : animacao === 'entra'
        ? 'animate-[entrar-cartao_0.5s_cubic-bezier(0,0.55,0.45,1)_forwards]'
        : ''

  return (
    <div
      ref={ref}
      onAnimationEnd={aoAnimar}
      className={`flex items-stretch justify-center ${classesAnimacao} ${tremendo ? 'animate-[resistir-puxao_0.18s_ease-in-out_infinite]' : ''}`}
      style={{
        transformStyle: 'preserve-3d',
        // Girar o cartão inteiro (não cada Pagina isolada) troca as duas
        // metades de lado entre si e deixa cada uma de cabeça pra baixo —
        // exatamente como viraria a folha física. Só no infanto-juvenil.
        transform: `${invertida ? 'rotate(180deg) ' : ''}rotateX(calc(1deg * var(--xv, 0))) rotateY(calc(1deg * var(--yv, 0)))`,
        '--dx-sugar': dxSugar,
        '--rot-sugar': rotSugar,
      }}
    >
      <Pagina
        tema={TEMAS.adulto}
        numero={TEMAS.adulto.totalPaginas}
        total={TEMAS.adulto.totalPaginas}
        posicao="esquerda"
      />
      <Pagina
        tema={TEMAS.infantil}
        numero={TEMAS.infantil.totalPaginas}
        total={TEMAS.infantil.totalPaginas}
        posicao="direita"
      />
    </div>
  )
})

export default PortalReal
