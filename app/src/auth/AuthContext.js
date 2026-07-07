import { createContext, useContext } from 'react'

export const USUARIO_DEMO = { email: 'demo@revista.com', senha: '1234' }
export const CHAVE_SESSAO = 'revista-tete-beche:sessao'

export const AuthContext = createContext(null)

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth precisa ser usado dentro de <AuthProvider>')
  return contexto
}
