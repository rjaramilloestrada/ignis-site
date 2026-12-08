import Reveal from './Reveal.jsx'
import SectionHead from './SectionHead.jsx'
import EmberLine from './motif/EmberLine.jsx'
import { PROCESS, PROCESS_CASE } from '../data/process.js'

// Cómo trabajamos: qué entregamos en cada etapa, como tabla, y un caso real
// que la aterriza. Sin numerales ni cajas iguales (la escalera ya numera).
export default function Process() {
  return (
    <Reveal as="section" id="proceso" className="section section-process">
      <EmberLine />
      <SectionHead
        lines={['Qué recibes', <span className="ac">en cada etapa</span>]}
        subtext="El diagnóstico es el primer servicio que contratas y tiene su propio entregable."
      />

      <dl className="process-table">
        {PROCESS.map((p) => (
          <div className="process-row" key={p.stage}>
            <dt className="process-stage">
              {p.stage}
              <span className="process-when">{p.when}</span>
            </dt>
            <dd className="process-deliverable">{p.deliverable}</dd>
          </div>
        ))}
      </dl>

      <p className="process-case">
        <strong>{PROCESS_CASE.client}</strong> {PROCESS_CASE.text}
      </p>
    </Reveal>
  )
}
