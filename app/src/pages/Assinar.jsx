import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import Botao from '../components/UI/Botao.jsx'
import PainelCentral from '../components/UI/PainelCentral.jsx'

export default function Assinar() {
  const { autenticado, assinante, assinar } = useAuth()
  const navigate = useNavigate()

  function handleAssinar() {
    assinar()
    navigate('/conta')
  }

  return (
    <PainelCentral>
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="font-titulo text-2xl font-semibold">Assinatura Revista Reverso</h1>

        {assinante ? (
          <p className="text-sm opacity-80">Você já é assinante — acesso completo liberado.</p>
        ) : autenticado ? (
          <>
            <p className="max-w-sm text-sm opacity-70">
              Acesso ilimitado aos dois lados da revista, adulto e infanto-juvenil. Assinatura mock — sem cobrança
              real.
            </p>
            <Botao variante="primario" onClick={handleAssinar}>
              Assinar agora
            </Botao>
          </>
        ) : (
          <>
            <p className="text-sm opacity-70">Faça login antes de assinar.</p>
            <Botao to="/login" variante="primario">
              Ir para o login
            </Botao>
          </>
        )}
      </div>
    </PainelCentral>
  )
}
