export const PAGINAS_GRATIS = 4

export const TEMAS = {
  adulto: {
    tema: 'adulto',
    titulo: 'Lado Adulto',
    totalPaginas: 58,
    corFundo: '#0a0a12',
    corDestaque: '#7e14ff',
    corTexto: '#ffffff',
  },
  infantil: {
    tema: 'infantil',
    titulo: 'Lado Infanto-Juvenil',
    totalPaginas: 58,
    corFundo: '#fff8f0',
    corDestaque: '#fb8500',
    corTexto: '#000000',
  },
}

export function caminhoPagina(tema, numero) {
  return `/revista/${tema}/pag-${String(numero).padStart(2, '0')}.jpg`
}
