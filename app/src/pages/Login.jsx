import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import Campo from '../components/UI/Campo.jsx'
import Botao from '../components/UI/Botao.jsx'
import PainelCentral from '../components/UI/PainelCentral.jsx'

export default function Login() {
  const { entrar } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (entrar(email, senha)) {
      navigate('/')
    } else {
      setErro('E-mail ou senha inválidos. Use demo@revista.com / 1234.')
    }
  }

  return (
    <PainelCentral>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <h1 className="font-titulo text-2xl font-semibold">Entrar</h1>
        <Campo label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Campo label="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro && <p className="text-sm text-red-400">{erro}</p>}
        <Botao type="submit" variante="primario">
          Entrar
        </Botao>
        <p className="text-xs opacity-60">Demo: demo@revista.com / 1234</p>
      </form>
    </PainelCentral>
  )
}
