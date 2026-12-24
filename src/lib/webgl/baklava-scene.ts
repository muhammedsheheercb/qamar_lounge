import {
  AmbientLight,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface BaklavaOptions {
  /** Lower pixel ratio, fewer crumbs, ~30fps. */
  lowPower: boolean;
  /** No idle spin and no easing: only scroll moves it. */
  still: boolean;
}

const TAU = Math.PI * 2;
/** Half-diagonals of the diamond-cut piece. */
const W = 1.65;
const D = 1.05;
/** Vertical space each layer gains when fully pulled apart. */
const GAP = 0.3;
const SHEET = 0.032;
const SHEETS = 6;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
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
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function speckle(base: string, dots: [string, number, number][], seed: number) {
  return canvasTexture(256, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const r = rng(seed);
    for (const [color, n, size] of dots) {
      g.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const s = size * (0.4 + r());
        g.beginPath();
        g.ellipse(
          r() * 256,
          r() * 256,
          s,
          s * (0.4 + r() * 0.8),
          r() * TAU,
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
    grad.addColorStop(0, "rgba(0,0,0,0.5)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.2)");
    grad.addColorStop(0.98, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
}

/** Diamond with softly rounded corners, scaled by `k`. */
function diamond(k = 1) {
  const pts = [
    new Vector2(W * k, 0),
    new Vector2(0, D * k),
    new Vector2(-W * k, 0),
    new Vector2(0, -D * k),
  ];
  const s = new Shape();
  const t = 0.07;
  pts.forEach((c, i) => {
    const prev = pts[(i + 3) % 4];
    const next = pts[(i + 1) % 4];
    const a = c.clone().lerp(prev, t);
    const b = c.clone().lerp(next, t);
    if (i === 0) s.moveTo(a.x, a.y);
    else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(c.x, c.y, b.x, b.y);
  });
  s.closePath();
  return s;
}

/** A flat slab of the diamond, lying in XZ with its base at y = 0. */
function slab(depth: number, k = 1, bevel = 0.012) {
  const g = new ExtrudeGeometry(diamond(k), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Ripple a filo sheet a little and fray its outline, so no two are alike. */
function crinkle(g: ExtrudeGeometry, seed: number) {
  const r = rng(seed);
  const p = [r() * TAU, r() * TAU, r() * TAU];
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k =
      1 + 0.018 * Math.sin(a * 9 + p[0]) + 0.01 * Math.sin(a * 23 + p[1]);
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
    pos.setY(
      i,
      pos.getY(i) + 0.012 * Math.sin(x * 3.1 + p[2]) * Math.cos(z * 2.3 + p[0]),
    );
  }
  g.computeVertexNormals();
  return g;
}

interface Layer {
  group: Group;
  base: number;
  order: number;
}

/**
 * A diamond-cut piece of baklava, built procedurally: paper-thin filo sheets,
 * a chopped-nut filling, more filo, a glossy syrup glaze and crushed
 * pistachio. `set()` takes the scroll state: how far apart the layers are,
 * the turn, and which layers the current step is about.
 */
export class BaklavaScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 100);
  private piece = new Group();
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
  private top = 1;
  private far = 10;
  /** Called every frame with the active layer's anchor in canvas pixels. */
  onAnchor: (x: number, y: number) => void = () => {};
  /** Which side of the piece the callout points at. */
  side: "left" | "right" = "left";

  constructor(
    canvas: HTMLCanvasElement,
    private opts: BaklavaOptions,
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
    this.scene.environmentIntensity = 0.6;
    pmrem.dispose();
    this.disposables.push(env);

    this.scene.add(new AmbientLight(0x5a5040, 0.7));
    const key = new DirectionalLight(0xfff0d6, 2.8);
    key.position.set(-4, 8, 6);
    const rim = new DirectionalLight(0xffc27a, 2.4);
    rim.position.set(5, 3, -5);
    const fill = new DirectionalLight(0xdfe4c8, 0.5);
    fill.position.set(5, 1, 6);
    this.scene.add(key, rim, fill);

    const own = <T extends { dispose: () => void }>(x: T) => {
      this.disposables.push(x);
      return x;
    };
    const add = (
      order: number,
      base: number,
      ...objs: (Mesh | InstancedMesh)[]
    ) => {
      const group = new Group();
      group.add(...objs);
      this.piece.add(group);
      this.layers.push({ group, base, order });
    };

    // Filo: baked spots on a golden base; outer sheets bake darker.
    const filoMap = own(
      speckle(
        "#f1dcae",
        [
          ["#d9ad6a", 700, 3],
          ["#fbecc8", 500, 2.5],
          ["#b07a3c", 160, 2],
        ],
        5,
      ),
    );
    filoMap.repeat.set(0.45, 0.45);
    const filo = (t: number) =>
      own(
        new MeshPhysicalMaterial({
          map: filoMap,
          color: new Color(0xfff6e4).lerp(new Color(0xcf9a52), t),
          roughness: 0.45,
          clearcoat: 0.5,
          clearcoatRoughness: 0.3,
        }),
      );
    const sheetGeos = Array.from({ length: SHEETS * 2 }, (_, i) =>
      own(crinkle(slab(SHEET - 0.012, 1, 0.006), 101 + i * 7)),
    );

    let order = 0;
    let y = 0;
    for (let i = 0; i < SHEETS; i++) {
      add(
        order++,
        y,
        new Mesh(sheetGeos[i], filo(i === 0 ? 0.9 : 0.25 + i * 0.04)),
      );
      y += SHEET + 0.006;
    }

    // Chopped-nut filling, with chunks breaking out of the sides.
    const nutMap = own(
      speckle(
        "#8a6436",
        [
          ["#5f4122", 900, 4],
          ["#b08a52", 700, 4],
          ["#6f8a35", 260, 3.5],
          ["#9fb85a", 120, 2.5],
        ],
        13,
      ),
    );
    nutMap.repeat.set(0.6, 0.6);
    const nutMat = own(
      new MeshStandardMaterial({
        map: nutMap,
        bumpMap: nutMap,
        bumpScale: 3,
        roughness: 0.85,
      }),
    );
    const nutDepth = 0.32;
    const nutSlab = new Mesh(own(slab(nutDepth, 0.97, 0.02)), nutMat);
    const chunkGeo = own(new IcosahedronGeometry(0.06, 0));
    const chunkMat = own(new MeshStandardMaterial({ roughness: 0.8 }));
    const chunks = new InstancedMesh(
      chunkGeo,
      chunkMat,
      opts.lowPower ? 70 : 120,
    );
    {
      const r = rng(29);
      const m = new Matrix4();
      const q = new Quaternion();
      const tones = [0x6b4a26, 0x8f6a3a, 0xa9834c, 0x6f8a35, 0x8aa648];
      for (let i = 0; i < chunks.count; i++) {
        // A point on the diamond's outline, nudged in or out a touch.
        const a = r() * 4;
        const e = Math.floor(a);
        const t = a - e;
        const c = [
          [W, 0],
          [0, D],
          [-W, 0],
          [0, -D],
        ];
        const [x0, z0] = c[e];
        const [x1, z1] = c[(e + 1) % 4];
        const k = 0.94 + r() * 0.06;
        const p = new Vector3(
          (x0 + (x1 - x0) * t) * k,
          0.04 + r() * (nutDepth - 0.08),
          (z0 + (z1 - z0) * t) * k,
        );
        q.setFromAxisAngle(new Vector3(r(), r(), r()).normalize(), r() * TAU);
        const s = 0.7 + r() * 0.9;
        m.compose(p, q, new Vector3(s, s * (0.6 + r() * 0.5), s));
        chunks.setMatrixAt(i, m);
        chunks.setColorAt(i, new Color(tones[Math.floor(r() * tones.length)]));
      }
    }
    this.disposables.push(chunks);
    add(order++, y + 0.01, nutSlab, chunks);
    y += nutDepth + 0.03;

    for (let i = 0; i < SHEETS; i++) {
      const outer = i === SHEETS - 1;
      add(
        order++,
        y,
        new Mesh(sheetGeos[SHEETS + i], filo(outer ? 1 : 0.3 + i * 0.06)),
      );
      y += SHEET + 0.006;
    }

    // Syrup: a thin, glossy amber glaze.
    const syrup = own(
      new MeshPhysicalMaterial({
        color: 0xc98a2e,
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        transparent: true,
        opacity: 0.45,
      }),
    );
    add(
      order++,
      y,
      new Mesh(own(crinkle(slab(0.008, 1.012, 0.008), 77)), syrup),
    );
    y += 0.03;

    // Crushed pistachio along the centre of the top.
    const crumbGeo = own(new IcosahedronGeometry(0.045, 0));
    const crumbMat = own(new MeshStandardMaterial({ roughness: 0.6 }));
    const crumbs = new InstancedMesh(
      crumbGeo,
      crumbMat,
      opts.lowPower ? 110 : 190,
    );
    {
      const r = rng(53);
      const m = new Matrix4();
      const q = new Quaternion();
      const tones = [0x6f8f3a, 0x88a548, 0x55722a, 0x9aae5a, 0x5b3f30];
      for (let i = 0; i < crumbs.count; i++) {
        let x = 0;
        let z = 0;
        do {
          x = (r() * 2 - 1) * W;
          z = (r() * 2 - 1) * D;
        } while (Math.abs(x) / W + Math.abs(z) / D > 0.62 * (0.6 + r() * 0.4));
        q.setFromAxisAngle(new Vector3(r(), r(), r()).normalize(), r() * TAU);
        const s = 0.6 + r() * 1.1;
        m.compose(new Vector3(x, r() * 0.03, z), q, new Vector3(s, s * 0.6, s));
        crumbs.setMatrixAt(i, m);
        crumbs.setColorAt(i, new Color(tones[Math.floor(r() * tones.length)]));
      }
    }
    this.disposables.push(crumbs);
    add(order++, y, crumbs);
    this.top = y + 0.06;

    const shadowMat = own(
      new MeshBasicMaterial({
        map: own(shadowTexture()),
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow = new Mesh(own(new PlaneGeometry(4.6, 3.4)), shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);

    this.piece.rotation.x = 0.1;
    this.scene.add(this.piece);
    this.pose();
  }

  /** Number of layers (for step definitions). */
  get count() {
    return this.layers.length;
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
    const n = this.layers.length - 1;
    const tall = this.top + n * GAP;
    const t = Math.tan(((this.camera.fov / 2) * Math.PI) / 180);
    const d = Math.max(
      (tall / 2 + 0.7) / t,
      (W + 0.6) / (t * this.camera.aspect),
    );
    this.far = d;
    this.frame();
    this.camera.updateProjectionMatrix();
    if (!this.running) this.render();
  }

  private pose() {
    const s = this.shown.split;
    const n = this.layers.length - 1;
    const tall = this.top + n * GAP * s;
    const lift = -tall / 2 + 0.15;
    for (const l of this.layers) {
      // Peel from the top down, one layer just after another.
      const from = ((n - l.order) / n) * 0.35;
      const k = smooth(from, from + 0.65, s);
      l.group.position.y = l.base + l.order * GAP * k + lift;
      const on = this.state.active.includes(l.order) && s > 0.5;
      const target = on ? 1.04 : 1;
      const ease = this.opts.still ? 1 : 0.15;
      l.group.scale.setScalar(
        l.group.scale.x + (target - l.group.scale.x) * ease,
      );
    }
    this.shadow.position.y = lift - 0.08;
    this.shadow.scale.setScalar(1 - s * 0.3);
    this.piece.rotation.y = this.shown.turn + this.spin;
    this.frame();
  }

  /** Move in close on the whole piece, and back out as it comes apart. */
  private frame() {
    const splitEase = smooth(0, 0.8, this.shown.split);
    const closeFactor = this.width < 640 ? 0.6 : 0.76;
    const openFactor = this.width < 640 ? 1.06 : 1;
    const d = this.far * (closeFactor + (openFactor - closeFactor) * splitEase);
    this.camera.position.set(0, d * 0.42, d);
    this.camera.lookAt(0, 0, 0);
  }

  private anchor() {
    const l = this.layers.find((x) => x.order === this.state.active[0]);
    if (!l) return;
    const p = new Vector3();
    l.group.getWorldPosition(p);
    p.y += 0.05;
    p.project(this.camera);
    // Offset from the centre by the piece's on-screen half-width.
    const edge =
      new Vector3(W * 0.92, 0, 0).project(this.camera).x -
      new Vector3().project(this.camera).x;
    const x = p.x + (this.side === "left" ? -edge : edge);
    this.onAnchor(((x + 1) / 2) * this.width, ((1 - p.y) / 2) * this.height);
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
    const k = this.opts.still ? 1 : 1 - Math.exp(-dt * 7);
    this.shown.split += (this.state.split - this.shown.split) * k;
    this.shown.turn += (this.state.turn - this.shown.turn) * k;
    if (!this.opts.still) this.spin += dt * 0.22;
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
