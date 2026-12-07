/**
 * 3D stage for the Pack Builder: up to three tanks on a turntable that fan out as the pack grows.
 * Drag to spin (with inertia); idles into a slow auto-rotate. Pauses when off-screen.
 */
import * as THREE from "three";
import { addStudioLights, fabricMaterial, tankGeometry } from "./tank3d";

export interface PackStage {
  setColors(hexes: string[]): void;
  spin(): void;
  dispose(): void;
}

// Fan layout per pack size: [x, z, rotY]
const LAYOUT: Record<number, [number, number, number][]> = {
  0: [],
  1: [[0, 0, 0]],
  2: [
    [-0.62, -0.1, 0.32],
    [0.62, -0.1, -0.32],
  ],
  3: [
    [-1.05, -0.35, 0.5],
    [0, 0.12, 0],
    [1.05, -0.35, -0.5],
  ],
};

type Slot = { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; target: THREE.Vector3; targetRot: number; targetColor: THREE.Color; scale: number; targetScale: number; dying: boolean };

export function createPackStage(host: HTMLElement, opts: { reduce: boolean; plinth?: boolean; spinSpeed?: number; fov?: number; drag?: boolean }): PackStage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 30, 1, 0.1, 50);
  camera.position.set(0, 0.25, 6.4);
  camera.lookAt(0, 0, 0);
  addStudioLights(scene);

  const turntable = new THREE.Group();
  scene.add(turntable);

  // Glowing forge plinth + soft contact shadow
  const plinth = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.95, 96),
    new THREE.MeshBasicMaterial({ color: "#FFB224", transparent: true, opacity: 0.1, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  plinth.rotation.x = -Math.PI / 2;
  plinth.position.y = -1.18;
  plinth.visible = opts.plinth !== false;
  scene.add(plinth);
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.2;
  shadow.visible = opts.plinth !== false;
  scene.add(shadow);

  // Ghost outline shown while the pack is empty
  const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(tankGeometry(), 25), new THREE.LineBasicMaterial({ color: "#A39E92", transparent: true, opacity: 0.35 }));
  turntable.add(ghost);

  const slots: Slot[] = [];
  const geo = tankGeometry();

  function setColors(hexes: string[]) {
    const live = slots.filter((s) => !s.dying);
    // keep existing meshes where possible, recolour them; add or retire the rest
    while (live.length > hexes.length) {
      const s = live.pop()!;
      s.dying = true;
      s.targetScale = 0;
    }
    hexes.forEach((h, i) => {
      let s = live[i];
      if (!s) {
        const mat = fabricMaterial(h);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.setScalar(0.001);
        mesh.position.set(0, 1.6, 0); // drops in from above
        turntable.add(mesh);
        s = { mesh, mat, target: new THREE.Vector3(), targetRot: 0, targetColor: new THREE.Color(h), scale: 0.001, targetScale: 1, dying: false };
        slots.push(s);
        live.push(s);
      }
      s.targetColor.set(h);
    });
    const lay = LAYOUT[hexes.length] ?? [];
    live.forEach((s, i) => {
      const [x, z, r] = lay[i];
      s.target.set(x, 0, z);
      s.targetRot = r;
    });
    ghostTarget = hexes.length ? 0 : 0.35;
    kick += 0.9; // a little celebratory spin on every change
  }

  // Interaction: drag to rotate with inertia
  let rotY = -0.35;
  let vel = 0;
  let kick = 0;
  let dragging = false;
  let lastX = 0;
  let idle = 0;
  let ghostTarget = 0.35;
  const el = renderer.domElement;
  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    vel = dx * 0.012;
    rotY += vel;
    idle = 0;
  };
  const onUp = () => {
    dragging = false;
    el.style.cursor = "grab";
  };
  if (opts.drag === false) el.style.pointerEvents = "none";
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);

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
  const tmp = new THREE.Color();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    idle += dt;
    if (!dragging) {
      vel *= 0.93;
      rotY += vel;
      if (kick > 0) {
        const k = Math.min(kick, dt * 3.2);
        rotY += opts.reduce ? 0 : k;
        kick -= k;
      }
      if (idle > 2.5 && !opts.reduce) rotY += dt * (opts.spinSpeed ?? 0.35);
    }
    turntable.rotation.y = rotY;
    turntable.position.y = opts.reduce ? 0 : Math.sin(t * 1.3) * 0.04;
    const ease = opts.reduce ? 1 : 1 - Math.pow(0.0015, dt);
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i];
      s.mesh.position.lerp(s.target, ease);
      s.mesh.rotation.y += (s.targetRot - s.mesh.rotation.y) * ease;
      s.scale += (s.targetScale - s.scale) * ease;
      s.mesh.scale.setScalar(Math.max(0.001, s.scale));
      s.mat.color.lerp(tmp.copy(s.targetColor), ease);
      if (s.dying && s.scale < 0.02) {
        turntable.remove(s.mesh);
        s.mat.dispose();
        slots.splice(i, 1);
      }
    }
    const gm = ghost.material as THREE.LineBasicMaterial;
    gm.opacity += (ghostTarget - gm.opacity) * ease;
    ghost.visible = gm.opacity > 0.01;
    (plinth.material as THREE.MeshBasicMaterial).opacity = 0.09 + Math.sin(t * 2.2) * 0.03;
    renderer.render(scene, camera);
  };
  loop();

  return {
    setColors,
    spin: () => (kick += Math.PI * 2),
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      slots.forEach((s) => s.mat.dispose());
      renderer.dispose();
      el.remove();
    },
  };
}
