import './PortalLateral.css'

const MALHA_VIEWBOX = '0 0 501 297.81'

// Malha do espaço-tempo — SVG copiado literalmente do protótipo de referência
// (portal-wormhole.html, baseado no pen "Design Wormhole" de RAFA3L/Mark
// Vassilevskiy), cores via currentColor.
function MalhaVortice() {
  return (
    <svg viewBox={MALHA_VIEWBOX} aria-hidden="true">
      <ellipse cx="251.32" cy="130.01" rx="248.36" ry="125.82" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10, strokeWidth: 2 }} />
      <ellipse cx="251.73" cy="150.5" rx="160.66" ry="81.39" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10, strokeWidth: 1.6 }} />
      <ellipse cx="251.43" cy="186.57" rx="107.6" ry="54.51" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m123.45,22.63c52.05,62.7,97.93,131.45,114.34,213.52.41,2.05,1.23,5.33,1.23,5.33,4.92,18.85,7.79,35.66,10.88,54.9" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m248.86,4.6c2.05,97.95,6.15,194.67,9.31,291.95" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m35.75,67.71c6.15,2.05,11.89,5.33,17.62,8.61,21.31,13.11,40.16,24.59,59.84,40.16,33.61,26.23,56.97,49.59,82.38,84.02,2.46,3.28,6.97,10.25,8.61,13.52,18.03,26.23,31.15,52.46,37.22,82.46" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m5.42,127.55c19.35,2.86,38.36,7.77,56.78,14.33,18.57,6.62,36.53,14.92,53.8,24.41,17.83,9.79,34.96,20.69,50.32,34.09,13.95,12.16,26.41,26.36,36.86,41.65,10.26,14.99,18.58,31.3,24.51,48.48.74,2.15,1.45,4.31,2.11,6.49" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m33.29,190.66c47.95-12.7,102.05-4.51,143.85,27.46,27.05,20.49,45.9,47.54,56.53,78.63" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m137.39,241.48c11.89-12.7,29.1-22.54,46.31-19.26,36.07,5.74,50.82,43.44,61.11,73.93" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m458.7,61.16c-46.31,23.36-84.84,58.61-119.26,98.77-10.66,13.11-18.85,25.41-27.05,39.34-17.21,31.15-31.15,63.11-36.91,98.23" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m495.58,115.25c-42.21,8.61-80.74,25.82-117.62,52.05-31.97,22.13-58.2,46.72-75.41,81.15-.82.82-2.05,3.69-2.87,4.51-8.2,14.75-13.52,28.28-18.2,44.71" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m479.19,180.01c-18.21-1.09-36.54-.34-54.6,2.23-18.1,2.57-35.95,6.98-53.15,13.19-17.54,6.34-34.66,14.39-49.94,25.16-12.74,8.98-24.38,19.6-34.01,31.88-9.22,11.75-16.53,25.03-21.02,39.3-.57,1.8-1.09,3.61-1.56,5.44" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m384.93,236.57c-14.34-13.52-34.84-25-55.33-16.8-31.97,13.11-50,45.9-60.17,77.81" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <path d="m378.37,21.81c-33.2,38.93-57.79,84.02-77.46,131.56-18.85,45.9-31.15,94.26-36.16,143.74" style={{ fill: 'none', stroke: 'currentColor', strokeMiterlimit: 10 }} />
      <circle cx="3.37" cy="127.14" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="36.16" cy="67.3" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="33.7" cy="191.07" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="136.16" cy="242.71" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="384.52" cy="236.16" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="479.6" cy="180.42" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="497.63" cy="114.84" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="459.11" cy="60.75" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="377.96" cy="22.22" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="249.27" cy="3.37" r="2.87" style={{ fill: 'currentColor' }} />
      <circle cx="123.04" cy="22.22" r="2.87" style={{ fill: 'currentColor' }} />
    </svg>
  )
}

const PONTOS = Array.from({ length: 7 })

function Orb({ icone, aneis }) {
  return (
    <div className={`pw-orb${aneis ? ' pw-aneis' : ''}`}>
      <span className="pw-icone">{icone}</span>
      {PONTOS.map((_, i) => (
        <div key={i} className="pw-dot" />
      ))}
    </div>
  )
}

// Cores por tema — a mesma ideia do antigo Vortice.jsx, mas com a paleta
// completa do protótipo (linhas/glow/glow-forte/orb/orb-luz), não só duas
// cores. `glow`/`glow-forte` reaproveitam os tokens da marca (roxo/laranja);
// os tons auxiliares (linhas, orb-luz) vêm do próprio protótipo.
const CORES = {
  adulto: {
    linhas: '#cbb8ff',
    glow: 'var(--color-roxo)',
    glowForte: 'var(--color-roxo-forte)',
    orb: 'var(--color-roxo-forte)',
    orbLuz: '#d8b4fe',
  },
  infantil: {
    linhas: '#1a1a1a',
    glow: 'var(--color-laranja)',
    glowForte: 'var(--color-laranja-forte)',
    orb: '#e63946',
    orbLuz: '#ffd166',
  },
}

// Buraco de minhoca deitado, fixo na lateral da tela — a única forma de
// atravessar pro outro tema. Porta o `.portal-lateral` do protótipo de
// referência: hover acelera a sucção (via --vel, ver PortalLateral.css) e
// avisa o Leitor pra fazer o cartão "tremer" (aoComecarResistir/
// aoPararResistir); clique mede a própria posição na tela e devolve pro
// Leitor (onAtravessar), que já sabe a posição do cartão e calcula o resto.
//
// `espelhado` (lado direita/esquerda) vem de fora, calculado pelo Leitor a
// partir de `entrouPeloMeio` — não do tema em si. A regra é simétrica: quem
// entrou por uma capa vê o próprio wormhole à direita; quem chegou
// atravessando vê o wormhole (de volta) à esquerda. Isso faz o adulto e o
// infanto-juvenil se comportarem como espelho um do outro, dependendo de por
// qual lado a leitura começou — não fixo por tema.
export default function PortalLateral({ tema, corFundo, rotulo, espelhado, onAtravessar, aoComecarResistir, aoPararResistir }) {
  const cores = CORES[tema]

  function handleClick(e) {
    onAtravessar(e.currentTarget.getBoundingClientRect())
  }

  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={handleClick}
      onMouseEnter={aoComecarResistir}
      onMouseLeave={aoPararResistir}
      onFocus={aoComecarResistir}
      onBlur={aoPararResistir}
      className={`pw-portal-lateral${espelhado ? ' pw-portal-lateral--espelhado' : ''}`}
      style={{
        '--sz': 'min(56vh, 340px)',
        '--linhas': cores.linhas,
        '--glow': cores.glow,
        '--glow-forte': cores.glowForte,
        '--orb': cores.orb,
        '--orb-luz': cores.orbLuz,
        '--bg': corFundo,
      }}
    >
      <div className="pw-funil" aria-hidden="true">
        <div className="pw-vortex">
          <MalhaVortice />
        </div>
        <div className="pw-mist" />
        <div className="pw-orbs">
          <Orb icone="🚀" />
          <Orb icone="⭐" aneis />
          <Orb icone="🪐" />
          <Orb icone="🌙" />
          <Orb icone="👽" aneis />
          <Orb icone="☄️" />
          <div className="pw-hide-orb" />
        </div>
      </div>
    </button>
  )
}
