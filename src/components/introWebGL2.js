// Single-pass WebGL2 compositor for the Kerala Trip Buddy intro.
// All timeline state comes from the freestanding Blood WASM engine as a 54-f32 array.

const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `#version 300 es
%%PRECISION%% float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uIsMobile;
uniform sampler2D uTexFrom;
uniform sampler2D uTexTo;
uniform sampler2D uTexFinal;
uniform vec2 uFromSize;
uniform vec2 uToSize;
uniform vec2 uFinalSize;
uniform float uMode;
uniform float uTransitionT;
uniform float uFromScale;
uniform float uToScale;
uniform vec2 uFromOffset;
uniform vec2 uToOffset;
uniform float uToRotZ;
uniform float uFromDim;
uniform float uToDim;
uniform float uOpening;
uniform float uStageAlpha;
uniform float uCurtainSlide;
uniform vec4 uWaveA;
uniform vec4 uWaveB;
uniform vec4 uWaveC;
uniform vec4 uWaveD;
uniform float uSheenX;
uniform float uSheenAlpha;
uniform float uFlashAlpha;

const vec3 SCRIM = vec3(0.0314, 0.0392, 0.1569);
const vec3 CREAM = vec3(0.9922, 0.9686, 0.8941);
const vec3 CORAL = vec3(1.0, 0.3529, 0.4314);

// Aspect-ratio cover fit with zoom, CSS-convention offset (+y down) and CSS rotation (clockwise).
vec2 coverUV(vec2 uv, vec2 texSize, vec2 res, float scale, vec2 offset, float rotZ) {
  float screenAspect = res.x / max(res.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 fit = vec2(1.0);
  if (screenAspect > texAspect) {
    fit.y = texAspect / screenAspect;
  } else {
    fit.x = screenAspect / texAspect;
  }
  vec2 p = uv - 0.5 - vec2(offset.x, -offset.y);
  float a = -rotZ;
  float c = cos(a);
  float s = sin(a);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  return p * (fit / max(scale, 1.0)) + 0.5;
}

float transitionMask(vec2 uv, float mode, float t, float aspect) {
  if (mode < 0.5) return 0.0;
  float f = 0.008;
  if (mode < 1.5) {
    // wipeRight: incoming revealed left -> right
    return 1.0 - smoothstep(t - f, t + f, uv.x);
  } else if (mode < 2.5) {
    // wipeUp: DOM inset(top 100% -> 0%), incoming revealed bottom -> top (vUv.y = 1 at top)
    return 1.0 - smoothstep(t - f, t + f, uv.y);
  } else if (mode < 3.5) {
    // diagonal: slanted polygon(0 0, lead 0, trail 100%, 0 100%)
    float line = uv.x - 0.22 * (1.0 - uv.y) - (-0.22 + 1.52 * t);
    return 1.0 - smoothstep(-f, f, line);
  } else if (mode < 4.5) {
    // iris: circle from center, aspect-corrected in half-diagonal units
    float nd = length((uv - 0.5) * vec2(aspect, 1.0)) / (0.5 * length(vec2(aspect, 1.0)));
    return 1.0 - smoothstep(2.0 * t - 0.025, 2.0 * t + 0.025, nd);
  }
  // whipLeft: incoming revealed right -> left
  return smoothstep(t - f, t + f, uv.x);
}

float linearScrim(vec2 uv) {
  return uv.y > 0.55
    ? mix(0.0, 0.14, (uv.y - 0.55) / 0.45)
    : mix(0.28, 0.0, uv.y / 0.55);
}

vec3 waveLayer(vec2 uv, vec2 res, vec4 w, float variant, out float intensityOut) {
  vec2 c = vec2(0.5 + w.x, 0.5 + w.y);
  vec2 p = uv - c;
  p.x *= res.x / max(res.y, 1.0);
  float a = -w.z;
  float co = cos(a);
  float si = sin(a);
  p = vec2(co * p.x - si * p.y, si * p.x + co * p.y);
  float wave = p.y + 0.065 * sin(p.x * 3.0 + variant * 1.7) + 0.028 * sin(p.x * 6.0 - variant);
  float q = wave / 0.15;
  float band = exp(-q * q);
  float envelope = smoothstep(1.35, 0.15, abs(p.x));
  float intensity = band * envelope * w.w;
  intensityOut = intensity;
  vec3 tint = CREAM;
  if (variant < 0.5) {
    tint = mix(vec3(1.0, 0.769, 0.596), CREAM, exp(-q * q * 3.0));
  } else if (variant < 1.5) {
    tint = mix(vec3(0.647, 0.910, 1.0), vec3(1.0, 0.471, 0.549), smoothstep(-0.5, 0.5, p.x));
    tint = mix(tint, CREAM, exp(-q * q * 4.0) * 0.6);
  } else if (variant < 2.5) {
    tint = mix(vec3(0.745, 1.0, 0.910), CREAM, smoothstep(-0.4, 0.4, p.x));
  } else {
    tint = mix(vec3(1.0, 0.659, 0.502), CORAL, smoothstep(-0.4, 0.4, p.x));
  }
  return tint;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 flashColorAt(vec2 uv, out float flashA) {
  float dist = length((uv - 0.5) * vec2(1.0, 1.1));
  vec3 tint = mix(CREAM, CORAL, smoothstep(0.0, 0.45, dist) * 0.7);
  float gradA = mix(0.9, 0.25, smoothstep(0.0, 0.45, dist)) * (1.0 - smoothstep(0.45, 0.75, dist));
  flashA = gradA * uFlashAlpha;
  return tint;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  vec3 fromCol = texture(uTexFrom, coverUV(uv, uFromSize, uResolution, uFromScale, uFromOffset, 0.0)).rgb * uFromDim;
  vec3 toCol = texture(uTexTo, coverUV(uv, uToSize, uResolution, uToScale, uToOffset, uToRotZ)).rgb * uToDim;
  float mask = uIsMobile > 0.5 ? uTransitionT : transitionMask(uv, uMode, uTransitionT, aspect);
  vec3 col = mix(fromCol, toCol, mask);

  if (uIsMobile < 0.5) {
    // Cinema color grade: contrast(1.04) saturate(1.08)
    col = (col - 0.5) * 1.04 + 0.5;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(lum), col, 1.08);
  }

  // Scrim vignette + vertical gradient
  float vig = smoothstep(0.15, 0.85, length((uv - 0.5) * vec2(1.0, 1.15)));
  float scrimA = clamp(mix(0.08, 0.34, vig) + linearScrim(uv), 0.0, 0.62);
  col = mix(col, SCRIM, scrimA);

  // Warm radial glow (screen blend on desktop, normal faint wash on mobile)
  float gd = length((uv - vec2(0.5, 0.58)) / vec2(0.55, 0.45));
  float glow = (1.0 - smoothstep(0.0, 0.7, gd)) * 0.12;
  if (uIsMobile > 0.5) {
    col = mix(col, vec3(1.0, 0.745, 0.47), glow * 0.4);
  } else {
    col += vec3(1.0, 0.745, 0.47) * glow * (0.45 + 0.5 * abs(sin(uv.x * 3.14159)));
  }

  // 4 glassy wavy glow ribbons
  float wi = 0.0;
  vec3 wt = waveLayer(uv, uResolution, uWaveA, 0.0, wi);
  if (uIsMobile > 0.5) col = mix(col, wt, wi); else col = 1.0 - (1.0 - col) * (1.0 - wt * wi);
  wt = waveLayer(uv, uResolution, uWaveB, 1.0, wi);
  if (uIsMobile > 0.5) col = mix(col, wt, wi); else col = 1.0 - (1.0 - col) * (1.0 - wt * wi);
  wt = waveLayer(uv, uResolution, uWaveC, 2.0, wi);
  if (uIsMobile > 0.5) col = mix(col, wt, wi); else col = 1.0 - (1.0 - col) * (1.0 - wt * wi);
  wt = waveLayer(uv, uResolution, uWaveD, 3.0, wi);
  if (uIsMobile > 0.5) col = mix(col, wt, wi); else col = 1.0 - (1.0 - col) * (1.0 - wt * wi);

  // Luminous diagonal sheen sweep
  float sweep = 0.5 + uSheenX * 0.5;
  float d = (uv.x + uv.y * 0.42) / 1.42;
  float sq = (d - sweep) / 0.11;
  float sheen = exp(-sq * sq) * uSheenAlpha;
  col = mix(col, mix(CREAM, CORAL, 0.35), sheen);

  // Procedural film grain (desktop only; no SVG feTurbulence)
  if (uIsMobile < 0.5) {
    col += (hash21(gl_FragCoord.xy * 0.75) - 0.5) * 0.045 * (1.0 - uOpening);
  }

  float flashA = 0.0;
  vec3 flashC = flashColorAt(uv, flashA);

  if (uOpening < 0.5) {
    col = mix(col, flashC, flashA);
    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // Split-curtain reveal: panels slide outward; central gap is transparent to the live hero.
  float halfSlide = uCurtainSlide * 0.5;
  bool leftPanel = uv.x < 0.5 - halfSlide;
  bool rightPanel = uv.x > 0.5 + halfSlide;
  if (leftPanel || rightPanel) {
    vec3 panel = texture(uTexFinal, coverUV(uv, uFinalSize, uResolution, 1.13, vec2(0.0), 0.0)).rgb;
    panel = mix(panel, SCRIM, linearScrim(uv));
    float edge = leftPanel ? (0.5 - halfSlide) - uv.x : uv.x - (0.5 + halfSlide);
    float bevel = 1.0 - smoothstep(0.0, 0.026, edge);
    panel = mix(panel, vec3(0.0314, 0.0392, 0.1569), bevel * 0.34);
    panel += CREAM * pow(bevel, 6.0) * 0.16;
    panel = mix(panel, flashC, flashA);
    fragColor = vec4(clamp(panel, 0.0, 1.0), 1.0);
  } else {
    // Premultiplied compositing of the fading stage and the crack flash over the page.
    float a = uStageAlpha * (1.0 - flashA) + flashA;
    vec3 pm = col * (uStageAlpha * (1.0 - flashA)) + flashC * flashA;
    fragColor = vec4(clamp(pm, 0.0, 1.0), clamp(a, 0.0, 1.0));
  }
}`

const UNIFORM_NAMES = [
  'uResolution', 'uIsMobile', 'uTexFrom', 'uTexTo', 'uTexFinal',
  'uFromSize', 'uToSize', 'uFinalSize', 'uMode', 'uTransitionT',
  'uFromScale', 'uToScale', 'uFromOffset', 'uToOffset', 'uToRotZ',
  'uFromDim', 'uToDim', 'uOpening', 'uStageAlpha', 'uCurtainSlide',
  'uWaveA', 'uWaveB', 'uWaveC', 'uWaveD',
  'uSheenX', 'uSheenAlpha', 'uFlashAlpha',
]

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Intro WebGL2 shader compile failed: ${log}`)
  }
  return shader
}

export function createIntroWebGL2(canvas, sceneCount = 6, onContextLost) {
  if (!canvas || typeof window === 'undefined') return null

  let gl
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }
  if (!gl) return null

  const high = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)
  const precision = high && high.precision > 0 ? 'highp' : 'mediump'
  const fragSource = FRAGMENT_SHADER.replace('%%PRECISION%%', precision)

  let program
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragSource)
    program = gl.createProgram()
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Intro WebGL2 link failed: ${gl.getProgramInfoLog(program)}`)
    }
  } catch (err) {
    console.warn('[intro] WebGL2 unavailable, falling back to DOM:', err)
    return null
  }

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.useProgram(program)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  const loc = {}
  for (let i = 0; i < UNIFORM_NAMES.length; i++) {
    loc[UNIFORM_NAMES[i]] = gl.getUniformLocation(program, UNIFORM_NAMES[i])
  }
  gl.uniform1i(loc.uTexFrom, 0)
  gl.uniform1i(loc.uTexTo, 1)
  gl.uniform1i(loc.uTexFinal, 2)

  const textures = []
  const texSizes = new Float32Array(sceneCount * 2)
  for (let i = 0; i < sceneCount; i++) {
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([15, 14, 43, 255]))
    textures.push(tex)
    texSizes[i * 2] = 1
    texSizes[i * 2 + 1] = 1
  }

  let lost = false
  let disposed = false
  let isMobile = 0
  const onLost = (e) => {
    e.preventDefault()
    lost = true
    if (typeof onContextLost === 'function') onContextLost()
  }
  canvas.addEventListener('webglcontextlost', onLost, false)

  function resize(w, h, mobileFlag) {
    if (lost || disposed) return
    isMobile = mobileFlag ? 1 : 0
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    const cw = Math.max(1, Math.round(w * dpr))
    const ch = Math.max(1, Math.round(h * dpr))
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    gl.viewport(0, 0, cw, ch)
    gl.useProgram(program)
    gl.uniform2f(loc.uResolution, cw, ch)
    gl.uniform1f(loc.uIsMobile, isMobile ? 1 : 0)
  }

  function uploadTexture(index, img) {
    if (lost || disposed || index < 0 || index >= textures.length) return false
    try {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, textures[index])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      if (gl.getError() !== gl.NO_ERROR) return false
      texSizes[index * 2] = img.naturalWidth || img.width || 1
      texSizes[index * 2 + 1] = img.naturalHeight || img.height || 1
      return true
    } catch {
      return false
    }
  }

  function bindScene(unit, index, sizeLoc) {
    const i = index >= 0 && index < textures.length ? Math.round(index) : 0
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, textures[i])
    gl.uniform2f(sizeLoc, texSizes[i * 2], texSizes[i * 2 + 1])
  }

  function render(s) {
    if (lost || disposed || !s || s.length < 54) return false
    gl.useProgram(program)
    gl.bindVertexArray(vao)

    const fromIdx = s[3]
    const toIdx = s[4]
    const finalIdx = sceneCount - 1
    bindScene(0, fromIdx, loc.uFromSize)
    bindScene(1, toIdx, loc.uToSize)
    bindScene(2, finalIdx, loc.uFinalSize)

    gl.uniform1f(loc.uMode, s[5])
    gl.uniform1f(loc.uTransitionT, s[6])
    gl.uniform1f(loc.uFromScale, s[7])
    gl.uniform1f(loc.uToScale, s[8])
    gl.uniform2f(loc.uFromOffset, s[9], s[10])
    gl.uniform2f(loc.uToOffset, s[11], s[12])
    gl.uniform1f(loc.uToRotZ, s[13])
    gl.uniform1f(loc.uFromDim, s[14])
    gl.uniform1f(loc.uToDim, s[15])
    gl.uniform1f(loc.uOpening, s[16])
    gl.uniform1f(loc.uStageAlpha, s[17])
    gl.uniform1f(loc.uCurtainSlide, s[18])
    gl.uniform4f(loc.uWaveA, s[20], s[21], s[22], s[23])
    gl.uniform4f(loc.uWaveB, s[24], s[25], s[26], s[27])
    gl.uniform4f(loc.uWaveC, s[28], s[29], s[30], s[31])
    gl.uniform4f(loc.uWaveD, s[32], s[33], s[34], s[35])
    gl.uniform1f(loc.uSheenX, s[36])
    gl.uniform1f(loc.uSheenAlpha, s[37])
    gl.uniform1f(loc.uFlashAlpha, s[38])

    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }

  function dispose() {
    if (disposed) return
    disposed = true
    canvas.removeEventListener('webglcontextlost', onLost, false)
    if (!lost) {
      for (let i = 0; i < textures.length; i++) gl.deleteTexture(textures[i])
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }

  resize(window.innerWidth, window.innerHeight, window.innerWidth <= 768)

  return { ready: true, uploadTexture, render, resize, dispose, isLost: () => lost }
}
