export default function Controles({ onAnterior, onProximo, podeAnterior, podeProximo }) {
  return (
    <>
      <button
        type="button"
        onClick={onAnterior}
        disabled={!podeAnterior}
        aria-label="Página anterior"
        className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full p-3 text-2xl opacity-70 transition hover:opacity-100 disabled:opacity-20 sm:left-6"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={onProximo}
        disabled={!podeProximo}
        aria-label="Próxima página"
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-3 text-2xl opacity-70 transition hover:opacity-100 disabled:opacity-20 sm:right-6"
      >
        ›
      </button>
    </>
  )
}
