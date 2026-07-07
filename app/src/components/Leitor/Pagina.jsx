import { caminhoPagina } from '../../data/revista.js'

const BORDAS = {
  unica: 'border-2',
  esquerda: 'border-y-2 border-l-2',
  direita: 'border-y-2 border-r-2',
}

const SOMBRAS_LOMBADA = {
  unica: '',
  esquerda: 'shadow-[inset_-14px_0_18px_-14px_rgba(0,0,0,0.55)]',
  direita: 'shadow-[inset_14px_0_18px_-14px_rgba(0,0,0,0.55)]',
}

const LARGURAS = {
  unica: 'w-64 sm:w-80 md:w-96 lg:w-[26rem] xl:w-[30rem]',
  esquerda: 'w-[48vw] max-w-64 sm:max-w-80 md:max-w-[26rem] lg:max-w-[30rem] xl:max-w-[34rem]',
  direita: 'w-[48vw] max-w-64 sm:max-w-80 md:max-w-[26rem] lg:max-w-[30rem] xl:max-w-[34rem]',
}

// `aoAmpliar`, quando passado (só no uso "normal" dentro do Leitor — não no
// cartão do Portal), transforma a página num botão que abre o PhotoSwipe pra
// leitura ampliada com zoom de verdade.
export default function Pagina({ tema, numero, total, posicao = 'unica', aoAmpliar }) {
  const src = caminhoPagina(tema.tema, numero)
  const rotulo = `Página ${numero} de ${total} — ${tema.titulo}`

  function aoTeclar(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      aoAmpliar()
    }
  }

  return (
    <img
      src={src}
      alt={rotulo}
      loading="lazy"
      className={`aspect-[210/297] bg-white object-contain shadow-xl ${LARGURAS[posicao]} ${BORDAS[posicao]} ${SOMBRAS_LOMBADA[posicao]} ${aoAmpliar ? 'cursor-zoom-in' : ''}`}
      style={{ borderColor: tema.corDestaque }}
      onClick={aoAmpliar}
      role={aoAmpliar ? 'button' : undefined}
      tabIndex={aoAmpliar ? 0 : undefined}
      onKeyDown={aoAmpliar ? aoTeclar : undefined}
      aria-label={aoAmpliar ? `Ampliar ${rotulo}` : undefined}
    />
  )
}
