import {
  AmbientLight,
  BufferAttribute,
  type BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  RingGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface BurgerOptions {
  /** Lower pixel ratio, ~30fps. */
  lowPower: boolean;
  /** No idle spin: only scroll moves it. */
  still: boolean;
}

const TAU = Math.PI * 2;
/** Vertical space each layer gains when the burger is fully pulled apart. */
const GAP = 0.66;

/** Deterministic pseudo-random numbers, so the burger is the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Smooth, seeded wobble around a circle (sum of a few sines). */
function wobble(seed: number) {
  const r = rng(seed);
  const waves = Array.from({ length: 4 }, (_, i) => ({
    f: 3 + i * 2 + Math.floor(r() * 3),
    p: r() * TAU,
    a: 1 / (i + 1.5),
  }));
  return (a: number) =>
    waves.reduce((s, w) => s + w.a * Math.sin(a * w.f + w.p), 0);
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function canvasTexture(
  size: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (g) draw(g);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Speckled texture: crumb, seared beef. */
function speckle(base: string, dots: [string, number][], size = 256, seed = 3) {
  return canvasTexture(size, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, size, size);
    const r = rng(seed);
    for (const [color, n] of dots) {
      g.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const s = 0.6 + r() * 2.4;
        g.beginPath();
        g.ellipse(
          r() * size,
          r() * size,
          s,
          s * (0.5 + r()),
          r() * TAU,
          0,
          TAU,
        );
        g.fill();
      }
    }
  });
}

/** Tomato slice face: red flesh with paler seed pockets. */
function tomatoTexture() {
  return canvasTexture(256, (g) => {
    g.fillStyle = "#c9302a";
    g.fillRect(0, 0, 256, 256);
    const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,150,120,0.35)");
    grad.addColorStop(1, "rgba(120,10,10,0.25)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      const x = 128 + Math.cos(a) * 62;
      const y = 128 + Math.sin(a) * 62;
      g.fillStyle = "#e9785e";
      g.beginPath();
      g.ellipse(x, y, 30, 18, a, 0, TAU);
      g.fill();
      g.fillStyle = "#f6d27a";
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.ellipse(
          x + Math.cos(a + k) * 10,
          y + Math.sin(a + k) * 6,
          3,
          2,
          a,
          0,
          TAU,
        );
        g.fill();
      }
    }
  });
}

function shadowTexture() {
  return canvasTexture(128, (g) => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.22)");
    grad.addColorStop(0.98, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
}

/** Paint a vertical colour gradient into a geometry's vertex colours. */
function gradeY(
  geo: BufferGeometry,
  y0: number,
  y1: number,
  c0: number,
  c1: number,
) {
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const a = new Color(c0);
  const b = new Color(c1);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    c.lerpColors(a, b, smooth(y0, y1, pos.getY(i)));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new BufferAttribute(colors, 3));
  return geo;
}

interface Layer {
  group: Group;
  /** Resting height when assembled. */
  base: number;
  /** Position in the stack (0 = bottom), for the pull-apart. */
  order: number;
  /** Half-width, for the callout anchor. */
  radius: number;
}

/**
 * The Qamar beef burger, built procedurally: toasted bun, lettuce, tomato,
 * a 100% beef patty, melted cheese and house sauce under a sesame top.
 * `set()` takes the scroll state: how far apart the layers are, the turn,
 * and which layers the current step is about.
 */
export class BurgerScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 100);
  private burger = new Group();
  private layers: Layer[] = [];
  private shadow: Mesh;
  private disposables: { dispose: () => void }[] = [];
  private raf = 0;
  private running = false;
  private last = 0;
  private spin = 0;
  private state = { split: 0, turn: 0, active: [] as number[] };
  private shown = { split: 0, turn: 0 };
  private width = 1;
  private height = 1;
  /** Called every frame with the active layer's anchor in canvas pixels. */
  onAnchor: (x: number, y: number) => void = () => {};
  /** Which edge of the layer the callout points at. */
  side: "left" | "right" = "left";

  constructor(
    canvas: HTMLCanvasElement,
    private opts: BurgerOptions,
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !opts.lowPower,
      powerPreference: opts.lowPower ? "low-power" : "default",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, opts.lowPower ? 1.25 : 1.75),
    );
    this.renderer.setClearColor(0x000000, 0);

    const pmrem = new PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.disposables.push(env);

    this.scene.add(new AmbientLight(0x5a5040, 0.8));
    const key = new DirectionalLight(0xfff0d8, 2.6);
    key.position.set(-4, 7, 6);
    const rim = new DirectionalLight(0xffc98a, 2.2);
    rim.position.set(5, 3, -5);
    const fill = new DirectionalLight(0xd9e0c0, 0.6);
    fill.position.set(5, 0, 6);
    this.scene.add(key, rim, fill);

    const own = <T extends { dispose: () => void }>(x: T) => {
      this.disposables.push(x);
      return x;
    };
    const layer = (
      order: number,
      base: number,
      radius: number,
      ...meshes: Mesh[]
    ) => {
      const group = new Group();
      group.add(...meshes);
      this.burger.add(group);
      this.layers.push({ group, base, order, radius });
    };

    // Shared materials.
    const crumbMap = own(
      speckle(
        "#e8c48c",
        [
          ["#d4a868", 900],
          ["#f6e0b4", 700],
        ],
        256,
        5,
      ),
    );
    const crumb = own(
      new MeshStandardMaterial({ map: crumbMap, roughness: 0.95 }),
    );
    const crust = own(
      new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.42,
        clearcoat: 0.55,
        clearcoatRoughness: 0.35,
      }),
    );

    // 0 · Bottom bun (crust sides, toasted crumb face).
    const bottomGeo = own(
      gradeY(
        new LatheGeometry(
          [
            [0, 0],
            [1.3, 0],
            [1.46, 0.06],
            [1.54, 0.2],
            [1.5, 0.36],
            [1.43, 0.44],
          ].map(([r, y]) => new Vector2(r, y)),
          72,
        ),
        0,
        0.44,
        0xa95a26,
        0xd99a55,
      ),
    );
    const bottomFace = own(new CircleGeometry(1.43, 72).rotateX(-Math.PI / 2));
    const bottomFaceMesh = new Mesh(bottomFace, crumb);
    bottomFaceMesh.position.y = 0.44;
    layer(0, 0, 1.55, new Mesh(bottomGeo, crust), bottomFaceMesh);

    // 1 · Lettuce: ruffled green leaf, wider than the bun.
    const leafGeo = own(
      new RingGeometry(0.02, 1.78, 160, 10).rotateX(-Math.PI / 2),
    );
    {
      const pos = leafGeo.getAttribute("position");
      const w = wobble(21);
      const colors = new Float32Array(pos.count * 3);
      const inner = new Color(0x3d6f23);
      const outer = new Color(0x78ac43);
      const c = new Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        const a = Math.atan2(z, x);
        const k = (r / 1.78) ** 2;
        const rr = r * (1 + 0.07 * w(a) * k);
        pos.setXYZ(
          i,
          Math.cos(a) * rr,
          k * (0.11 * Math.sin(a * 15 + r * 4) + 0.05 * w(a * 2)) - k * 0.12,
          Math.sin(a) * rr,
        );
        c.lerpColors(inner, outer, k);
        colors.set([c.r, c.g, c.b], i * 3);
      }
      leafGeo.setAttribute("color", new BufferAttribute(colors, 3));
      leafGeo.computeVertexNormals();
    }
    const leaf = own(
      new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.5,
        sheen: 0.25,
        sheenColor: new Color(0xc8f09a),
        side: DoubleSide,
      }),
    );
    const leafMesh = new Mesh(leafGeo, leaf);
    leafMesh.position.y = 0.06;
    layer(1, 0.44, 1.8, leafMesh);

    // 2 · Tomato: three slices.
    const tomatoFace = own(
      new MeshStandardMaterial({ map: own(tomatoTexture()), roughness: 0.3 }),
    );
    const tomatoSide = own(
      new MeshStandardMaterial({ color: 0xb8241e, roughness: 0.35 }),
    );
    const sliceGeo = own(new CylinderGeometry(0.62, 0.62, 0.11, 48));
    const slices = [0, 2.1, 4.2].map((a, i) => {
      const m = new Mesh(sliceGeo, [
        tomatoSide,
        tomatoFace,
        tomatoSide,
      ] as Material[]);
      m.position.set(Math.cos(a) * 0.72, 0.06 + i * 0.012, Math.sin(a) * 0.72);
      m.rotation.set(0.05 * (i - 1), a, 0.04 * i);
      return m;
    });
    layer(2, 0.52, 1.4, ...slices);

    // 3 · Beef patty: uneven edge, seared top.
    const pattyGeo = own(new CylinderGeometry(1.52, 1.5, 0.38, 96, 6));
    {
      const pos = pattyGeo.getAttribute("position");
      const w = wobble(42);
      const r2 = rng(9);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = pos.getY(i);
        const a = Math.atan2(z, x);
        const k = 1 + 0.035 * w(a) + 0.012 * (r2() - 0.5);
        pos.setXYZ(i, x * k, y + (y > 0.18 ? 0.02 * w(a * 3 + x) : 0), z * k);
      }
      pattyGeo.computeVertexNormals();
    }
    const beefMap = own(
      speckle(
        "#5b321d",
        [
          ["#3a1e10", 1600],
          ["#7a4a2c", 900],
          ["#2a140a", 500],
        ],
        256,
        13,
      ),
    );
    const beef = own(
      new MeshStandardMaterial({
        map: beefMap,
        bumpMap: beefMap,
        bumpScale: 2.5,
        roughness: 0.82,
      }),
    );
    const patty = new Mesh(pattyGeo, beef);
    patty.position.y = 0.19;
    layer(3, 0.64, 1.56, patty);

    // 4 · Cheese: a square slice melting over the edges.
    const cheeseGeo = own(
      new PlaneGeometry(2.85, 2.85, 36, 36).rotateX(-Math.PI / 2),
    );
    {
      const pos = cheeseGeo.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        const over = Math.max(0, r - 1.3);
        pos.setY(i, -(over ** 1.5) * 0.85 + 0.01 * Math.sin(x * 5 + z * 3));
        // Pull the melting corners in a little, as they sag.
        const k = 1 - over * 0.18;
        pos.setX(i, x * k);
        pos.setZ(i, z * k);
      }
      cheeseGeo.computeVertexNormals();
    }
    const cheese = own(
      new MeshPhysicalMaterial({
        color: 0xf2a536,
        roughness: 0.32,
        clearcoat: 0.4,
        sheen: 0.3,
        side: DoubleSide,
      }),
    );
    const cheeseMesh = new Mesh(cheeseGeo, cheese);
    cheeseMesh.rotation.y = 0.5;
    cheeseMesh.position.y = 0.02;
    layer(4, 1.02, 1.62, cheeseMesh);

    // 5 · House sauce: a glossy, slightly uneven pool.
    const sauceGeo = own(
      new RingGeometry(0.02, 1.4, 120, 4).rotateX(-Math.PI / 2),
    );
    {
      const pos = sauceGeo.getAttribute("position");
      const w = wobble(77);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        const a = Math.atan2(z, x);
        const rr = r * (1 + 0.06 * w(a) * (r / 1.4));
        pos.setXYZ(
          i,
          Math.cos(a) * rr,
          0.04 * (1 - (r / 1.4) ** 2),
          Math.sin(a) * rr,
        );
      }
      sauceGeo.computeVertexNormals();
    }
    const sauce = own(
      new MeshPhysicalMaterial({
        color: 0xdf7a3c,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        side: DoubleSide,
      }),
    );
    const sauceMesh = new Mesh(sauceGeo, sauce);
    sauceMesh.position.y = 0.04;
    layer(5, 1.04, 1.45, sauceMesh);

    // 6 · Top bun: glossy sesame dome over a crumb underside.
    const domePts: Vector2[] = [new Vector2(0, 0), new Vector2(1.46, 0)];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * (Math.PI / 2);
      domePts.push(
        new Vector2(
          1.58 * Math.cos(a) ** 0.85,
          0.06 + 1.0 * Math.sin(a) ** 1.15,
        ),
      );
    }
    const domeGeo = own(
      gradeY(
        new LatheGeometry(domePts.slice(1), 96),
        0.1,
        1.05,
        0xd18c45,
        0x96451a,
      ),
    );
    const underGeo = own(new CircleGeometry(1.46, 72).rotateX(Math.PI / 2));
    const dome = new Mesh(domeGeo, crust);
    const under = new Mesh(underGeo, crumb);

    // Sesame seeds, instanced, lying on the dome's surface.
    const seedGeo = own(new SphereGeometry(0.05, 10, 6).scale(1, 0.4, 1.9));
    const seedMat = own(
      new MeshStandardMaterial({ color: 0xf4e3b8, roughness: 0.55 }),
    );
    const count = opts.lowPower ? 60 : 90;
    const seeds = new InstancedMesh(seedGeo, seedMat, count);
    const r = rng(31);
    const m = new Matrix4();
    const q = new Quaternion();
    const spinQ = new Quaternion();
    const up = new Vector3(0, 1, 0);
    for (let i = 0; i < count; i++) {
      const a = r() * (Math.PI / 2) * 0.78 + 0.22; // keep off the very base
      const t = r() * TAU;
      const cr = 1.58 * Math.cos(a) ** 0.85;
      const cy = 0.06 + 1.0 * Math.sin(a) ** 1.15;
      const p = new Vector3(Math.cos(t) * cr, cy + 0.012, Math.sin(t) * cr);
      const n = new Vector3(
        p.x / 1.58 ** 2,
        (p.y - 0.06) / 1.0,
        p.z / 1.58 ** 2,
      ).normalize();
      q.setFromUnitVectors(up, n);
      spinQ.setFromAxisAngle(n, r() * TAU);
      m.compose(p, spinQ.multiply(q), new Vector3(1, 1, 1));
      seeds.setMatrixAt(i, m);
    }
    this.disposables.push(seeds);
    layer(6, 1.1, 1.6, dome, under, seeds);

    // Soft contact shadow under the bottom bun.
    const shadowMat = own(
      new MeshBasicMaterial({
        map: own(shadowTexture()),
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow = new Mesh(own(new PlaneGeometry(4.6, 4.6)), shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -0.05;
    this.scene.add(this.shadow);

    this.burger.rotation.x = 0.16;
    this.scene.add(this.burger);
    this.pose();
  }

  /** Scroll state: `split` 0..1 pulls the layers apart; `turn` in radians. */
  set(split: number, turn: number, active: number[]) {
    this.state = { split, turn, active };
    if (!this.running) {
      this.shown = { split, turn };
      this.pose();
      this.render();
    }
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Fit the fully pulled-apart stack (≈ 6.3 tall, ≈ 3.9 wide).
    const t = Math.tan(((this.camera.fov / 2) * Math.PI) / 180);
    const d = Math.max(3.6 / t, 2.15 / (t * this.camera.aspect));
    this.camera.position.set(0, 1.4 + d * 0.18, d);
    this.camera.updateProjectionMatrix();
    if (!this.running) this.render();
  }

  private pose() {
    const s = this.shown.split;
    const top = 2.1 + 6 * GAP * s;
    // Keep the stack centred in frame as it grows.
    const lift = -top / 2 + 0.2;
    for (const l of this.layers) {
      // Layers peel off one after another, top first.
      const k = smooth((6 - l.order) * 0.07, 0.6 + (6 - l.order) * 0.07, s);
      l.group.position.y = l.base + l.order * GAP * k + lift;
      const on = this.state.active.includes(l.order) && s > 0.5;
      const target = on ? 1.05 : 1;
      const ease = this.opts.still ? 1 : 0.15;
      l.group.scale.setScalar(
        l.group.scale.x + (target - l.group.scale.x) * ease,
      );
    }
    this.shadow.position.y = lift - 0.04;
    this.shadow.scale.setScalar(1 - s * 0.25);
    this.burger.rotation.y = this.shown.turn + this.spin;
    this.camera.lookAt(0, 0, 0);
  }

  private anchor() {
    const order = this.state.active[0];
    const l = this.layers.find((x) => x.order === order);
    if (!l) return;
    const p = new Vector3();
    l.group.getWorldPosition(p);
    p.y += 0.15;
    // The layer's edge as seen from the camera.
    p.x += (this.side === "left" ? -1 : 1) * l.radius * 1.02;
    p.project(this.camera);
    this.onAnchor(((p.x + 1) / 2) * this.width, ((1 - p.y) / 2) * this.height);
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
    this.anchor();
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const minStep = this.opts.lowPower ? 1000 / 30 : 0;
    const elapsed = now - this.last;
    if (elapsed < minStep) return;
    const dt = Math.min(0.05, elapsed / 1000);
    this.last = now;
    // Reduced motion: follow the scroll exactly, with no easing afterwards.
    const k = this.opts.still ? 1 : 1 - Math.exp(-dt * 7);
    this.shown.split += (this.state.split - this.shown.split) * k;
    this.shown.turn += (this.state.turn - this.shown.turn) * k;
    if (!this.opts.still) this.spin += dt * 0.25;
    this.pose();
    this.render();
  };

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
  }
}
