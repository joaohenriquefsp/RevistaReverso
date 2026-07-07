import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext.js'
import { caminhoPagina } from '../data/revista.js'
import FundoAdulto from '../components/Decor/FundoAdulto.jsx'
import FundoInfantil from '../components/Decor/FundoInfantil.jsx'
import Botao from '../components/UI/Botao.jsx'

// `motion(Link)`: a entrada animada (fade + deslize) precisa envolver o
// próprio <Link> — ele é o item flex que expande no hover (`hover:flex-[1.15]`
// abaixo), então animar um wrapper por fora quebraria esse comportamento.
const LinkAnimado = motion(Link)

function Capa({ tema, titulo, subtitulo, className, borderClassName, glow, decor, deslocamento }) {
  return (
    <LinkAnimado
      to={`/leitor/${tema}`}
      aria-label={`Entrar no leitor do lado ${subtitulo.toLowerCase()}`}
      initial={{ opacity: 0, x: deslocamento }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`group isolate relative flex flex-1 flex-col items-center justify-center gap-4 outline-none transition-[flex-grow] duration-500 ease-out hover:flex-[1.15] focus-visible:flex-[1.15] ${className}`}
    >
      {decor}
      <span className="text-xs tracking-[0.2em] uppercase opacity-60">{subtitulo}</span>
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute -inset-3 -z-10 rounded-full opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-50"
          style={{ background: glow }}
        />
        <img
          src={caminhoPagina(tema, 1)}
          alt={`Capa da revista — ${titulo}`}
          className={`aspect-[210/297] w-40 border-2 object-cover shadow-lg transition-transform duration-500 ease-out group-hover:scale-105 sm:w-48 ${borderClassName}`}
        />
      </div>
      <span className="font-titulo text-2xl tracking-wide">{titulo}</span>
      <span className="text-xs opacity-0 transition-opacity duration-300 group-hover:opacity-70">Entrar →</span>
    </LinkAnimado>
  )
}

// Tela dividida adulto/infanto-juvenil: a "porta de entrada" original do site
// (antigo Home.jsx), hoje acessada a partir do CTA do banner de destaque na
// nova Home (catálogo, ver pages/Home.jsx) — não é mais a rota inicial.
export default function EdicaoAtual() {
  const { autenticado } = useAuth()

  return (
    <div className="relative flex min-h-svh flex-col md:flex-row">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-10 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-2xl"
        style={{ background: 'linear-gradient(135deg, var(--color-roxo), var(--color-laranja))' }}
      />

      {/* Sem barra/fundo por trás — só os botões flutuando. `mix-blend-difference`
          garante leitura tanto sobre o lado escuro quanto sobre o claro sem
          precisar de nenhum container atrás deles. */}
      <Botao to="/" variante="texto" className="fixed top-4 left-4 z-20 mix-blend-difference">
        ← Início
      </Botao>
      <Botao
        to={autenticado ? '/conta' : '/login'}
        variante="texto"
        className="fixed top-4 right-4 z-20 mix-blend-difference"
      >
        {autenticado ? 'Minha conta' : 'Entrar'}
      </Botao>

      <Capa
        tema="adulto"
        titulo="Lado Adulto"
        subtitulo="Adulto"
        className="bg-[#0a0a12] text-white"
        borderClassName="border-[#7e14ff]"
        glow="var(--color-roxo)"
        deslocamento={-24}
        decor={<FundoAdulto ilustrado universo3d />}
      />
      <Capa
        tema="infantil"
        titulo="Lado Infanto-Juvenil"
        subtitulo="Infanto-Juvenil"
        className="bg-[#fff8f0] text-black"
        borderClassName="border-[#fb8500]"
        glow="var(--color-laranja)"
        deslocamento={24}
        decor={<FundoInfantil interativo={false} />}
      />
    </div>
  )
}
