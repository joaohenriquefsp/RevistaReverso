import { Link } from 'react-router-dom'

const BASE =
  'inline-flex items-center justify-center gap-2 font-medium transition outline-none focus-visible:ring-2 focus-visible:ring-roxo focus-visible:ring-offset-2 focus-visible:ring-offset-fundo disabled:pointer-events-none disabled:opacity-50'

// `primario`: ação principal, glow bicolor (roxo+laranja) — a mesma dupla de
// cores da marca, não um acento único genérico. `secundario`: peso médio,
// contorno. `texto`: baixa ênfase, link fantasma (Entrar/Sair).
const VARIANTES = {
  primario:
    'rounded-full bg-roxo px-6 py-2 text-sm text-white shadow-[0_0_16px_-6px_var(--color-roxo),0_0_16px_-6px_var(--color-laranja)] hover:shadow-[0_0_26px_-4px_var(--color-roxo),0_0_26px_-4px_var(--color-laranja)]',
  secundario: 'rounded-full border border-roxo px-6 py-2 text-sm text-white hover:border-laranja hover:bg-white/5',
  texto: 'text-sm text-white/80 underline-offset-4 hover:text-white hover:underline',
}

// Polimórfico: com `to`, navega (react-router Link); sem, é um <button> comum
// (type="button" por padrão — evita submits acidentais em formulários).
export default function Botao({ variante = 'primario', to, className = '', type, ...props }) {
  const classes = `${BASE} ${VARIANTES[variante]} ${className}`

  if (to) return <Link to={to} className={classes} {...props} />
  return <button type={type ?? 'button'} className={classes} {...props} />
}
