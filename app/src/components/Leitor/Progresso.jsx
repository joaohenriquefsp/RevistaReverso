export default function Progresso({ total, atual, corDestaque }) {
  return (
    <div
      className="flex items-center gap-1.5"
      role="progressbar"
      aria-valuenow={atual + 1}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Página ${atual + 1} de ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full transition-all duration-300"
          style={{
            backgroundColor: i === atual ? corDestaque : 'currentColor',
            opacity: i === atual ? 1 : 0.25,
            transform: i === atual ? 'scale(1.6)' : 'scale(1)',
          }}
        />
      ))}
    </div>
  )
}
