// Cabecera de sección: headline (con acento donde toque) y subtexto. Sin
// etiqueta encima: el título se entiende solo. Estático: el movimiento de la
// página se reserva para lo que comunica algo (hero, rail de la escalera).
export default function SectionHead({ lines, subtext, className = '', children }) {
  return (
    <div className={`sec-head ${className}`}>
      <h2 className="sec-headline">
        {lines.map((line, i) => (
          <span className="sec-line" key={i}>
            {line}
          </span>
        ))}
      </h2>
      {subtext && <p className="sec-subtext">{subtext}</p>}
      {children}
    </div>
  )
}
