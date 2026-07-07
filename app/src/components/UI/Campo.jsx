import { useState } from 'react'

// Label + input com foco consistente. Pra `type="password"`, ganha um botão
// de mostrar/ocultar — a label continua envolvendo o input, então a
// associação de acessibilidade é implícita (sem precisar de `htmlFor`/`id`).
export default function Campo({ label, type = 'text', ...props }) {
  const [mostrar, setMostrar] = useState(false)
  const ehSenha = type === 'password'

  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <div className="relative flex items-center">
        <input
          type={ehSenha && mostrar ? 'text' : type}
          className={`w-full rounded border border-white/20 bg-transparent px-3 py-2 outline-none focus:border-roxo ${ehSenha ? 'pr-16' : ''}`}
          {...props}
        />
        {ehSenha && (
          <button
            type="button"
            onClick={() => setMostrar((m) => !m)}
            aria-label={mostrar ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute right-3 text-xs text-white/60 hover:text-white"
          >
            {mostrar ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>
    </label>
  )
}
