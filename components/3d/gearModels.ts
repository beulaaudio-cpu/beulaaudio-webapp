import * as THREE from "three";

export type GearKind =
  | "mic"
  | "array"
  | "sub"
  | "sharpy"
  | "cdj"
  | "mixer"
  | "ball"
  | "monitor";

export interface BuiltGear {
  root: THREE.Group;
  /** true = gently sway toward the camera instead of spinning (gear that leans against a wall) */
  sway?: boolean;
  /** t = seconds, dt = frame delta, beat = 0..1 bass-hit envelope */
  update: (t: number, dt: number, beat: number) => void;
}

const GOLD = 0xfbbf24;

const metal = (color = 0x0d0d10, rough = 0.45, metalness = 0.85) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness });
const goldMat = () =>
  new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.28, metalness: 1, emissive: 0x3a2400, emissiveIntensity: 0.6 });
const glow = (color: number, opacity = 0.2) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
function cyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 32) {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
}

function makeDriver(radius: number) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.08, 16, 48), goldMat());
  const cone = new THREE.Group();
  cone.add(new THREE.Mesh(new THREE.CircleGeometry(radius * 0.96, 48), metal(0x16161a, 0.7, 0.4)));
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.28, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    metal(0x24242a, 0.35, 0.9)
  );
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.01;
  cone.add(cap);
  for (let i = 1; i <= 3; i++) {
    const rib = new THREE.Mesh(
      new THREE.RingGeometry(radius * (0.35 + i * 0.17), radius * (0.37 + i * 0.17), 48),
      new THREE.MeshBasicMaterial({ color: 0x2c2c33 })
    );
    rib.position.z = 0.005;
    cone.add(rib);
  }
  g.add(ring, cone);
  return { group: g, cone };
}

function cabinet(w: number, h: number, d: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), metal(0x101013, 0.8, 0.2));
  g.add(body, new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: GOLD })));
  (
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as Array<[number, number]>
  ).forEach(([sx, sy]) => g.add(box(0.12, 0.12, d + 0.04, metal(0x2a2a30, 0.3, 1), (sx * w) / 2, (sy * h) / 2, 0)));
  return g;
}

/** Stand a flat device up at 60 degrees (leaning on a wall) so its face looks at the camera. */
function lean(model: THREE.Group, scale: number) {
  const g = new THREE.Group();
  model.rotation.x = Math.PI / 3;
  model.scale.setScalar(scale);
  g.add(model);
  return g;
}

/* ------------------------------ models ------------------------------ */

function mic(): BuiltGear {
  const root = new THREE.Group();
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), metal(0x1b1b20, 0.4, 0.9));
  head.position.y = 1.25;
  const grille = new THREE.Mesh(
    new THREE.SphereGeometry(0.64, 22, 16),
    new THREE.MeshBasicMaterial({ color: GOLD, wireframe: true, transparent: true, opacity: 0.55 })
  );
  grille.position.y = 1.25;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 14, 40), goldMat());
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.72;
  const body = cyl(0.4, 0.22, 2.3, metal(0x0e0e12, 0.35, 0.95));
  body.position.y = -0.2;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 12, 36), goldMat());
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = -0.1;
  const tail = cyl(0.2, 0.16, 0.5, metal(0x25252b, 0.4, 0.9), 24);
  tail.position.y = -1.6;
  g.add(head, grille, band, body, ring2, tail);
  g.rotation.z = 0.28;
  root.add(g);
  return { root, update: (_t, _dt, beat) => grille.scale.setScalar(1 + beat * 0.07) };
}

function array(): BuiltGear {
  const root = new THREE.Group();
  const cones: THREE.Object3D[] = [];
  for (let i = 0; i < 3; i++) {
    const cab = cabinet(2.3, 0.95, 1.0);
    cab.position.y = 1.0 - i * 1.0;
    cab.rotation.x = (i - 1) * 0.06;
    const d1 = makeDriver(0.34);
    d1.group.position.set(-0.55, 0, 0.52);
    const d2 = makeDriver(0.34);
    d2.group.position.set(0.55, 0, 0.52);
    cab.add(d1.group, d2.group, box(0.4, 0.28, 0.06, goldMat(), 0, 0, 0.52));
    cones.push(d1.cone, d2.cone);
    root.add(cab);
  }
  root.scale.setScalar(0.9);
  return {
    root,
    update: (_t, _dt, beat) =>
      cones.forEach((c) => {
        c.position.z = beat * 0.07;
        c.scale.setScalar(1 + beat * 0.05);
      }),
  };
}

function sub(): BuiltGear {
  const root = new THREE.Group();
  const cab = cabinet(2.3, 2.3, 1.4);
  const d = makeDriver(0.88);
  d.group.position.z = 0.72;
  const blk = new THREE.MeshBasicMaterial({ color: 0x000000 });
  cab.add(d.group, box(0.5, 0.12, 0.05, blk, -0.7, 1.0, 0.71), box(0.5, 0.12, 0.05, blk, 0.7, 1.0, 0.71), box(0.7, 0.14, 0.04, goldMat(), 0, -1.0, 0.71));
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const w = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.0, 64), glow(GOLD, 0.5));
    w.position.z = 0.95;
    w.userData.phase = i / 3;
    cab.add(w);
    waves.push(w);
  }
  root.add(cab);
  root.scale.setScalar(0.82);
  return {
    root,
    update: (t, _dt, beat) => {
      d.cone.position.z = beat * 0.08;
      d.cone.scale.setScalar(1 + beat * 0.05);
      waves.forEach((w) => {
        const p = (t * 0.6 + w.userData.phase) % 1;
        w.scale.setScalar(1 + p * 1.5);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.5;
      });
    },
  };
}

function sharpy(): BuiltGear {
  const root = new THREE.Group();
  const base = cyl(0.9, 1.05, 0.3, metal(0x121216, 0.5, 0.9), 40);
  base.position.y = -1.35;
  const stem = box(0.3, 0.9, 0.3, metal(0x1d1d22, 0.4, 0.9), 0, -0.85, 0);

  // yoke pans around Y; the head only tilts around X inside it, so arms and head always stay aligned
  const yoke = new THREE.Group();
  yoke.position.y = 0.1;
  const armMat = metal(0x1d1d22, 0.4, 0.9);
  const bar = box(1.9, 0.14, 0.34, armMat, 0, -0.62, 0);
  const armL = box(0.16, 1.3, 0.34, armMat, -0.88, 0, 0);
  const armR = box(0.16, 1.3, 0.34, armMat, 0.88, 0, 0);
  yoke.add(bar, armL, armR);

  const head = new THREE.Group();
  const barrel = cyl(0.62, 0.52, 1.4, metal(0x0c0c10, 0.35, 0.95), 36);
  barrel.rotation.x = Math.PI / 2;
  const pinL = cyl(0.12, 0.12, 0.3, goldMat(), 20);
  pinL.rotation.z = Math.PI / 2;
  pinL.position.x = -0.72;
  const pinR = pinL.clone();
  pinR.position.x = 0.72;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.56, 36), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  lens.position.z = 0.71;
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 12, 40), goldMat());
  lensRing.position.z = 0.71;
  head.add(barrel, pinL, pinR, lens, lensRing);
  // layered beam, apex at the lens, widening away from it
  const beamLen = 3.4;
  [
    [0.95, 0.06],
    [0.68, 0.08],
    [0.4, 0.12],
  ].forEach(([r, o]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, beamLen, 36, 1, true), glow(GOLD, o));
    c.rotation.x = -Math.PI / 2;
    c.position.z = 0.71 + beamLen / 2;
    head.add(c);
  });
  yoke.add(head);
  root.add(base, stem, yoke);
  root.scale.setScalar(0.92);
  return {
    root,
    update: (t) => {
      yoke.rotation.y = Math.sin(t * 0.7) * 0.6;
      head.rotation.x = -0.15 + Math.sin(t * 1.1) * 0.35;
    },
  };
}

function cdj(): BuiltGear {
  const root = new THREE.Group();
  const body = box(3.4, 0.3, 2.3, metal(0x121216, 0.45, 0.8));
  root.add(body, new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: GOLD })));
  const platters: THREE.Group[] = [];
  [-1.0, 1.0].forEach((x) => {
    const p = new THREE.Group();
    const disc = cyl(0.72, 0.72, 0.08, metal(0x1c1c22, 0.3, 0.95), 48);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 12, 48), goldMat());
    ring.rotation.x = Math.PI / 2;
    const tick = box(0.07, 0.03, 0.4, goldMat(), 0, 0.06, -0.4);
    const hub = cyl(0.14, 0.14, 0.1, goldMat(), 20);
    p.add(disc, ring, tick, hub);
    p.position.set(x * 0.95, 0.2, 0.15);
    platters.push(p);
    root.add(p);
  });
  root.add(box(0.5, 0.06, 1.6, metal(0x0a0a0d), 0, 0.17, 0.1));
  const screen = box(0.4, 0.02, 0.3, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0.21, -0.75);
  root.add(screen);
  return {
    root: lean(root, 0.8),
    sway: true,
    update: (t) => {
      platters.forEach((p, i) => (p.rotation.y = t * (i ? 2.4 : -2.4)));
      (screen.material as THREE.MeshBasicMaterial).color.setHSL(0.55 + Math.sin(t * 2) * 0.05, 0.9, 0.55);
    },
  };
}

function mixer(): BuiltGear {
  const root = new THREE.Group();
  const body = box(3.0, 0.3, 2.5, metal(0x121216, 0.45, 0.8));
  root.add(body, new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: GOLD })));
  const caps: THREE.Mesh[] = [];
  const knobs: THREE.Mesh[] = [];
  const leds: THREE.Mesh[][] = [];
  for (let c = 0; c < 4; c++) {
    const x = -1.12 + c * 0.76;
    // fader slot + cap on the left of the strip
    root.add(box(0.07, 0.03, 1.1, new THREE.MeshBasicMaterial({ color: 0x050507 }), x - 0.14, 0.17, 0.62));
    const cap = box(0.26, 0.1, 0.16, goldMat(), x - 0.14, 0.22, 0.62);
    caps.push(cap);
    root.add(cap);
    // two knobs, left of centre
    for (let k = 0; k < 2; k++) {
      const kn = cyl(0.12, 0.13, 0.12, metal(0x2a2a30, 0.3, 1), 20);
      kn.position.set(x - 0.14, 0.22, -0.3 - k * 0.4);
      knobs.push(kn);
      root.add(kn);
    }
    // level meter: a vertical stack to the RIGHT of the knobs, clear of them
    const col: THREE.Mesh[] = [];
    for (let l = 0; l < 6; l++) {
      const led = box(0.1, 0.04, 0.09, new THREE.MeshBasicMaterial({ color: l < 3 ? 0x22c55e : l < 5 ? 0xfbbf24 : 0xef4444 }), x + 0.2, 0.2, 0.2 - l * 0.17);
      col.push(led);
      root.add(led);
    }
    leds.push(col);
  }
  return {
    root: lean(root, 0.9),
    sway: true,
    update: (t) => {
      caps.forEach((c, i) => (c.position.z = 0.62 + Math.sin(t * 1.6 + i * 1.3) * 0.38));
      knobs.forEach((k, i) => (k.rotation.y = t * (1 + (i % 3) * 0.4)));
      leds.forEach((col, i) => {
        const lvl = (Math.sin(t * 5 + i * 1.7) * 0.5 + 0.5) * 6;
        col.forEach((l, idx) => {
          l.visible = idx < lvl;
        });
      });
    },
  };
}

function ball(): BuiltGear {
  const root = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.15, 3);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd8d8e0, roughness: 0.12, metalness: 1, flatShading: true }));
  const cap = cyl(0.22, 0.22, 0.2, metal(0x333339, 0.4, 0.9), 16);
  cap.position.y = 1.25;
  const chain = cyl(0.025, 0.025, 1.2, metal(0x777780), 8);
  chain.position.y = 1.9;
  const orb = new THREE.Group();
  orb.add(m);
  const lA = new THREE.PointLight(0xff3b30, 30, 8);
  const lB = new THREE.PointLight(0x38bdf8, 30, 8);
  root.add(orb, cap, chain, lA, lB);
  return {
    root,
    update: (t, _dt, beat) => {
      orb.rotation.y = t * 0.8;
      lA.position.set(Math.cos(t * 1.4) * 2.2, 1, Math.sin(t * 1.4) * 2.2);
      lB.position.set(Math.cos(t * 1.4 + Math.PI) * 2.2, -0.5, Math.sin(t * 1.4 + Math.PI) * 2.2);
      lA.intensity = 25 + beat * 25;
      lB.intensity = 25 + beat * 25;
    },
  };
}

function monitor(): BuiltGear {
  const root = new THREE.Group();
  const cab = cabinet(2.3, 1.2, 1.3);
  const d = makeDriver(0.45);
  d.group.position.set(-0.45, 0, 0.67);
  const tw = makeDriver(0.2);
  tw.group.position.set(0.65, 0, 0.67);
  cab.add(d.group, tw.group, box(0.9, 0.1, 0.05, goldMat(), 0, -0.45, 0.67));
  const tilt = new THREE.Group();
  tilt.add(cab);
  tilt.rotation.x = -0.75;
  root.add(tilt);
  root.rotation.y = -0.4;
  root.scale.setScalar(0.9);
  return {
    root,
    update: (_t, _dt, beat) => {
      d.cone.position.z = beat * 0.06;
      d.cone.scale.setScalar(1 + beat * 0.05);
      tw.cone.scale.setScalar(1 + beat * 0.1);
    },
  };
}

const BUILDERS: Record<GearKind, () => BuiltGear> = {
  mic,
  array,
  sub,
  sharpy,
  cdj,
  mixer,
  ball,
  monitor,
};

export function buildGear(kind: GearKind): BuiltGear {
  return BUILDERS[kind]();
}

export function disposeObject(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
    else mat?.dispose();
  });
}
