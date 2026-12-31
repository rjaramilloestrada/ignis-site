import { useEffect, useRef, useState } from 'react'

// Las tres piezas del isotipo de IGNIS, convertidas en puertas. Todo (forma,
// hojas, fuego y zoom) se dibuja en un solo shader para que los bordes sigan
// nítidos al atravesar la puerta. Coordenadas: las del favicon.svg.
//
// `slotRef` marca en el layout dónde va el isotipo; `progressRef` (0..1) es el
// avance del scroll; `focusRef` es la puerta señalada (-1 = ninguna).

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform vec2 uCenter;
uniform float uScale;
uniform float uBase;
uniform float uTime;
uniform float uPass;
uniform vec3 uOpen;
uniform vec3 uGlow;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.15; }

// Degradado térmico de la marca en franjas planas; la última es Paper.
vec3 band(float h) {
  if (h < 0.16) return vec3(0.545, 0.133, 0.137);
  if (h < 0.34) return vec3(0.784, 0.192, 0.227);
  if (h < 0.52) return vec3(0.847, 0.290, 0.165);
  if (h < 0.70) return vec3(0.910, 0.384, 0.102);
  if (h < 0.86) return vec3(0.953, 0.604, 0.239);
  if (h < 1.06) return vec3(1.000, 0.831, 0.376);
  return vec3(0.980, 0.965, 0.945);
}

float edge(float d) { return clamp(d * uScale * uDpr + 0.5, 0.0, 1.0); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 iso = (px - uCenter) / uScale + vec2(98.0, 122.0);

  float zoom = uScale / uBase;
  vec2 q = (px - uCenter) / (uBase * pow(zoom, 0.45)) + vec2(98.0, 122.0);
  float height = clamp((230.0 - q.y) / 216.0, -0.2, 1.2);
  vec2 f = vec2(q.x * 0.045, q.y * 0.02 + uTime * 0.42);
  float warp = fbm(f + vec2(0.0, uTime * 0.12));
  float flame = fbm(f + warp * 1.5);
  float heat = height * 0.62 + (flame - 0.5) * 1.15 + 0.2;

  vec3 color = vec3(0.102, 0.086, 0.071); // Ink
  for (int i = 0; i < 3; i++) {
    float x0 = i == 0 ? 30.0 : i == 1 ? 78.0 : 126.0;
    float top = i == 0 ? 106.0 : i == 1 ? 30.0 : 126.0;
    float open = i == 0 ? uOpen.x : i == 1 ? uOpen.y : uOpen.z;
    float glow = i == 0 ? uGlow.x : i == 1 ? uGlow.y : uGlow.z;
    float u = iso.x - x0;
    float slant = u * 0.4;
    float shape = edge(u) * edge(40.0 - u) * edge(iso.y - (top - slant)) * edge((230.0 - slant) - iso.y);
    if (shape <= 0.0) continue;
    float lit = edge(open * 40.0 - u);
    vec3 fire = band(heat + glow + uPass * 1.5);
    color = mix(color, mix(vec3(0.196, 0.165, 0.137), fire, lit), shape);
  }
  gl_FragColor = vec4(color, 1.0);
}`

const easeOut = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4)

function compile(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

export default function Doors({ slotRef, progressRef, focusRef }) {
  const canvasRef = useRef(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const slot = slotRef.current
    if (!canvas || !slot) return undefined
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
    const program = gl && compile(gl)
    if (!program) {
      setFallback(true)
      return undefined
    }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = Object.fromEntries(
      ['uRes', 'uDpr', 'uCenter', 'uScale', 'uBase', 'uTime', 'uPass', 'uOpen', 'uGlow'].map((n) => [
        n,
        gl.getUniformLocation(program, n),
      ])
    )

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = motionQuery.matches
    const glow = [0, 0, 0]
    let raf = 0
    let visible = true
    let start = 0
    let box = { w: 1, h: 1, dpr: 1, cx: 0, cy: 0, base: 1 }

    const measure = () => {
      const c = canvas.getBoundingClientRect()
      const s = slot.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, c.width < 768 ? 2 : 1.5)
      box = {
        w: c.width,
        h: c.height,
        dpr,
        cx: s.left - c.left + s.width / 2,
        cy: s.top - c.top + s.height / 2,
        base: s.width / 136,
      }
      canvas.width = Math.round(c.width * dpr)
      canvas.height = Math.round(c.height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const draw = (now) => {
      raf = 0
      if (!start) start = now
      const t = (now - start) / 1000
      const p = reduced ? 0 : progressRef.current
      const e = p * p * (3 - 2 * p)
      // Escala final: la puerta central cubre la pantalla completa.
      const full = Math.max((box.w * 1.2) / 40, (box.h * 1.35) / 184)
      const travel = Math.min(1, e * 1.6)
      const open = [0.25, 0.1, 0.4].map((d) => (reduced ? 1 : 0.06 + 0.94 * easeOut((t - d) / 1.1)))
      for (let i = 0; i < 3; i++) {
        const target = focusRef.current === i ? 0.24 : 0
        glow[i] = reduced ? target : glow[i] + (target - glow[i]) * 0.1
      }
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uDpr, box.dpr)
      gl.uniform2f(
        u.uCenter,
        box.cx + (box.w / 2 - box.cx) * travel,
        box.cy + (box.h / 2 - box.cy) * travel
      )
      gl.uniform1f(u.uScale, box.base * Math.pow(full / box.base, e))
      gl.uniform1f(u.uBase, box.base)
      gl.uniform1f(u.uTime, reduced ? 4 : t + 4)
      gl.uniform1f(u.uPass, Math.max(0, (p - 0.6) / 0.4))
      gl.uniform3f(u.uOpen, ...open)
      gl.uniform3f(u.uGlow, ...glow)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!reduced) wake()
    }
    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw)
    }

    const onMotion = () => {
      reduced = motionQuery.matches
      wake()
    }
    const onLost = (event) => {
      event.preventDefault()
      setFallback(true)
    }
    const resize = new ResizeObserver(() => {
      measure()
      wake()
    })
    resize.observe(canvas)
    resize.observe(slot)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', wake)
    motionQuery.addEventListener('change', onMotion)
    canvas.addEventListener('webglcontextlost', onLost)
    // Las fuentes mueven el layout y con él la posición del isotipo.
    document.fonts?.ready.then(() => {
      measure()
      wake()
    })
    measure()
    wake()

    return () => {
      visible = false
      cancelAnimationFrame(raf)
      resize.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
      motionQuery.removeEventListener('change', onMotion)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [slotRef, progressRef, focusRef])

  return (
    <>
      <canvas ref={canvasRef} className="doors-canvas" hidden={fallback} aria-hidden="true" />
      {fallback && <img className="doors-fallback" src="/favicon.svg" alt="" />}
    </>
  )
}
