// Edições anteriores fictícias — a revista ainda só tem uma edição publicada
// de verdade (a atual, ver `revista.js`). Preenche a grade de histórico da
// Home (components/Home/GradeEdicoes.jsx) com capas reais (fornecidas pelo
// cliente, em `public/edicoes-anteriores/`) até essas edições existirem de
// verdade; os cards que usam esses dados são desabilitados de propósito (sem
// link) e mostram o selo "Em breve".
export const EDICOES_ANTERIORES = [
  {
    numero: 17,
    data: 'jun/2026',
    titulo: 'Nova pandemia pode estar a caminho?',
    capaAdulto: '/edicoes-anteriores/capa-adulto-4.jpg',
    capaInfantil: '/edicoes-anteriores/capa-infantil-4.jpg',
  },
  {
    numero: 16,
    data: 'mai/2026',
    titulo: 'Ciência e políticas públicas têm relação?',
    capaAdulto: '/edicoes-anteriores/capa-adulto-3.jpg',
    capaInfantil: '/edicoes-anteriores/capa-infantil-3.jpg',
  },
  {
    numero: 15,
    data: 'abr/2026',
    titulo: 'Novas espécies aquáticas descobertas por cientistas',
    capaAdulto: '/edicoes-anteriores/capa-adulto-2.jpg',
    capaInfantil: '/edicoes-anteriores/capa-infantil-2.jpg',
  },
  {
    numero: 14,
    data: 'mar/2026',
    titulo: 'Os perigos do novo El Niño',
    capaAdulto: '/edicoes-anteriores/capa-adulto-1.jpg',
    capaInfantil: '/edicoes-anteriores/capa-infantil-1.jpg',
  },
]
