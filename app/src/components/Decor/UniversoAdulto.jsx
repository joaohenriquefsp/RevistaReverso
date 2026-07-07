import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const QUANTIDADE_ESTRELAS = 500
const PROFUNDIDADE = 1000
const VELOCIDADE_NORMAL = 1.2
const VELOCIDADE_DOBRA = 8

// Ponto do WebGL é sempre um quadrado por padrão — essa textura com fade radial
// (gerada em canvas, sem precisar de arquivo externo) faz virar um pontinho redondo.
function criarTexturaEstrela() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  const gradiente = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradiente.addColorStop(0, 'rgba(255,255,255,1)')
  gradiente.addColorStop(0.4, 'rgba(255,255,255,0.7)')
  gradiente.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradiente
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

export default function UniversoAdulto({ interativo = true }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return undefined
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, PROFUNDIDADE)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Cada estrela tem um rastro (linha, ponta frente + ponta atrás) e um ponto
    // brilhante na ponta frente — o ponto garante que dá pra ver mesmo em GPUs
    // que ignoram a espessura de linhas do WebGL (limitação conhecida).
    const posicoesRastro = new Float32Array(QUANTIDADE_ESTRELAS * 6)
    const posicoesPonto = new Float32Array(QUANTIDADE_ESTRELAS * 3)
    const fatoresVelocidade = new Float32Array(QUANTIDADE_ESTRELAS)

    function reiniciarEstrela(i) {
      const x = (Math.random() - 0.5) * 700
      const y = (Math.random() - 0.5) * 700
      const z = -Math.random() * PROFUNDIDADE
      const idx = i * 6
      posicoesRastro[idx] = x
      posicoesRastro[idx + 1] = y
      posicoesRastro[idx + 2] = z
      posicoesRastro[idx + 3] = x
      posicoesRastro[idx + 4] = y
      posicoesRastro[idx + 5] = z - 2
      fatoresVelocidade[i] = 0.6 + Math.random() * 0.8
    }

    for (let i = 0; i < QUANTIDADE_ESTRELAS; i++) reiniciarEstrela(i)

    const geometriaRastro = new THREE.BufferGeometry()
    geometriaRastro.setAttribute('position', new THREE.BufferAttribute(posicoesRastro, 3))
    const materialRastro = new THREE.LineBasicMaterial({ color: 0xb794ff, transparent: true, opacity: 0.6 })
    scene.add(new THREE.LineSegments(geometriaRastro, materialRastro))

    const texturaEstrela = criarTexturaEstrela()
    const geometriaPontos = new THREE.BufferGeometry()
    geometriaPontos.setAttribute('position', new THREE.BufferAttribute(posicoesPonto, 3))
    const materialPontos = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.8,
      sizeAttenuation: true,
      map: texturaEstrela,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(geometriaPontos, materialPontos))

    let velocidadeAlvo = VELOCIDADE_NORMAL
    let velocidadeAtual = VELOCIDADE_NORMAL
    let miraX = 0
    let miraY = 0

    function aoMoverMouse(e) {
      const rect = container.getBoundingClientRect()
      const dentro = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom
      velocidadeAlvo = dentro ? VELOCIDADE_DOBRA : VELOCIDADE_NORMAL
      if (dentro) {
        miraX = ((e.clientX - rect.left) / rect.width) * 2 - 1
        miraY = ((e.clientY - rect.top) / rect.height) * 2 - 1
      }
    }
    // No Leitor (`interativo=false`) o campo fica sempre calmo, sem acelerar nem
    // fazer parallax com o mouse — só na Home a "velocidade de dobra" reage ao hover.
    if (interativo) window.addEventListener('mousemove', aoMoverMouse)

    function redimensionar() {
      const { clientWidth, clientHeight } = container
      if (!clientWidth || !clientHeight) return
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
    }
    redimensionar()

    // O card da Home cresce um pouco ao passar o mouse (transição de 500ms), o
    // que dispara o ResizeObserver várias vezes seguidas — sem o debounce, cada
    // disparo redimensiona o canvas do zero e as estrelas "somem" no meio disso.
    let resizeTimeout
    function aoRedimensionarObservado() {
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(redimensionar, 150)
    }
    const observador = new ResizeObserver(aoRedimensionarObservado)
    observador.observe(container)

    let ativo = true
    function animar() {
      if (!ativo) return
      requestAnimationFrame(animar)

      velocidadeAtual += (velocidadeAlvo - velocidadeAtual) * 0.06

      const rastro = geometriaRastro.attributes.position.array
      const pontos = geometriaPontos.attributes.position.array
      for (let i = 0; i < QUANTIDADE_ESTRELAS; i++) {
        const idx = i * 6
        const passo = velocidadeAtual * fatoresVelocidade[i]
        rastro[idx + 2] += passo
        rastro[idx + 5] = rastro[idx + 2] - (2 + velocidadeAtual * 3)
        if (rastro[idx + 2] > 2) reiniciarEstrela(i)

        pontos[i * 3] = rastro[idx]
        pontos[i * 3 + 1] = rastro[idx + 1]
        pontos[i * 3 + 2] = rastro[idx + 2]
      }
      geometriaRastro.attributes.position.needsUpdate = true
      geometriaPontos.attributes.position.needsUpdate = true

      camera.rotation.y += (miraX * 0.2 - camera.rotation.y) * 0.05
      camera.rotation.x += (-miraY * 0.2 - camera.rotation.x) * 0.05

      renderer.render(scene, camera)
    }
    animar()

    return () => {
      ativo = false
      clearTimeout(resizeTimeout)
      observador.disconnect()
      if (interativo) window.removeEventListener('mousemove', aoMoverMouse)
      container.removeChild(renderer.domElement)
      geometriaRastro.dispose()
      materialRastro.dispose()
      geometriaPontos.dispose()
      materialPontos.dispose()
      texturaEstrela.dispose()
      renderer.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={containerRef} className="absolute inset-0" />
}
