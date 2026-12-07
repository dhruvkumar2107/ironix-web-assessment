/** Forge embers: additive point sprites rising through depth, with mouse parallax. */
import * as THREE from "three";

export function createEmbers(host: HTMLElement, opts: { count?: number }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.z = 10;

  const N = opts.count ?? 420;
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  const speed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    seed[i] = Math.random() * 100;
    speed[i] = 0.4 + Math.random() * 1.1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("speed", new THREE.BufferAttribute(speed, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uFade: { value: 1 } },
    vertexShader: `
      attribute float seed; attribute float speed;
      uniform float uTime; uniform float uPx;
      varying float vHeat; varying float vTw;
      void main() {
        vec3 p = position;
        float y = mod(p.y + 7.0 + uTime * speed, 14.0) - 7.0;          // rise and wrap
        p.y = y;
        p.x += sin(uTime * 0.6 + seed) * 0.35 + sin(y * 0.8 + seed) * 0.25; // drift
        vHeat = 1.0 - smoothstep(-7.0, 7.0, y);                           // cool as it rises
        vTw = 0.6 + 0.4 * sin(uTime * 6.0 + seed * 3.0);                  // flicker
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (4.0 + speed * 4.5) * uPx * (10.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uFade; varying float vHeat; varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 hot = vec3(1.0, 0.86, 0.55), mid = vec3(1.0, 0.55, 0.12), cool = vec3(0.85, 0.08, 0.06);
        vec3 c = mix(cool, mix(mid, hot, vHeat), vHeat);
        gl_FragColor = vec4(c * 1.6, a * a * vTw * (0.35 + 0.9 * vHeat) * uFade);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(host);

  const clock = new THREE.Clock();
  let raf = 0;
  let fadeIn = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    fadeIn = Math.min(1, fadeIn + dt * 0.8);
    mat.uniforms.uTime.value += dt;
    // dim as the hero scrolls away
    const r = host.getBoundingClientRect();
    const out = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    mat.uniforms.uFade.value = fadeIn * (1 - out * 0.85);
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    camera.position.x = mouse.x * 1.4;
    camera.position.y = -mouse.y * 0.8;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  loop();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
