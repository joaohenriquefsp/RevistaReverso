import { motion } from 'framer-motion'
import { caminhoPagina } from '../../data/revista.js'
import { EDICOES_ANTERIORES } from '../../data/edicoesAnteriores.js'

// Cards sem link (aria-disabled, sem cursor de clique): não há edições
// anteriores de verdade ainda — a capa reaproveita o placeholder do adulto
// (pag-01) em tons de cinza só pra preencher a grade visualmente.
function CardEdicao({ numero, data, titulo }) {
  return (
    <div
      aria-disabled="true"
      className="flex flex-col items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-center opacity-70 shadow-lg shadow-black/40"
    >
      <div className="relative">
        <img
          src={caminhoPagina('adulto', 1)}
          alt=""
          aria-hidden="true"
          className="aspect-[210/297] w-full grayscale object-cover opacity-60 sm:w-40"
        />
        <span className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] tracking-wide text-white uppercase">
          Em breve
        </span>
      </div>
      <span className="text-xs text-white/60">
        Edição nº {numero} — {data}
      </span>
      <span className="text-sm text-white/80">{titulo}</span>
    </div>
  )
}

export default function GradeEdicoes() {
  return (
    <section className="border-t border-white/5 bg-fundo px-4 py-16 text-white sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="mx-auto max-w-4xl"
      >
        <h2 className="font-titulo mb-6 text-lg opacity-90">Edições anteriores</h2>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5">
          {EDICOES_ANTERIORES.map((edicao) => (
            <CardEdicao key={edicao.numero} {...edicao} />
          ))}
        </div>
      </motion.div>
    </section>
  )
}
