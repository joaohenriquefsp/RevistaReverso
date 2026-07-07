import Cabecalho from '../components/Home/Cabecalho.jsx'
import BannerDestaque from '../components/Home/BannerDestaque.jsx'
import GradeEdicoes from '../components/Home/GradeEdicoes.jsx'

// Página inicial do site: catálogo/hemeroteca (estrutura inspirada em
// páginas de arquivo de edições de revista) — banner da edição atual em
// destaque + grade de edições anteriores. A tela dividida adulto/infanto-
// juvenil (antigo conteúdo desta rota) mudou pra `/edicao/atual`, ver
// pages/EdicaoAtual.jsx.
export default function Home() {
  return (
    <div className="min-h-svh">
      <Cabecalho />
      <BannerDestaque />
      <GradeEdicoes />
    </div>
  )
}
