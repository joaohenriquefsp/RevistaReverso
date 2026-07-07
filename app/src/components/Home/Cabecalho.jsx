import { useAuth } from '../../auth/AuthContext.js'
import Botao from '../UI/Botao.jsx'

// Cabeçalho da Home/catálogo, só usado aqui (Leitor/Login/Conta/Assinar
// mantêm seus próprios links flutuantes). O botão ☰ é propositalmente
// decorativo — sem `onClick`, sem menu lateral — só reserva o lugar/estilo
// pra uma implementação futura.
export default function Cabecalho() {
  const { autenticado } = useAuth()

  return (
    <header
      className="sticky top-0 z-20 relative flex items-center justify-between gap-4 px-4 py-4 text-white backdrop-blur-lg sm:px-8"
      style={{ background: 'linear-gradient(90deg, rgba(126,20,255,0.08), rgba(251,133,0,0.08))' }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px"
        style={{ background: 'linear-gradient(90deg, var(--color-roxo), var(--color-laranja))', opacity: 0.5 }}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Menu"
          className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] rounded-lg outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-roxo"
        >
          <span className="h-[2px] w-5 bg-white" />
          <span className="h-[2px] w-5 bg-white" />
          <span className="h-[2px] w-5 bg-white" />
        </button>
        <span
          aria-hidden="true"
          className="h-3 w-3 rounded-full"
          style={{ background: 'linear-gradient(135deg, var(--color-roxo), var(--color-laranja))' }}
        />
        <span className="font-titulo text-lg tracking-wide sm:text-xl">Revista Reverso</span>
      </div>

      <Botao to={autenticado ? '/conta' : '/login'} variante="secundario">
        {autenticado ? 'Minha conta' : 'Entrar'}
      </Botao>
    </header>
  )
}
