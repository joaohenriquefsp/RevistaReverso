import { lazy, Suspense } from 'react'
import LimiteDeErro from './LimiteDeErro.jsx'

// `lazy`: o Three.js (usado só aqui) fica num chunk separado, carregado sob
// demanda apenas quando a Home renderiza — não pesa nas outras rotas do site.
const UniversoAdulto = lazy(() => import('./UniversoAdulto.jsx'))

const ESTRELAS = Array.from({ length: 50 }, () => ({
  top: Math.random() * 100,
  left: Math.random() * 100,
  tamanho: Math.random() * 2 + 1,
  atraso: Math.random() * 4,
  duracao: Math.random() * 3 + 2,
}))

function EstrelasPlanas() {
  return ESTRELAS.map((estrela, i) => (
    <span
      key={i}
      className="absolute rounded-full bg-white"
      style={{
        top: `${estrela.top}%`,
        left: `${estrela.left}%`,
        width: estrela.tamanho,
        height: estrela.tamanho,
        animation: `piscar ${estrela.duracao}s ease-in-out ${estrela.atraso}s infinite`,
      }}
    />
  ))
}

// `universo3d=true`: troca as estrelas CSS planas pelo campo de estrelas em
// Three.js (mesmo componente da Home). `ilustrado=true` (só na Home) acrescenta
// as ilustrações reais do cliente por cima — no Leitor entram só as estrelas,
// pra não disputar atenção com as páginas da revista.
export default function FundoAdulto({ ilustrado = false, universo3d = false, universoInterativo = true }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 20%, rgba(126,20,255,0.35), transparent 55%), radial-gradient(ellipse at 80% 75%, rgba(71,44,143,0.35), transparent 55%)',
        }}
      />
      {universo3d ? (
        <LimiteDeErro fallback={<EstrelasPlanas />}>
          <Suspense fallback={null}>
            <UniversoAdulto interativo={universoInterativo} />
          </Suspense>
        </LimiteDeErro>
      ) : (
        <EstrelasPlanas />
      )}
      {ilustrado && (
        <img
          src="/decor/adulto-patch-marte.png"
          alt=""
          aria-hidden="true"
          className="absolute top-10 left-6 w-16 opacity-80 transition-transform duration-700 ease-out group-hover:rotate-12 sm:w-20"
        />
      )}
    </div>
  )
}
