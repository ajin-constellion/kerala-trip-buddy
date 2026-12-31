// True 3D perspective WebGL2 renderer for the Kerala Trip Buddy intro.
// Draws a curved corridor of floating 3D destination cards, a volumetric depth
// particle field, and a two-panel 3D glass portal finale. The host owns the
// camera timeline; this module only consumes a per-frame state object.

const FOV_Y = (55 * Math.PI) / 180
const NEAR = 0.1
const FAR = 60
const PARTICLE_COUNT = 108
const PARTICLE_SPAN = 24

// 6 cards staggered along a curved Z corridor (x, y, z, rotX, rotY, rotZ, width, height).
export const INTRO_CARDS = [
  { x: -0.78, y: 0.24, z: -3.2, rx: 0.03, ry: 0.24, rz: -0.07, w: 2.46, h: 1.56 },
  { x: 0.86, y: -0.20, z: -6.1, rx: -0.03, ry: -0.27, rz: 0.06, w: 2.46, h: 1.56 },
  { x: -0.92, y: -0.16, z: -9.0, rx: 0.04, ry: 0.28, rz: -0.06, w: 2.46, h: 1.56 },
  { x: 0.78, y: 0.30, z: -11.9, rx: -0.04, ry: -0.25, rz: 0.07, w: 2.46, h: 1.56 },
  { x: -0.68, y: -0.26, z: -14.8, rx: 0.03, ry: 0.22, rz: -0.05, w: 2.46, h: 1.56 },
  { x: 0.0, y: 0.02, z: -17.8, rx: 0.0, ry: 0.0, rz: 0.0, w: 2.62, h: 1.66 },
]

const CARD_VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform vec3 uNormal;
uniform int uClipSpace;

out vec2 vUv;
out vec3 vWorldPos;
out vec3 vNormal;
out float vDepth;

void main() {
  vUv = aUv;
  if (uClipSpace == 1) {
    gl_Position = vec4(aPos * 2.0, 0.999, 1.0);
    vWorldPos = vec3(aPos * 2.0, 0.0);
    vNormal = vec3(0.0, 0.0, 1.0);
    vDepth = 1.0;
    return;
  }
  vec4 world = uModel * vec4(aPos, 0.0, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(uNormal);
  vec4 clip = uViewProj * world;
  vDepth = max(clip.w, 0.0);
  gl_Position = clip;
}`

const CARD_FRAGMENT_SHADER = `#version 300 es
%%PRECISION%% float;
in vec2 vUv;
in vec3 vWorldPos;
in vec3 vNormal;
in float vDepth;
out vec4 fragColor;

uniform vec3 uCameraPos;
uniform vec3 uFogColor;
uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform vec2 uCardSize;
uniform vec4 uTint;
uniform vec4 uUvRange;
uniform float uRadius;
uniform float uAlpha;
uniform float uFresnel;
uniform float uVignette;
uniform int uMode; // 0 = card, 1 = shadow, 2 = backdrop, 3 = portal

const vec3 CREAM = vec3(0.9922, 0.9686, 0.8941);
const vec3 CORAL = vec3(1.0, 0.3529, 0.4314);
const vec3 NAVY = vec3(0.0314, 0.0392, 0.1569);

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 coverUV(vec2 uv, vec2 texSize, vec2 cardSize) {
  float cardAspect = cardSize.x / max(cardSize.y, 0.001);
  float texAspect = texSize.x / max(texSize.y, 0.001);
  vec2 fit = vec2(1.0);
  if (cardAspect > texAspect) fit.y = texAspect / cardAspect;
  else fit.x = cardAspect / texAspect;
  return (uv - 0.5) * fit + 0.5;
}

// Rounded-rectangle SDF in card-height units for uniform corner radii.
float roundedSDF(vec2 uv, float aspect, float radius) {
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 b = vec2(0.5 * aspect, 0.5) - vec2(radius);
  vec2 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

void main() {
  if (uMode == 2) {
    vec2 c = (vUv - vec2(0.5, 0.56)) * vec2(1.7, 1.9);
    float glow = exp(-dot(c, c) * 2.1);
    float vig = smoothstep(0.05, 0.9, length((vUv - 0.5) * vec2(1.2, 1.0)));
    vec3 col = mix(vec3(0.065, 0.060, 0.205), NAVY * 0.72, vig);
    col += vec3(0.28, 0.15, 0.10) * glow * 0.55;
    col += (hash21(gl_FragCoord.xy * 0.6) - 0.5) * 0.022;
    float a = clamp(uAlpha, 0.0, 1.0);
    fragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
    return;
  }

  float aspect = uCardSize.x / max(uCardSize.y, 0.001);
  float d = roundedSDF(vUv, aspect, uMode == 3 ? 0.0 : uRadius);
  float aa = max(fwidth(d), 0.0015);
  float shape = 1.0 - smoothstep(-aa, aa, d);

  if (uMode == 1) {
    float soft = exp(-max(d, 0.0) * 13.0);
    float a = (shape * 0.26 + soft * 0.10) * uAlpha;
    fragColor = vec4(vec3(0.010, 0.012, 0.055) * a, a);
    return;
  }

  if (shape < 0.001) discard;

  vec2 tuv = uMode == 3
    ? mix(uUvRange.xy, uUvRange.zw, vUv)
    : coverUV(vUv, uTexSize, uCardSize);
  vec3 col = texture(uTex, clamp(tuv, 0.001, 0.999)).rgb * uTint.rgb;

  // Cinematic grade + soft vignette + bottom scrim.
  col = (col - 0.5) * 1.05 + 0.5;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, 1.08);
  float vig = 1.0 - uVignette * 0.42 * smoothstep(0.25, 0.84, length((vUv - 0.5) * vec2(1.1, 1.25)));
  col *= vig;
  col = mix(col, NAVY, (1.0 - vUv.y) * 0.13);

  // Glass specular rim / Fresnel edge highlight.
  vec3 viewDir = normalize(uCameraPos - vWorldPos);
  float fres = pow(1.0 - abs(dot(viewDir, normalize(vNormal))), 2.2);
  float edge = 1.0 - smoothstep(-0.055, 0.0, d);
  float rim = (fres * 0.58 + edge * 0.42) * uFresnel;
  vec3 rimTint = mix(CREAM, CORAL, smoothstep(0.15, 0.85, vUv.x));
  col += rimTint * rim * 0.40;

  // Depth-based atmospheric fog.
  float fog = 1.0 - exp(-max(vDepth - 1.2, 0.0) * 0.055);
  col = mix(col, uFogColor, clamp(fog, 0.0, 0.76));
  col += vec3(0.20, 0.12, 0.08) * fog * 0.14;

  float a = shape * clamp(uAlpha * uTint.a, 0.0, 1.0);
  fragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`

const PARTICLE_VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 2) in vec4 aParticle; // x, y, zBase, seed

uniform mat4 uViewProj;
uniform vec3 uCameraPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uTime;
uniform float uSpan;
uniform float uAlpha;
uniform float uPointScale;

out vec2 vUv;
out vec3 vTint;
out float vAlpha;

const vec3 GOLD = vec3(1.0, 0.82, 0.54);
const vec3 CREAM = vec3(0.9922, 0.9686, 0.8941);
const vec3 CORAL = vec3(1.0, 0.3529, 0.4314);

float hash11(float p) {
  return fract(sin(p * 127.1) * 43758.5453);
}

void main() {
  float seed = aParticle.w;
  float zRel = mod(aParticle.z - uCameraPos.z + uSpan, uSpan);
  vec3 center = vec3(
    aParticle.x + 0.16 * sin(uTime * (0.35 + seed * 0.4) + seed * 12.0),
    aParticle.y + 0.12 * cos(uTime * (0.30 + seed * 0.5) + seed * 9.0),
    uCameraPos.z - zRel + 0.4
  );
  float dist = max(0.35, uCameraPos.z - center.z);
  float size = (0.016 + 0.036 * hash11(seed + 3.7)) * uPointScale;
  float depthFade = smoothstep(0.35, 1.6, dist) * (1.0 - smoothstep(15.0, 23.0, dist));
  vAlpha = depthFade * uAlpha * (0.55 + 0.45 * hash11(seed + 9.1));
  vUv = aCorner + 0.5;
  float variant = hash11(seed + 21.3);
  vTint = variant < 0.45 ? GOLD : (variant < 0.80 ? CREAM : CORAL);
  vec3 world = center + (uCamRight * aCorner.x + uCamUp * aCorner.y) * size;
  gl_Position = uViewProj * vec4(world, 1.0);
}`

const PARTICLE_FRAGMENT_SHADER = `#version 300 es
%%PRECISION%% float;
in vec2 vUv;
in vec3 vTint;
in float vAlpha;
out vec4 fragColor;

void main() {
  vec2 p = vUv - 0.5;
  float r2 = dot(p, p);
  float glow = exp(-r2 * 26.0);
  float core = exp(-r2 * 110.0);
  float a = (glow * 0.55 + core * 0.90) * vAlpha;
  fragColor = vec4(vTint * a, a);
}`

const CARD_UNIFORMS = [
  'uViewProj', 'uModel', 'uNormal', 'uClipSpace', 'uCameraPos', 'uFogColor',
  'uTex', 'uTexSize', 'uCardSize', 'uTint', 'uUvRange', 'uRadius',
  'uAlpha', 'uFresnel', 'uVignette', 'uMode',
]
const PARTICLE_UNIFORMS = [
  'uViewProj', 'uCameraPos', 'uCamRight', 'uCamUp', 'uTime',
  'uSpan', 'uAlpha', 'uPointScale',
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

function linkProgram(gl, vsSource, fsSource) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource)
  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(`Intro WebGL2 program link failed: ${log}`)
  }
  return program
}

function perspective(out, fov, aspect, near, far) {
  const f = 1 / Math.tan(fov * 0.5)
  const nf = 1 / (near - far)
  out.fill(0)
  out[0] = f / aspect
  out[5] = f
  out[10] = (far + near) * nf
  out[11] = -1
  out[14] = 2 * far * near * nf
}

function mul4(out, a, b) {
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3]
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3
    }
  }
}

// Builds a column-major model matrix from position, Euler XYZ rotation and scale.
function writeModel(out, x, y, z, rx, ry, rz, sx, sy) {
  const cx = Math.cos(rx), sxr = Math.sin(rx)
  const cy = Math.cos(ry), syr = Math.sin(ry)
  const cz = Math.cos(rz), szr = Math.sin(rz)

  // R = Ry * Rx * Rz (row-major)
  const r00 = cy * cz + syr * sxr * szr
  const r01 = -cy * szr + syr * sxr * cz
  const r02 = syr * cx
  const r10 = cx * szr
  const r11 = cx * cz
  const r12 = -sxr
  const r20 = -syr * cz + cy * sxr * szr
  const r21 = syr * szr + cy * sxr * cz
  const r22 = cy * cx

  out[0] = r00 * sx; out[1] = r10 * sx; out[2] = r20 * sx; out[3] = 0
  out[4] = r01 * sy; out[5] = r11 * sy; out[6] = r21 * sy; out[7] = 0
  out[8] = r02;      out[9] = r12;      out[10] = r22;     out[11] = 0
  out[12] = x;       out[13] = y;       out[14] = z;       out[15] = 1
  return [r02, r12, r22]
}

// Builds a column-major model matrix directly from an orthonormal basis.
function writeBasisModel(out, right, up, normal, center, sx, sy) {
  out[0] = right[0] * sx; out[1] = right[1] * sx; out[2] = right[2] * sx; out[3] = 0
  out[4] = up[0] * sy;    out[5] = up[1] * sy;    out[6] = up[2] * sy;    out[7] = 0
  out[8] = normal[0];     out[9] = normal[1];     out[10] = normal[2];    out[11] = 0
  out[12] = center[0];    out[13] = center[1];    out[14] = center[2];    out[15] = 1
}

function makeParticles(count) {
  const data = new Float32Array(count * 4)
  let seed = 0x5eed1234
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < count; i++) {
    data[i * 4] = (rand() - 0.5) * 6.4
    data[i * 4 + 1] = (rand() - 0.5) * 4.2
    data[i * 4 + 2] = rand() * PARTICLE_SPAN
    data[i * 4 + 3] = rand()
  }
  return data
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
  const cardFs = CARD_FRAGMENT_SHADER.replace('%%PRECISION%%', precision)
  const particleFs = PARTICLE_FRAGMENT_SHADER.replace('%%PRECISION%%', precision)

  let cardProgram, particleProgram
  try {
    cardProgram = linkProgram(gl, CARD_VERTEX_SHADER, cardFs)
    particleProgram = linkProgram(gl, PARTICLE_VERTEX_SHADER, particleFs)
  } catch (err) {
    console.warn('[intro] WebGL2 unavailable, falling back to CSS 3D:', err)
    return null
  }

  const cardLoc = {}
  const particleLoc = {}
  for (let i = 0; i < CARD_UNIFORMS.length; i++) cardLoc[CARD_UNIFORMS[i]] = gl.getUniformLocation(cardProgram, CARD_UNIFORMS[i])
  for (let i = 0; i < PARTICLE_UNIFORMS.length; i++) particleLoc[PARTICLE_UNIFORMS[i]] = gl.getUniformLocation(particleProgram, PARTICLE_UNIFORMS[i])

  gl.useProgram(cardProgram)
  gl.uniform1i(cardLoc.uTex, 0)
  gl.uniform1i(cardLoc.uClipSpace, 0)
  gl.uniform1i(cardLoc.uMode, 0)

  // Unit card quad (x, y, u, v) shared by card, shadow, backdrop and portal draws.
  const quadData = new Float32Array([
    -0.5, -0.5, 0, 0,
     0.5, -0.5, 1, 0,
     0.5,  0.5, 1, 1,
    -0.5, -0.5, 0, 0,
     0.5,  0.5, 1, 1,
    -0.5,  0.5, 0, 1,
  ])
  const quadVbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo)
  gl.bufferData(gl.ARRAY_BUFFER, quadData, gl.STATIC_DRAW)

  const quadVao = gl.createVertexArray()
  gl.bindVertexArray(quadVao)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8)

  const particleData = makeParticles(PARTICLE_COUNT)
  const particleVbo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, particleVbo)
  gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.STATIC_DRAW)

  const particleVao = gl.createVertexArray()
  gl.bindVertexArray(particleVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0)
  gl.bindBuffer(gl.ARRAY_BUFFER, particleVbo)
  gl.enableVertexAttribArray(2)
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 16, 0)
  gl.vertexAttribDivisor(2, 1)
  gl.bindVertexArray(null)

  // One texture per destination scene plus a dark fallback pixel.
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

  const proj = new Float32Array(16)
  const view = new Float32Array(16)
  const viewProj = new Float32Array(16)
  const model = new Float32Array(16)
  const shadowModel = new Float32Array(16)
  const portalModel = new Float32Array(16)
  const order = Array.from({ length: sceneCount }, (_, i) => i)
  const depths = new Float32Array(sceneCount)
  const cameraPos = [0, 0, 0]
  const rightVec = [1, 0, 0]
  const upVec = [0, 1, 0]
  const fwdVec = [0, 0, -1]
  const portalRight = [1, 0, 0]
  const portalNormal = [0, 0, 1]
  const portalCenter = [0, 0, 0]

  let lost = false
  let disposed = false
  let aspect = 1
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
    aspect = cw / ch
    gl.viewport(0, 0, cw, ch)
    perspective(proj, FOV_Y, aspect, NEAR, FAR)
  }

  function uploadTexture(index, img) {
    if (lost || disposed || index < 0 || index >= textures.length) return false
    try {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, textures[index])
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      if (gl.getError() !== gl.NO_ERROR) return false
      texSizes[index * 2] = img.naturalWidth || img.width || 1
      texSizes[index * 2 + 1] = img.naturalHeight || img.height || 1
      return true
    } catch {
      return false
    }
  }

  function bindTexture(index) {
    const i = index >= 0 && index < textures.length ? Math.round(index) : 0
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, textures[i])
    gl.uniform2f(cardLoc.uTexSize, texSizes[i * 2], texSizes[i * 2 + 1])
  }

  function drawQuad(mode, alpha, texIndex, cardW, cardH, fresnel, radius, uvRange, tintRgb = 1) {
    gl.uniform1i(cardLoc.uMode, mode)
    gl.uniform1i(cardLoc.uClipSpace, mode === 2 ? 1 : 0)
    gl.uniform1f(cardLoc.uAlpha, alpha)
    gl.uniform1f(cardLoc.uFresnel, fresnel)
    gl.uniform1f(cardLoc.uRadius, radius)
    gl.uniform1f(cardLoc.uVignette, mode === 3 ? 0.6 : 0.95)
    gl.uniform2f(cardLoc.uCardSize, cardW, cardH)
    gl.uniform4f(cardLoc.uTint, tintRgb, tintRgb, tintRgb, 1)
    gl.uniform4f(cardLoc.uUvRange, uvRange[0], uvRange[1], uvRange[2], uvRange[3])
    if (mode !== 1 && mode !== 2) bindTexture(texIndex)
    gl.uniformMatrix4fv(cardLoc.uModel, false, mode === 2 ? proj : model)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  function render(state) {
    if (lost || disposed || !state) return false

    const camX = state.camX || 0
    const camY = state.camY || 0
    const camZ = state.camZ || 0
    const yaw = state.yaw || 0
    const pitch = state.pitch || 0
    const roll = state.roll || 0
    const revealT = state.revealT || 0
    const time = state.time || 0
    const backdropAlpha = state.backdropAlpha == null ? 1 : state.backdropAlpha
    const cardFade = state.cardFade == null ? 1 : state.cardFade

    cameraPos[0] = camX
    cameraPos[1] = camY
    cameraPos[2] = camZ

    const cy = Math.cos(yaw), sy = Math.sin(yaw)
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const f0 = [sy * cp, sp, -cy * cp]
    const r0 = [cy, 0, sy]
    const u0 = [-sy * sp, cp, cy * sp]
    const cr = Math.cos(roll), sr = Math.sin(roll)
    for (let i = 0; i < 3; i++) {
      rightVec[i] = r0[i] * cr + u0[i] * sr
      upVec[i] = u0[i] * cr - r0[i] * sr
      fwdVec[i] = f0[i]
    }

    // View matrix rows: right, up, -forward.
    view[0] = rightVec[0]; view[4] = rightVec[1]; view[8] = rightVec[2]
    view[1] = upVec[0];    view[5] = upVec[1];    view[9] = upVec[2]
    view[2] = -fwdVec[0];  view[6] = -fwdVec[1];  view[10] = -fwdVec[2]
    view[3] = 0;           view[7] = 0;           view[11] = 0; view[15] = 1
    view[12] = -(rightVec[0] * camX + rightVec[1] * camY + rightVec[2] * camZ)
    view[13] = -(upVec[0] * camX + upVec[1] * camY + upVec[2] * camZ)
    view[14] = fwdVec[0] * camX + fwdVec[1] * camY + fwdVec[2] * camZ
    mul4(viewProj, proj, view)

    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(cardProgram)
    gl.bindVertexArray(quadVao)
    gl.uniformMatrix4fv(cardLoc.uViewProj, false, viewProj)
    gl.uniform3fv(cardLoc.uCameraPos, cameraPos)
    gl.uniform3f(cardLoc.uFogColor, 0.055, 0.052, 0.18)
    gl.uniform1i(cardLoc.uClipSpace, 0)

    // 1) Deep-space atmospheric backdrop (fades out as the portal opens).
    if (backdropAlpha > 0.002) {
      drawQuad(2, backdropAlpha, 0, 2, 2, 0, 0, [0, 0, 1, 1])
    }

    // 2) Depth-sorted 3D destination cards + their soft cast shadows.
    const count = Math.min(sceneCount, INTRO_CARDS.length)
    for (let i = 0; i < count; i++) {
      const card = INTRO_CARDS[i]
      depths[i] = (card.x - camX) * fwdVec[0] + (card.y - camY) * fwdVec[1] + (card.z - camZ) * fwdVec[2]
      order[i] = i
    }
    order.sort((a, b) => depths[b] - depths[a])

    for (let k = 0; k < count; k++) {
      const i = order[k]
      const depth = depths[i]
      if (depth <= 0.45 || depth > FAR) continue
      const card = INTRO_CARDS[i]
      const nearFade = Math.min(1, (depth - 0.45) / 0.85)
      const farFade = 1 - Math.max(0, Math.min(1, (depth - 15) / 12))
      const alpha = cardFade * nearFade * farFade
      if (alpha < 0.004) continue

      // Soft drop shadow slightly behind the card in perspective.
      const normal = writeModel(
        shadowModel,
        card.x - 0.06, card.y - 0.09, card.z - 0.10,
        card.rx, card.ry, card.rz,
        card.w * 1.06, card.h * 1.07,
      )
      gl.uniformMatrix4fv(cardLoc.uModel, false, shadowModel)
      gl.uniform3fv(cardLoc.uNormal, normal)
      drawQuad(1, alpha, i, card.w * 1.06, card.h * 1.07, 0, 0.085, [0, 0, 1, 1])

      const cardNormal = writeModel(
        model, card.x, card.y, card.z, card.rx, card.ry, card.rz, card.w, card.h,
      )
      gl.uniformMatrix4fv(cardLoc.uModel, false, model)
      gl.uniform3fv(cardLoc.uNormal, cardNormal)
      drawQuad(0, alpha, i, card.w, card.h, 1.0, 0.085, [0, 0, 1, 1])
    }

    // 3) Volumetric 3D depth particles drifting around the camera.
    if (state.particleAlpha > 0.002) {
      gl.useProgram(particleProgram)
      gl.bindVertexArray(particleVao)
      gl.uniformMatrix4fv(particleLoc.uViewProj, false, viewProj)
      gl.uniform3fv(particleLoc.uCameraPos, cameraPos)
      gl.uniform3fv(particleLoc.uCamRight, rightVec)
      gl.uniform3fv(particleLoc.uCamUp, upVec)
      gl.uniform1f(particleLoc.uTime, time)
      gl.uniform1f(particleLoc.uSpan, PARTICLE_SPAN)
      gl.uniform1f(particleLoc.uAlpha, state.particleAlpha)
      gl.uniform1f(particleLoc.uPointScale, isMobile ? 0.82 : 1.0)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, PARTICLE_COUNT)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    }

    gl.bindVertexArray(null)
    return true
  }

  function dispose() {
    if (disposed) return
    disposed = true
    canvas.removeEventListener('webglcontextlost', onLost, false)
    if (!lost) {
      for (let i = 0; i < textures.length; i++) gl.deleteTexture(textures[i])
      gl.deleteBuffer(quadVbo)
      gl.deleteBuffer(particleVbo)
      gl.deleteVertexArray(quadVao)
      gl.deleteVertexArray(particleVao)
      gl.deleteProgram(cardProgram)
      gl.deleteProgram(particleProgram)
    }
  }

  resize(window.innerWidth, window.innerHeight, window.innerWidth <= 768)

  return {
    ready: true,
    uploadTexture,
    render,
    resize,
    dispose,
    isLost: () => lost,
    particleCount: PARTICLE_COUNT,
  }
}
