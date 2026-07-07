import { Component } from 'react'

// Isola falhas de componentes experimentais (ex: WebGL/Three.js) pra não
// derrubar o resto da página se algo der errado num navegador/hardware específico.
export default class LimiteDeErro extends Component {
  state = { comErro: false }

  static getDerivedStateFromError() {
    return { comErro: true }
  }

  componentDidCatch(erro) {
    console.error('Falha num componente decorativo, ignorando:', erro)
  }

  render() {
    if (this.state.comErro) return this.props.fallback ?? null
    return this.props.children
  }
}
