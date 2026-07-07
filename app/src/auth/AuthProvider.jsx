import { useEffect, useState } from 'react'
import { AuthContext, CHAVE_SESSAO, USUARIO_DEMO } from './AuthContext.js'

function lerSessao() {
  try {
    const bruto = sessionStorage.getItem(CHAVE_SESSAO)
    return bruto ? JSON.parse(bruto) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(lerSessao)

  useEffect(() => {
    if (sessao) sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao))
    else sessionStorage.removeItem(CHAVE_SESSAO)
  }, [sessao])

  function entrar(email, senha) {
    if (email === USUARIO_DEMO.email && senha === USUARIO_DEMO.senha) {
      // Login demo já entra como assinante: facilita testar o site sem precisar
      // passar pela tela de assinatura em cada verificação manual.
      setSessao({ email, assinante: true })
      return true
    }
    return false
  }

  function sair() {
    setSessao(null)
  }

  function assinar() {
    setSessao((atual) => (atual ? { ...atual, assinante: true } : atual))
  }

  const valor = {
    usuario: sessao,
    autenticado: Boolean(sessao),
    assinante: Boolean(sessao?.assinante),
    entrar,
    sair,
    assinar,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
