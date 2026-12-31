// Contenido del prototipo. Las escenas de DAY son ejemplos ilustrativos (la
// página lo dice): no describen a un cliente ni prometen cifras.

// Cada puerta responde a algo que diría una persona no técnica.
export const DOORS = [
  {
    id: 'auditoria',
    label: 'Auditoría',
    says: 'Quiero usar IA, pero no sé por dónde empezar.',
    we: 'Revisamos cómo trabajas y te decimos qué hacer primero.',
  },
  {
    id: 'taller',
    label: 'Taller',
    says: 'Mi equipo no es técnico.',
    we: 'Le enseñamos a usar la IA con su propio trabajo.',
  },
  {
    id: 'software',
    label: 'Software',
    says: 'Se nos va el día copiando datos.',
    we: 'Construimos la herramienta que lo hace por ustedes.',
  },
]

export const DAY = [
  {
    id: 'cotizar',
    tab: 'Cotizar un pedido',
    from: 'Llega por WhatsApp',
    message: 'Buenas, necesito 2 mil etiquetas como las de la otra vez pero más grandes. Las ocupo para el viernes',
    today: [
      'Alguien busca el pedido anterior en el correo.',
      'Copia los precios de un Excel.',
      'El cliente espera, o cotiza con otro.',
    ],
    doc: 'Borrador de cotización',
    rows: [
      ['Producto', 'Etiquetas, según el último pedido'],
      ['Cantidad', '2.000 unidades'],
      ['Entrega', 'Viernes'],
      ['Falta', 'La medida nueva. Pregunta lista para enviar'],
    ],
    person: 'Ventas revisa el precio y la envía.',
  },
  {
    id: 'reclamo',
    tab: 'Revisar un reclamo',
    from: 'Llega por correo, con 4 adjuntos',
    message: 'Adjunto los documentos de mi reclamo. No sé si falta algo, me avisan por favor',
    today: [
      'Alguien abre cada archivo y lo lee completo.',
      'Compara contra las reglas de esa aseguradora.',
      'Si falta un papel, se descubre días después.',
    ],
    doc: 'Reclamo revisado',
    rows: [
      ['Factura', 'Completa y legible'],
      ['Informe médico', 'Completo'],
      ['Formulario', 'Falta la firma en la página 2'],
      ['Siguiente', 'Correo al cliente pidiendo la firma'],
    ],
    person: 'Tu analista confirma y decide el caso.',
  },
  {
    id: 'reunion',
    tab: 'Cerrar una reunión',
    from: 'Queda en un audio de una hora',
    message: 'Entonces quedamos en eso, ¿no? Carla ve lo del proveedor y lo otro lo hablamos el lunes',
    today: [
      'Nadie escribe el acta, o la escribe de memoria.',
      'Cada persona recuerda un acuerdo distinto.',
      'La siguiente reunión empieza repitiendo la anterior.',
    ],
    doc: 'Acta y tareas',
    rows: [
      ['Acuerdo', 'Cambiar de proveedor de empaque'],
      ['Carla', 'Pedir dos cotizaciones'],
      ['Lunes', 'Comparar y elegir'],
      ['Sin definir', 'El presupuesto máximo'],
    ],
    person: 'Quien lideró la reunión corrige y comparte.',
  },
]

export const SIGNS = [
  { id: 'g1', kind: 'gente', text: 'Cada persona usa ChatGPT a su manera.' },
  { id: 'p1', kind: 'proceso', text: 'Copiamos datos de un sistema a otro a mano.' },
  { id: 'g2', kind: 'gente', text: 'Nadie ha dicho qué información no se puede compartir con la IA.' },
  { id: 'p2', kind: 'proceso', text: 'Los clientes esperan porque respondemos uno por uno.' },
  { id: 'g3', kind: 'gente', text: 'Pagamos herramientas de IA que casi nadie abre.' },
  { id: 'p3', kind: 'proceso', text: 'Si falta una persona, el trabajo se detiene.' },
]

export const RESULTS = {
  vacio: {
    title: 'Marca lo que te suene.',
    text: 'Con cada respuesta verás si el problema apunta a tu gente, a tu proceso o a ambos.',
  },
  gente: {
    title: 'Apunta a tu gente.',
    text: 'Tu equipo ya tiene la herramienta. Le falta un método común y reglas claras. Eso se resuelve con un taller sobre su propio trabajo.',
  },
  proceso: {
    title: 'Apunta a tu proceso.',
    text: 'Hay trabajo manual que se repite y frena al resto. Eso se resuelve con software que haga esa parte y le deje la decisión a tu equipo.',
  },
  ambos: {
    title: 'Apunta a los dos.',
    text: 'Es común. La auditoría te dice cuál va primero, para que no pagues por resolver todo a la vez.',
  },
}

export function diagnose(marked) {
  const count = (kind) => SIGNS.filter((s) => s.kind === kind && marked.includes(s.id)).length
  const gente = count('gente')
  const proceso = count('proceso')
  let key = 'vacio'
  if (gente || proceso) {
    if (gente && proceso && Math.abs(gente - proceso) < 2) key = 'ambos'
    else key = gente > proceso ? 'gente' : 'proceso'
  }
  return { key, gente, proceso }
}

export const SERVICES = [
  {
    id: 'auditoria',
    verb: 'Auditamos',
    name: 'Auditoría a la medida',
    problem: 'Quieres usar IA y no sabes por dónde empezar.',
    get: 'Un documento con lo que conviene resolver, en qué orden y por qué. Es tuyo aunque no sigas con nosotros.',
    proofLabel: 'Para empezar',
    proof: 'La Flash revisa un proceso o área con una llamada y un cuestionario.',
  },
  {
    id: 'taller',
    verb: 'Capacitamos',
    name: 'Taller a la medida',
    problem: 'Tu equipo usa IA sin método, o todavía no la usa.',
    get: 'Dos sesiones sobre el trabajo real de tu equipo: qué pedirle a la IA, cómo verificarlo y qué no compartir nunca.',
    proofLabel: 'Qué necesitas',
    proof: 'Ganas de probar. No hace falta saber de tecnología.',
  },
  {
    id: 'software',
    verb: 'Construimos',
    name: 'Software a la medida',
    problem: 'Un proceso manual te cuesta horas todos los días.',
    get: 'Un primer alcance corto, funcionando y conectado con lo que ya usas. Lo siguiente se decide con resultados a la vista.',
    proofLabel: 'Qué necesitas',
    proof: 'Contarnos cómo lo haces hoy. De la parte técnica nos ocupamos nosotros.',
  },
]

// Solo trabajo entregado y con nombre publicable (ver src/data/cases.js).
export const CASES = [
  {
    id: 'abad',
    name: 'Grupo Gráfico Abad',
    industry: 'Imprenta y empaque',
    what: 'Un equipo sin perfil técnico aprendió a usar IA sobre los flujos reales de su imprenta, en dos sesiones.',
    result: 'Calificó el taller con 10/10.',
  },
  {
    id: 'pulse',
    name: 'PULSE: Beat & Burn',
    industry: 'Fitness',
    what: 'Construimos desde cero la app donde sus clientes compran créditos y reservan clases.',
    result: 'Agenda, instructores, pagos y reportes en un solo lugar.',
  },
  {
    id: 'agensitur',
    name: 'Agensitur',
    industry: 'Agencia de viajes',
    what: 'Un taller intensivo de cuatro horas, preparado para la forma en que trabaja una agencia.',
    result: 'Las bases de la IA para todo el equipo, en una sola sesión.',
  },
  {
    id: 'glipy',
    name: 'Glipy',
    industry: 'Salud, producto propio',
    what: 'Nuestra app para llevar el control de medicación GLP-1, en español y para iOS y Android.',
    result: 'Registrar una dosis toma menos de 10 segundos.',
  },
]
