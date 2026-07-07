import { motion } from 'framer-motion'
import { caminhoPagina } from '../../data/revista.js'
import Botao from '../UI/Botao.jsx'

// Glow bipartido roxo/laranja: mesma dupla de cores usada no portal do
// Leitor (ver components/Portal/PortalLateral.jsx), aqui como identidade
// visual da marca — não como o efeito do wormhole em si.
export default function BannerDestaque() {
  return (
    <section className="relative isolate overflow-hidden bg-fundo px-4 py-16 text-white sm:px-8 sm:py-24">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 15% 20%, rgba(126,20,255,0.35), transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(251,133,0,0.28), transparent 55%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center sm:flex-row sm:text-left"
      >
        <div className="relative shrink-0">
          <div
            aria-hidden="true"
            className="absolute -inset-4 -z-10 rounded-full opacity-40 blur-2xl"
            style={{ background: 'linear-gradient(135deg, var(--color-roxo), var(--color-laranja))' }}
          />
          <img
            src={caminhoPagina('adulto', 1)}
            alt="Capa da edição atual — Revista Reverso"
            className="aspect-[210/297] w-40 rounded border-2 border-roxo object-cover shadow-2xl sm:w-52"
          />
        </div>
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <span className="rounded-full border border-white/30 px-3 py-1 text-xs tracking-widest uppercase opacity-80">
            Edição nº 6 — Revista Reverso
          </span>
          <h1 className="font-titulo text-3xl leading-tight sm:text-5xl">
            Uma revista, dois universos: adulto e infanto-juvenil
          </h1>
          <p className="max-w-md text-sm opacity-75 sm:text-base">
            Comece por qualquer capa e atravesse o buraco de minhoca no meio da revista pra descobrir o outro lado.
          </p>
          <Botao to="/edicao/atual" variante="primario">
            Ler edição atual
          </Botao>
        </div>
      </motion.div>
    </section>
  )
}
