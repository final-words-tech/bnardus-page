const lines = [
  'Builds things with AI agents at BuildLoft.',
  'Find me on GitHub: BvdMerwe.',
  'Ships small web apps on self-hosted infrastructure.',
  'Say hi in the Big Brainz Discord.',
];

const tagline = document.getElementById('tagline');
const next = document.getElementById('next');
let i = 0;
let swapTimer;

function show(index) {
  tagline.classList.add('swap');
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    i = index;
    tagline.textContent = lines[i];
    tagline.classList.remove('swap');
  }, 180);
}

next.addEventListener('click', () => show((i + 1) % lines.length));

// Gentle auto-rotation until the visitor takes over.
const auto = setInterval(() => show((i + 1) % lines.length), 6000);
next.addEventListener('click', () => clearInterval(auto), { once: true });

// --- Aurora shader background -------------------------------------------------

const canvas = document.getElementById('aurora');
const gl = canvas && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));

if (gl) {
  const vertexSrc =
    'attribute vec2 a_pos;' +
    'void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }';

  const uniforms = {
    u_colA: [0x7c / 255, 0x5c / 255, 0xff / 255],
    u_colB: [0x21 / 255, 0xd4 / 255, 0xb4 / 255],
    u_base: [0x0b / 255, 0x0d / 255, 0x12 / 255],
    u_intensity: 1,
    u_speed: 1,
    u_scale: 0.85,
    u_warp: 2.2,
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('Aurora shader failed:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function start(fragmentSrc) {
    const vs = compile(gl.VERTEX_SHADER, vertexSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Aurora program failed:', gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uLoc = {
      u_colA: gl.getUniformLocation(program, 'u_colA'),
      u_colB: gl.getUniformLocation(program, 'u_colB'),
      u_base: gl.getUniformLocation(program, 'u_base'),
      u_intensity: gl.getUniformLocation(program, 'u_intensity'),
      u_speed: gl.getUniformLocation(program, 'u_speed'),
      u_scale: gl.getUniformLocation(program, 'u_scale'),
      u_warp: gl.getUniformLocation(program, 'u_warp'),
    };

    for (const [name, value] of Object.entries(uniforms)) {
      if (uLoc[name]) {
        if (Array.isArray(value)) gl.uniform3fv(uLoc[name], value);
        else gl.uniform1f(uLoc[name], value);
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uResolution, canvas.width, canvas.height);
    }

    const startTime = performance.now();
    let raf = 0;

    function frame(now) {
      resize();
      gl.uniform1f(uTime, reducedMotion ? 0 : (now - startTime) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reducedMotion) raf = requestAnimationFrame(frame);
    }

    resize();
    frame(startTime);

    window.addEventListener('resize', () => {
      resize();
      if (reducedMotion) frame(startTime);
    });

    document.addEventListener('visibilitychange', () => {
      if (reducedMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        raf = requestAnimationFrame(frame);
      }
    });
  }

  fetch('aurora.glsl?v=2')
    .then((res) => (res.ok ? res.text() : Promise.reject(new Error('Failed to load aurora.glsl'))))
    .then(start)
    .catch((err) => console.warn('Aurora background unavailable:', err));
}
