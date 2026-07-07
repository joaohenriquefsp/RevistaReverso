import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import Botao from '../components/UI/Botao.jsx'
import PainelCentral from '../components/UI/PainelCentral.jsx'

export default function Conta() {
  const { usuario, autenticado, assinante, sair } = useAuth()
  const navigate = useNavigate()

  if (!autenticado) {
    return (
      <PainelCentral>
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm opacity-80">Você precisa entrar para ver sua conta.</p>
          <Botao to="/login" variante="primario">
            Fazer login
          </Botao>
        </div>
      </PainelCentral>
    )
  }

  function handleSair() {
    sair()
    navigate('/')
  }

  return (
    <PainelCentral>
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="font-titulo text-2xl font-semibold">Minha conta</h1>
        <p className="text-sm opacity-70">{usuario.email}</p>
        <p className="text-sm">{assinante ? 'Assinante ✅' : 'Sem assinatura ativa'}</p>

        {!assinante && (
          <Botao to="/assinar" variante="secundario">
            Assinar
          </Botao>
        )}

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm opacity-70">Edições:</p>
          <div className="flex gap-4 text-sm">
            <Link to="/leitor/adulto" className="underline">
              Lado Adulto
            </Link>
            <Link to="/leitor/infantil" className="underline">
              Lado Infanto-Juvenil
            </Link>
          </div>
        </div>

        <Botao variante="texto" onClick={handleSair}>
          Sair
        </Botao>
      </div>
    </PainelCentral>
  )
}
