import { useEffect, useRef, useState } from 'react'
import Doors from './Doors.jsx'
import { DAY, DOORS, RESULTS, SERVICES, SIGNS, diagnose } from './data.js'
import { WHATSAPP_NUMBER, waLink } from '../constants.js'

const external = { target: '_blank', rel: 'noopener noreferrer' }

function Nav() {
  return (
    <nav className="p-nav" aria-label="Principal">
      <a className="p-logo" href="#inicio">IGNIS</a>
      <div className="p-nav-links">
        <a href="#dia">Un día con IA</a>
        <a href="#servicios">Servicios</a>
        <a href="#nosotros">Nosotros</a>
      </div>
      <a className="p-nav-cta" href={waLink('auditoria')} {...external}>Pedir auditoría</a>
    </nav>
  )
}

function Hero() {
  const sectionRef = useRef(null)
  const copyRef = useRef(null)
  const slotRef = useRef(null)
  const progressRef = useRef(0)
  const focusRef = useRef(-1)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      const section = sectionRef.current
      if (!section) return
      const distance = section.offsetHeight - window.innerHeight
      const p = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
      progressRef.current = p
      const out = reduced.matches ? 0 : Math.min(1, p / 0.3)
      copyRef.current.style.opacity = 1 - out
      copyRef.current.style.visibility = out === 1 ? 'hidden' : 'visible'
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header className="p-hero" id="inicio" ref={sectionRef}>
      <div className="p-hero-stage">
        <Doors slotRef={slotRef} progressRef={progressRef} focusRef={focusRef} />
        <div className="p-hero-grid" ref={copyRef}>
          <div className="p-hero-copy">
            <h1>Ponemos la IA a <em>trabajar</em> en tu empresa.</h1>
            <p>
              Encontramos dónde la IA le quita carga a tu equipo y la ponemos en marcha juntos. Desde
              Guayaquil, para empresas de Ecuador.
            </p>
            <div className="p-actions">
              <a className="p-btn" href={waLink('auditoria')} {...external}>Pedir mi auditoría</a>
              <a className="p-link" href="#dia">Ver un día con IA</a>
            </div>
          </div>
          <div className="p-doors">
            <div className="p-doors-slot" ref={slotRef} />
            <ul className="p-doors-labels" aria-label="Servicios">
              {DOORS.map((door, i) => (
                <li key={door.id}>
                  <a
                    href={`#${door.id}`}
                    onPointerEnter={() => { focusRef.current = i }}
                    onPointerLeave={() => { focusRef.current = -1 }}
                    onFocus={() => { focusRef.current = i }}
                    onBlur={() => { focusRef.current = -1 }}
                  >
                    {door.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </header>
  )
}

function Day() {
  const [active, setActive] = useState(DAY[0].id)
  const [seen, setSeen] = useState(false)
  const boardRef = useRef(null)
  const scene = DAY.find((s) => s.id === active)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    io.observe(boardRef.current)
    return () => io.disconnect()
  }, [])

  return (
    <section className="p-section p-paper" id="dia">
      <div className="p-wrap">
        <div className="p-head">
          <h2>El mismo trabajo. Otro día.</h2>
          <p>Elige una tarea y mira qué cambia cuando la IA entra al proceso.</p>
        </div>
        <fieldset className="p-tabs">
          <legend className="p-sr">Tarea</legend>
          {DAY.map((s) => (
            <label key={s.id}>
              <input
                type="radio"
                name="tarea"
                value={s.id}
                checked={active === s.id}
                onChange={() => setActive(s.id)}
              />
              <span>{s.tab}</span>
            </label>
          ))}
        </fieldset>
        <div className="p-board" ref={boardRef} aria-live="polite">
          <div className="p-today">
            <h3>Hoy</h3>
            <p className="p-from">{scene.from}</p>
            <blockquote>{scene.message}</blockquote>
            <ul>{scene.today.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          {/* key: la puerta se vuelve a abrir con cada tarea. */}
          <div className={`p-with ${seen ? 'is-open' : ''}`} key={scene.id}>
            <div className="p-with-inner">
              <h3>Con IA en el proceso</h3>
              <p className="p-doc">{scene.doc}</p>
              <dl>
                {scene.rows.map(([k, v], i) => (
                  <div key={k} style={{ '--i': i }}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="p-person">{scene.person}</p>
            </div>
          </div>
        </div>
        <p className="p-note">Ejemplos ilustrativos. En tu auditoría trabajamos con tus casos reales.</p>
        <p className="p-principle">La IA prepara. <em>Tu equipo decide.</em></p>
      </div>
    </section>
  )
}

function Diagnosis() {
  const [marked, setMarked] = useState([])
  const [copied, setCopied] = useState('')
  const { key, gente, proceso } = diagnose(marked)
  const result = RESULTS[key]
  const summary = [
    'Hola IGNIS. Hice el diagnóstico de su página.',
    result.title,
    ...SIGNS.filter((s) => marked.includes(s.id)).map((s) => `- ${s.text}`),
    'Quiero una auditoría.',
  ].join('\n')
  const href = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`
    : waLink('auditoria')

  const toggle = (id) => {
    setCopied('')
    setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  }
  // El short-link de WhatsApp no acepta texto prellenado: sin número
  // configurado, copiamos el resultado para que la persona lo pegue.
  const copy = async () => {
    if (WHATSAPP_NUMBER) return
    try {
      await navigator.clipboard.writeText(summary)
      setCopied('Resultado copiado. Pégalo en el chat.')
    } catch {
      setCopied('No pudimos copiar el resultado. Cuéntanoslo en el chat.')
    }
  }

  return (
    <section className="p-section p-ink" id="diagnostico">
      <div className="p-wrap p-diag">
        <fieldset className="p-signs">
          <legend>¿Qué de esto pasa en tu empresa?</legend>
          {SIGNS.map((s) => (
            <label key={s.id}>
              <input type="checkbox" checked={marked.includes(s.id)} onChange={() => toggle(s.id)} />
              <span className="p-box" aria-hidden="true" />
              <span>{s.text}</span>
            </label>
          ))}
        </fieldset>
        <div className="p-result">
          <div className="p-meters" aria-hidden="true">
            {[['Gente', gente], ['Proceso', proceso]].map(([label, n]) => (
              <div key={label}>
                <div className="p-meter"><span style={{ transform: `scaleY(${n / 3})` }} /></div>
                <p>{label}</p>
              </div>
            ))}
          </div>
          <div aria-live="polite">
            <h3>{result.title}</h3>
            <p>{result.text}</p>
          </div>
          {key !== 'vacio' && (
            <>
              <a className="p-btn" href={href} onClick={copy} {...external}>Enviar mi resultado</a>
              <p className="p-small" role="status">
                {copied || 'Es una primera pista. La auditoría lo confirma con tu operación.'}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="p-section p-paper" id="servicios">
      <div className="p-wrap">
        <div className="p-head">
          <h2>Tres formas de ayudarte. Una sola puerta de entrada.</h2>
          <p>Empezamos por la auditoría. Lo que encontremos define si sigue un taller, software o los dos.</p>
        </div>
        {SERVICES.map((s) => (
          <article className="p-service" id={s.id} key={s.id}>
            <header>
              <h3>{s.verb}</h3>
              <p>{s.name}</p>
            </header>
            <p className="p-problem">{s.problem}</p>
            <dl>
              <div><dt>Qué recibes</dt><dd>{s.get}</dd></div>
              <div><dt>{s.proofLabel}</dt><dd>{s.proof}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="p-section p-ink" id="nosotros">
      <div className="p-wrap">
        <h2 className="p-manifesto">
          Ecuador tiene el talento para liderar la IA en la región. <em>Nosotros ya estamos construyendo.</em>
        </h2>
        <div className="p-about">
          <div>
            <h3>La usamos antes de enseñarla</h3>
            <p>
              Creamos Glipy, nuestra propia app de salud en español. Lo que aprendemos construyendo
              es lo que llevamos a tu empresa.
            </p>
          </div>
          <div>
            <h3>Conocemos cómo se trabaja aquí</h3>
            <p>
              La ley de protección de datos, el SRI y las decisiones de una empresa familiar son
              parte de cada proyecto, desde el primer día.
            </p>
          </div>
          <div>
            <h3>Te quedas con todo</h3>
            <p>
              Documentamos, capacitamos y entregamos los accesos. Tu equipo opera por su cuenta, con
              nuestro soporte cuando lo necesite.
            </p>
          </div>
        </div>
        <dl className="p-mission">
          <div>
            <dt>Misión</dt>
            <dd>Poner la IA a trabajar dentro de las empresas ecuatorianas, para que su gente tenga más tiempo, cometa menos errores y decida mejor.</dd>
          </div>
          <div>
            <dt>Visión</dt>
            <dd>Que usar bien la IA sea parte normal del trabajo en Ecuador, y que la región mire hacia aquí para aprender cómo se hace.</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function Close() {
  return (
    <footer className="p-close">
      <div className="p-wrap">
        <h2>Cuéntanos qué parte del día le pesa más a tu equipo.</h2>
        <div className="p-actions">
          <a className="p-btn" href={waLink('auditoria')} {...external}>Pedir mi auditoría</a>
        </div>
        <div className="p-foot">
          <p>Guayaquil, Ecuador</p>
          <a href="/diagnostico-de-ia-empresas/">Qué incluye la auditoría</a>
          <a href="/taller-ia-a-la-medida/">Taller de IA</a>
          <a href="/asistente-whatsapp-con-ia/">Asistente de WhatsApp</a>
        </div>
      </div>
      <p className="p-wordmark" aria-hidden="true">IGNIS</p>
    </footer>
  )
}

export default function Prototipo() {
  return (
    <>
      <a className="p-skip" href="#dia">Saltar al contenido</a>
      <Nav />
      <Hero />
      <main>
        <Day />
        <Diagnosis />
        <Services />
        <About />
      </main>
      <Close />
    </>
  )
}
