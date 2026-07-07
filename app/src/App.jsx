import { Route, Routes, useParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import EdicaoAtual from './pages/EdicaoAtual.jsx'
import Leitor from './pages/Leitor.jsx'
import Assinar from './pages/Assinar.jsx'
import Login from './pages/Login.jsx'
import Conta from './pages/Conta.jsx'

// `key={tema}` força o React a desmontar e remontar o Leitor ao trocar de lado
// (adulto <-> infantil) em vez de reaproveitar a instância — sem isso, o estado
// de página atual "vaza" de um tema pro outro ao atravessar o portal.
function LeitorRoute() {
  const { tema } = useParams()
  return <Leitor key={tema} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/edicao/atual" element={<EdicaoAtual />} />
      <Route path="/leitor/:tema" element={<LeitorRoute />} />
      <Route path="/assinar" element={<Assinar />} />
      <Route path="/login" element={<Login />} />
      <Route path="/conta" element={<Conta />} />
    </Routes>
  )
}
