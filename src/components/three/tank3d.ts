/**
 * Procedural 3D Keeper tank, built from the same silhouette as the 2D <Tank /> icon:
 * extruded, wrapped around a torso-sized curve, with a generated rib-knit normal map
 * and a fabric "sheen" material. No model files to download.
 */
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

const TANK_PATH = "M20 2c1 7 6 11 12 11s11-4 12-11l6 2c-1 9 1 15 5 19v45c0 2-1 3-3 3H12c-2 0-3-1-3-3V23c4-4 6-10 5-19l6-2z";

let ribTexture: THREE.CanvasTexture | null = null;
/** Vertical rib knit as a tangent-space normal map: one rib per tile. */
function ribNormalMap() {
  if (ribTexture) return ribTexture;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 4;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 64; x++) {
    // slope of a rounded rib: normal tilts left on the rising edge, right on the falling edge
    const nx = Math.cos((x / 64) * Math.PI * 2) * 0.85;
    const r = Math.round((nx * 0.5 + 0.5) * 255);
    g.fillStyle = `rgb(${r},128,${Math.round(Math.sqrt(1 - nx * nx) * 127 + 128)})`;
    g.fillRect(x, 0, 1, 4);
  }
  ribTexture = new THREE.CanvasTexture(c);
  ribTexture.wrapS = ribTexture.wrapT = THREE.RepeatWrapping;
  ribTexture.repeat.set(1 / 2.6, 1); // one rib every 2.6 silhouette units
  return ribTexture;
}

let baseGeometry: THREE.BufferGeometry | null = null;
/** Extruded silhouette, centred and curved so it reads as a garment on a body. Unit height ≈ 2. */
export function tankGeometry() {
  if (baseGeometry) return baseGeometry;
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${TANK_PATH}"/></svg>`);
  const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 2.2, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 0.9, bevelSegments: 4, curveSegments: 24, steps: 1 });
  geo.center();
  geo.rotateX(Math.PI); // SVG y points down; a rotation (not a mirror) keeps triangle winding valid
  // Wrap x around a cylinder (radius R) so the front is convex like a chest.
  const R = 30;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const a = x / R;
    const r = R + z;
    pos.setXYZ(i, Math.sin(a) * r, pos.getY(i), Math.cos(a) * r - R);
  }
  geo.computeVertexNormals();
  geo.scale(1 / 36, 1 / 36, 1 / 36);
  baseGeometry = geo;
  return geo;
}

export function fabricMaterial(hex: string) {
  const light = hex.toUpperCase() === "#F2EFE8";
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: light ? 0.82 : 0.7,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(light ? "#ffffff" : "#d8d2c8").multiplyScalar(light ? 0.2 : 0.16),
    normalMap: ribNormalMap(),
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
}

/** Studio lighting tuned for dark fabric on a near-black page: warm key, ember and red rims. */
export function addStudioLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight("#fff4e0", "#1a1410", 0.9));
  const key = new THREE.DirectionalLight("#fff1dc", 2.2);
  key.position.set(2.5, 3, 4);
  scene.add(key);
  const rimEmber = new THREE.PointLight("#FFB224", 7, 12);
  rimEmber.position.set(-3, 1.5, -2.5);
  scene.add(rimEmber);
  const rimRed = new THREE.PointLight("#D80E18", 6, 12);
  rimRed.position.set(3, -1, -2.5);
  scene.add(rimRed);
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
