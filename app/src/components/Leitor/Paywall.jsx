import { Link } from 'react-router-dom'

export default function Paywall({ corDestaque }) {
  return (
    <div
      className="flex aspect-[3/4] w-64 flex-col items-center justify-center gap-4 border-2 border-dashed p-6 text-center sm:w-80"
      style={{ borderColor: corDestaque }}
    >
      <p className="text-sm opacity-80">Conteúdo exclusivo para assinantes.</p>
      <Link to="/assinar" className="rounded px-4 py-2 text-sm font-semibold" style={{ backgroundColor: corDestaque }}>
        Assinar para continuar
      </Link>
    </div>
  )
}
