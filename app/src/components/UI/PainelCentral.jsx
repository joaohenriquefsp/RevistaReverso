import { motion } from 'framer-motion'

// Layout compartilhado das telas de auth/conta (Login, Conta, Assinar):
// fundo com glow ambiente roxo/laranja (mesma dupla de cores da marca) + um
// cartão elevado (borda, sombra, faixa bicolor no topo) que entra com uma
// animação sutil de fade+slide — sem isso, os formulários ficavam soltos
// direto no fundo preto, sem nenhuma sensação de "produto acabado".
export default function PainelCentral({ children, largura = 'max-w-sm' }) {
  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-fundo px-4 py-12 text-white">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse at 20% 15%, rgba(126,20,255,0.32), transparent 55%), radial-gradient(ellipse at 80% 85%, rgba(251,133,0,0.24), transparent 55%)',
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`relative w-full ${largura} overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl shadow-black/60 backdrop-blur-sm`}
      >
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{ background: 'linear-gradient(90deg, var(--color-roxo), var(--color-laranja))' }}
        />
        <div className="p-8">{children}</div>
      </motion.div>
    </div>
  )
}
