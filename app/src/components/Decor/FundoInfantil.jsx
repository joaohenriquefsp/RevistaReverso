import { useState } from 'react'

function Sol({ className }) {
  const [girando, setGirando] = useState(false)

  return (
    <button
      type="button"
      aria-label="Sol decorativo — clique para girar"
      onClick={() => setGirando(true)}
      onAnimationEnd={() => setGirando(false)}
      className={`pointer-events-auto absolute cursor-pointer rounded-full bg-[#ffb703] ${girando ? 'animate-[girar-horario_0.6s_ease-in-out]' : ''} ${className}`}
    />
  )
}

function Planeta({ className }) {
  const [balancando, setBalancando] = useState(false)

  return (
    <button
      type="button"
      aria-label="Planeta decorativo — clique para balançar"
      onClick={() => setBalancando(true)}
      onAnimationEnd={() => setBalancando(false)}
      className={`pointer-events-auto absolute cursor-pointer rounded-full border-4 border-black bg-[#fb8500] ${balancando ? 'animate-[balancar_0.5s_ease-in-out]' : ''} ${className}`}
    />
  )
}

// `interativo=false` é usado quando o fundo fica dentro de um <Link> (EdicaoAtual):
// evita aninhar <button> dentro de <a>, então some com o Sol/Planeta clicáveis —
// só os blobs de cor ficam. As ilustrações reais do cliente (sol+planeta, crianças
// com telescópio) que ficavam aqui foram removidas por decisão do usuário.
export default function FundoInfantil({ interativo = true }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-[#e63946]/20" />
      <div className="absolute right-0 bottom-0 h-56 w-56 translate-x-1/4 translate-y-1/4 rounded-full bg-[#ffb703]/20" />
      {interativo && (
        <>
          <Sol className="top-8 right-8 h-14 w-14 sm:h-16 sm:w-16" />
          <Planeta className="bottom-14 left-8 h-10 w-10 sm:h-12 sm:w-12" />
        </>
      )}
    </div>
  )
}
