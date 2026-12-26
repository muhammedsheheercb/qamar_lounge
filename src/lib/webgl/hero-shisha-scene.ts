import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  Quaternion,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface HeroShishaOptions {
  /** Fewer particles, lower pixel ratio, ~30fps. */
  lowPower: boolean;
  /** Render a single still frame and never animate. */
  still: boolean;
}

const lathe = (pts: [number, number][], segments = 64) =>
  new LatheGeometry(
    pts.map(([r, y]) => new Vector2(r, y)),
    segments,
  );

/**
 * Photorealistic billowing volumetric smoke shader using 2D procedural FBM
 * value noise in fragment space so every puff has silky, wispy curling edges.
 */
const HERO_SMOKE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aRot;
  attribute float aWarm;
  attribute float aSeed;
  varying float vAlpha;
  varying float vRot;
  varying float vWarm;
  varying float vSeed;
  uniform float uScale;
  void main() {
    vAlpha = aAlpha;
    vRot = aRot;
    vWarm = aWarm;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / max(1.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const HERO_SMOKE_FRAG = /* glsl */ `
  varying float vAlpha;
  varying float vRot;
  varying float vWarm;
  varying float vSeed;
  uniform vec3 uCoolColor;
  uniform vec3 uWarmColor;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    float c = cos(vRot);
    float s = sin(vRot);
    vec2 p = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);

    float n = fbm(p * 3.8 + vec2(vSeed * 0.31, -uTime * 0.14));
    float radial = smoothstep(0.5, 0.06, r);
    float wisp = smoothstep(0.24, 0.78, n * 0.85 + radial * 0.55);
    float alpha = radial * radial * wisp * vAlpha;
    if (alpha < 0.002) discard;

    // Subtle warm golden rim highlight on the upper-lit edges of smoke
    vec3 col = mix(uCoolColor, uWarmColor, clamp(vWarm + n * 0.25, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

const EMBER_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;
  uniform float uScale;
  void main() {
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / max(1.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const EMBER_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float hot = smoothstep(0.2, 0.0, d);
    vec3 col = mix(vec3(0.95, 0.44, 0.14), vec3(1.0, 0.92, 0.7), hot);
    gl_FragColor = vec4(col, core * core * vAlpha);
  }
`;

interface SmokePuff {
  seed: number;
  life: number;
  speed: number;
  rot: number;
  spin: number;
  warm: number;
  /** 0 = primary coal plume, 1 = purge-valve sideways wisp, 2 = ambient floor mist */
  layer: number;
}

interface EmberSpark {
  seed: number;
  life: number;
  speed: number;
  radius: number;
}

interface WaterBubble {
  mesh: Mesh;
  angle: number;
  radius: number;
  life: number;
  speed: number;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutQuint = (t: number) => 1 - (1 - t) ** 5;

/** Procedural diamond-cut crystal bump texture for crisp luxury glass facets. */
function makeCrystalBumpTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    const step = 32;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const g = ctx.createLinearGradient(x, y, x + step, y + step);
        g.addColorStop(0, "#d8d8d8");
        g.addColorStop(0.5, "#606060");
        g.addColorStop(1, "#ececec");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#303030";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(5, 2.5);
  return tex;
}

/** Procedural brushed-gold micro-grain + subtle horizontal lathe grooves. */
function makeBrushedMetalTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      const shade =
        112 + Math.floor(Math.sin(y * 0.7) * 14 + Math.random() * 18);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1.5);
    }
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
}

/** Procedural glowing cracked coconut-charcoal emissive map. */
function makeCoalEmissiveTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3a0e03";
    ctx.fillRect(0, 0, size, size);
    // Hot glowing ember core patches
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 10 + Math.random() * 26;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255, 195, 90, 0.95)");
      g.addColorStop(0.45, "rgba(255, 86, 20, 0.75)");
      g.addColorStop(1, "rgba(60, 12, 4, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    // Ashy dark speckles on top
    ctx.fillStyle = "rgba(20, 14, 12, 0.55)";
    for (let i = 0; i < 90; i++) {
      ctx.fillRect(
        Math.random() * size,
        Math.random() * size,
        2 + Math.random() * 6,
        2 + Math.random() * 5,
      );
    }
  }
  const tex = new CanvasTexture(c);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  return tex;
}

/** Soft obsidian-and-gold stage floor reflection pool beneath the crystal base. */
function makeFloorGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(256, 256, 12, 256, 256, 256);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.78)");
    grad.addColorStop(0.28, "rgba(20, 17, 12, 0.52)");
    grad.addColorStop(0.52, "rgba(208, 172, 108, 0.2)");
    grad.addColorStop(0.75, "rgba(200, 166, 106, 0.05)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
  }
  return new CanvasTexture(c);
}

/**
 * Photorealistic luxury 3D shisha centerpiece for the Qamar Lounge hero.
 * Features diamond-cut crystal refraction, brushed gold & obsidian stem,
 * slotted Lotus-style HMD cap, cracked incandescent coconut coals, internal
 * bubbling water, purge-valve wisps, and FBM volumetric curling smoke.
 */
export class HeroShishaScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 100);
  private root = new Group();
  private shishaGroup = new Group();
  private haloRings: Mesh[] = [];
  private emberLight: PointLight;
  private rimLight: SpotLight;
  private sweepLight: PointLight;
  private coalMaterial: MeshStandardMaterial;
  private smokePoints: Points;
  private emberPoints: Points;
  private puffs: SmokePuff[];
  private sparks: EmberSpark[];
  private bubbles: WaterBubble[] = [];
  private raf = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private yaw = 0.55;
  private spin = 0;
  private scrollOffset = 0;
  private tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  private pointerWind = { x: 0, tx: 0 };
  private entrance = 1;
  private baseCamZ = 18.8;
  private baseCamY = 4.45;
  private lookAtY = 4.15;
  private disposables: { dispose: () => void }[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    private opts: HeroShishaOptions,
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !opts.lowPower,
      powerPreference: opts.lowPower ? "low-power" : "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1.25 : 2),
    );
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    const pmrem = new PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    this.scene.environment = env;
    pmrem.dispose();
    this.disposables.push(env);

    // Luxury chiaroscuro studio lighting
    this.scene.add(new AmbientLight(0x2d2822, 0.85));

    const key = new DirectionalLight(0xfff1d6, 2.7);
    key.position.set(-5.5, 9, 7.5);

    this.rimLight = new SpotLight(0xf3dca8, 38, 28, Math.PI / 4.2, 0.65, 1.3);
    this.rimLight.position.set(5.2, 8.2, -5.8);
    this.rimLight.target.position.set(0, 3.6, 0);
    this.scene.add(this.rimLight.target);

    const warmFill = new DirectionalLight(0xd4895c, 1.05);
    warmFill.position.set(5, 1.5, 5.5);

    this.sweepLight = new PointLight(0xebd39f, 5.2, 12, 1.6);
    this.sweepLight.position.set(-3, 3.2, 3.5);

    this.emberLight = new PointLight(0xff641e, 10, 8.5, 1.45);
    this.emberLight.position.set(0, 6.05, 0.25);

    this.scene.add(
      key,
      this.rimLight,
      warmFill,
      this.sweepLight,
      this.emberLight,
    );

    // Procedural PBR textures
    const crystalBump = makeCrystalBumpTexture();
    const brushedBump = makeBrushedMetalTexture();
    const coalEmissive = makeCoalEmissiveTexture();
    this.disposables.push(crystalBump, brushedBump, coalEmissive);

    // Luxury PBR Materials
    const brushedGold = new MeshPhysicalMaterial({
      color: 0xdcb870,
      metalness: 0.98,
      roughness: 0.2,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.65,
    });
    const champagneGold = new MeshPhysicalMaterial({
      color: 0xeed59e,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.5,
      envMapIntensity: 1.8,
    });
    const antiqueBrass = new MeshStandardMaterial({
      color: 0x9b763b,
      metalness: 0.92,
      roughness: 0.34,
      bumpMap: brushedBump,
      bumpScale: 0.012,
      envMapIntensity: 1.35,
    });
    const obsidianMetal = new MeshPhysicalMaterial({
      color: 0x15181d,
      metalness: 0.78,
      roughness: 0.26,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.4,
    });
    const smokedCrystal = new MeshPhysicalMaterial({
      color: 0xe2d6be,
      metalness: 0.02,
      roughness: 0.05,
      transparent: true,
      opacity: 0.34,
      ior: 1.54,
      reflectivity: 0.95,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      bumpMap: crystalBump,
      bumpScale: 0.028,
      envMapIntensity: 2.6,
      depthWrite: false,
    });
    const waterMat = new MeshPhysicalMaterial({
      color: 0x524532,
      transparent: true,
      opacity: 0.46,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1,
      depthWrite: false,
    });
    const bubbleMat = new MeshBasicMaterial({
      color: 0xf8ebd0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const clayMat = new MeshStandardMaterial({
      color: 0x592a1a,
      roughness: 0.52,
      metalness: 0.12,
    });
    const hoseMat = new MeshStandardMaterial({
      color: 0x171614,
      roughness: 0.44,
      metalness: 0.2,
      bumpMap: brushedBump,
      bumpScale: 0.015,
    });
    this.coalMaterial = new MeshStandardMaterial({
      color: 0x1d0904,
      emissive: new Color(0xff5e18),
      emissiveMap: coalEmissive,
      emissiveIntensity: 2.6,
      roughness: 0.92,
    });

    this.disposables.push(
      brushedGold,
      champagneGold,
      antiqueBrass,
      obsidianMetal,
      smokedCrystal,
      waterMat,
      bubbleMat,
      clayMat,
      hoseMat,
      this.coalMaterial,
    );

    const addPart = (
      geo: BufferGeometry,
      mat: MeshStandardMaterial | MeshPhysicalMaterial | MeshBasicMaterial,
      y = 0,
    ) => {
      const m = new Mesh(geo, mat);
      m.position.y = y;
      this.shishaGroup.add(m);
      this.disposables.push(geo);
      return m;
    };

    // 1. Weighted gold pedestal base ring + diamond-cut smoked crystal vase
    addPart(
      lathe(
        [
          [0.001, 0],
          [1.06, 0],
          [1.1, 0.05],
          [1.04, 0.1],
          [0.98, 0.1],
        ],
        64,
      ),
      brushedGold,
    );

    addPart(
      lathe(
        [
          [0.001, 0.06],
          [1.02, 0.08],
          [1.38, 0.46],
          [1.52, 1.02],
          [1.34, 1.66],
          [0.82, 2.12],
          [0.42, 2.42],
          [0.35, 2.66],
          [0.42, 2.74],
        ],
        64,
      ),
      smokedCrystal,
    );

    // Gilded filigree bands hugging the crystal silhouette
    for (const [r, y, tube] of [
      [1.38, 0.46, 0.02],
      [1.52, 1.02, 0.025],
      [0.82, 2.11, 0.022],
      [0.42, 2.73, 0.028],
    ]) {
      const ring = addPart(
        new TorusGeometry(r, tube, 10, 72),
        champagneGold,
        y,
      );
      ring.rotation.x = Math.PI / 2;
    }

    // Internal stainless-gold downstem visible inside the crystal vase
    addPart(new CylinderGeometry(0.075, 0.075, 2.25, 24), antiqueBrass, 1.48);
    // Diffuser tip at bottom of downstem
    addPart(new CylinderGeometry(0.11, 0.09, 0.22, 24), brushedGold, 0.38);

    // Amber-tinted lounge water inside the crystal vase
    addPart(
      lathe(
        [
          [0.001, 0.09],
          [0.96, 0.12],
          [1.32, 0.46],
          [1.44, 1.02],
          [0.001, 1.02],
        ],
        48,
      ),
      waterMat,
    );

    // Rising effervescent water bubbles inside the vase
    const bubbleGeo = new SphereGeometry(0.032, 10, 10);
    this.disposables.push(bubbleGeo);
    const bubbleCount = opts.lowPower ? 7 : 15;
    for (let i = 0; i < bubbleCount; i++) {
      const b = new Mesh(bubbleGeo, bubbleMat);
      this.shishaGroup.add(b);
      this.bubbles.push({
        mesh: b,
        angle: (i / bubbleCount) * Math.PI * 2 + Math.random() * 0.4,
        radius: 0.16 + Math.random() * 0.78,
        life: Math.random(),
        speed: 0.24 + Math.random() * 0.24,
      });
    }

    // 2. Sculpted brushed-gold & obsidian luxury stem
    addPart(
      lathe(
        [
          [0.48, 2.66],
          [0.54, 2.76],
          [0.28, 2.88],
          [0.28, 3.0],
          [0.46, 3.12],
          [0.46, 3.24],
          [0.24, 3.36],
          [0.2, 3.54],
          [0.36, 3.66],
          [0.36, 3.76],
          [0.2, 3.88],
          [0.17, 4.32],
          [0.34, 4.44],
          [0.15, 4.58],
          [0.14, 5.12],
          [0.29, 5.22],
          [0.001, 5.26],
        ],
        64,
      ),
      brushedGold,
    );

    // Matte obsidian luxury sleeves with champagne-gold trim rings
    addPart(new CylinderGeometry(0.205, 0.205, 0.42, 36), obsidianMetal, 4.1);
    for (const y of [3.89, 4.31]) {
      const trim = addPart(
        new TorusGeometry(0.21, 0.018, 10, 48),
        champagneGold,
        y,
      );
      trim.rotation.x = Math.PI / 2;
    }

    // Dual decorative purge valve ports on the heart hub
    for (const side of [-1, 1]) {
      const valve = addPart(
        new CylinderGeometry(0.065, 0.08, 0.18, 20),
        champagneGold,
        3.7,
      );
      valve.rotation.z = side * (Math.PI / 2.2);
      valve.position.set(side * 0.34, 3.7, -0.14);
    }

    // 3. Wide scalloped hammered-gold ash tray with raised lip
    addPart(
      lathe(
        [
          [0.15, 4.82],
          [1.04, 4.82],
          [1.22, 4.91],
          [1.26, 4.94],
          [1.14, 4.95],
          [1.0, 4.88],
          [0.15, 4.88],
        ],
        64,
      ),
      antiqueBrass,
    );
    const trayRim = addPart(
      new TorusGeometry(1.22, 0.026, 10, 72),
      champagneGold,
      4.93,
    );
    trayRim.rotation.x = Math.PI / 2;

    // 4. Glazed phunnel bowl + precision Lotus-style HMD heat cap + 3 glowing coals
    addPart(
      lathe(
        [
          [0.16, 5.22],
          [0.36, 5.34],
          [0.56, 5.68],
          [0.5, 5.72],
          [0.001, 5.69],
        ],
        48,
      ),
      clayMat,
    );

    // HMD base & vented collar
    addPart(new CylinderGeometry(0.58, 0.56, 0.14, 40), obsidianMetal, 5.76);
    const hmdRim = addPart(
      new TorusGeometry(0.57, 0.022, 10, 56),
      champagneGold,
      5.83,
    );
    hmdRim.rotation.x = Math.PI / 2;

    // 3 incandescent coconut charcoal cubes resting inside the HMD
    for (const [x, z, rotY] of [
      [-0.19, 0.09, 0.35],
      [0.21, 0.05, 1.15],
      [-0.01, -0.19, 0.72],
    ]) {
      const coal = addPart(
        new CylinderGeometry(0.145, 0.15, 0.17, 6),
        this.coalMaterial,
        5.89,
      );
      coal.position.set(x, 5.89, z);
      coal.rotation.y = rotY;
    }

    // 5. Sweeping luxury leather hose + metallic coil guard + gold-obsidian mouthpiece
    const curve = new CatmullRomCurve3([
      new Vector3(0.26, 3.96, 0),
      new Vector3(0.98, 4.18, 0.28),
      new Vector3(1.96, 3.38, 0.86),
      new Vector3(2.3, 1.72, 1.34),
      new Vector3(1.98, 0.58, 1.78),
      new Vector3(1.36, 0.28, 2.14),
    ]);
    addPart(new TubeGeometry(curve, 140, 0.088, 16), hoseMat);

    const port = addPart(new SphereGeometry(0.14, 24, 16), champagneGold);
    port.position.set(0.26, 3.96, 0);

    const up = new Vector3(0, 1, 0);
    const orientAlongCurve = (m: Mesh, at: number, offset: number) => {
      const dir = curve.getTangent(at).normalize();
      m.quaternion.copy(new Quaternion().setFromUnitVectors(up, dir));
      m.position.copy(curve.getPoint(at)).addScaledVector(dir, offset);
    };
    orientAlongCurve(
      addPart(new CylinderGeometry(0.12, 0.115, 0.3, 24), brushedGold),
      0.03,
      0,
    );
    // Decorative gold spring rings near the hose port
    for (const t of [0.07, 0.09, 0.11, 0.13]) {
      const coil = addPart(new TorusGeometry(0.1, 0.012, 8, 24), champagneGold);
      const dir = curve.getTangent(t).normalize();
      coil.quaternion.copy(
        new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), dir),
      );
      coil.position.copy(curve.getPoint(t));
    }
    orientAlongCurve(
      addPart(new CylinderGeometry(0.115, 0.105, 0.24, 24), champagneGold),
      1,
      0.08,
    );
    orientAlongCurve(
      addPart(new CylinderGeometry(0.105, 0.084, 0.54, 24), obsidianMetal),
      1,
      0.46,
    );
    orientAlongCurve(
      addPart(new CylinderGeometry(0.084, 0.044, 0.46, 24), champagneGold),
      1,
      0.94,
    );

    this.shishaGroup.position.y = -0.22;
    this.root.add(this.shishaGroup);

    // 6. Luxury floor reflection pool + subtle concentric gold stage rings
    const floorTex = makeFloorGlowTexture();
    const floorMat = new MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
    });
    const floorGeo = new PlaneGeometry(8.5, 8.5);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0.2, -0.28, 0.2);
    this.root.add(floor);
    this.disposables.push(floorTex, floorMat, floorGeo);

    // Delicate architectural gold rings floating around the pedestal base
    for (const [inner, outer, opacity, y] of [
      [1.85, 1.88, 0.32, -0.24],
      [2.55, 2.575, 0.18, -0.25],
      [3.35, 3.37, 0.09, -0.26],
    ]) {
      const rGeo = new RingGeometry(inner, outer, 96);
      const rMat = new MeshBasicMaterial({
        color: 0xd8b46e,
        transparent: true,
        opacity,
        depthWrite: false,
        side: 2,
      });
      const ring = new Mesh(rGeo, rMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, y, 0);
      this.root.add(ring);
      this.haloRings.push(ring);
      this.disposables.push(rGeo, rMat);
    }

    this.scene.add(this.root);

    // 7. Multi-layered Volumetric FBM 3D Smoke
    const puffCount = opts.lowPower ? 64 : 145;
    this.puffs = Array.from({ length: puffCount }, (_, i) => {
      const ratio = i / puffCount;
      const layer = ratio < 0.62 ? 0 : ratio < 0.8 ? 1 : 2;
      return {
        seed: Math.random() * 100,
        life: Math.random(),
        speed:
          layer === 0
            ? 0.085 + Math.random() * 0.055
            : layer === 1
              ? 0.12 + Math.random() * 0.07
              : 0.045 + Math.random() * 0.035,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.42,
        warm:
          layer === 0
            ? 0.42 + Math.random() * 0.48
            : layer === 1
              ? 0.25 + Math.random() * 0.35
              : 0.18 + Math.random() * 0.3,
        layer,
      };
    });

    const smokeGeo = new BufferGeometry();
    smokeGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(puffCount * 3), 3),
    );
    smokeGeo.setAttribute(
      "aSize",
      new BufferAttribute(new Float32Array(puffCount), 1),
    );
    smokeGeo.setAttribute(
      "aAlpha",
      new BufferAttribute(new Float32Array(puffCount), 1),
    );
    smokeGeo.setAttribute(
      "aRot",
      new BufferAttribute(new Float32Array(puffCount), 1),
    );
    smokeGeo.setAttribute(
      "aWarm",
      new BufferAttribute(new Float32Array(puffCount), 1),
    );
    smokeGeo.setAttribute(
      "aSeed",
      new BufferAttribute(new Float32Array(puffCount), 1),
    );

    const smokeMat = new ShaderMaterial({
      vertexShader: HERO_SMOKE_VERT,
      fragmentShader: HERO_SMOKE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
      uniforms: {
        uCoolColor: { value: new Color(0xe8e1d6) },
        uWarmColor: { value: new Color(0xecd099) },
        uScale: { value: 1 },
        uTime: { value: 0 },
      },
    });
    this.smokePoints = new Points(smokeGeo, smokeMat);
    this.scene.add(this.smokePoints);
    this.disposables.push(smokeGeo, smokeMat);

    // 8. Rising glowing coal micro-sparks
    const sparkCount = opts.lowPower ? 12 : 28;
    this.sparks = Array.from({ length: sparkCount }, (_, i) => ({
      seed: Math.random() * 100,
      life: i / sparkCount,
      speed: 0.14 + Math.random() * 0.15,
      radius: 0.08 + Math.random() * 0.3,
    }));

    const sparkGeo = new BufferGeometry();
    sparkGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(sparkCount * 3), 3),
    );
    sparkGeo.setAttribute(
      "aSize",
      new BufferAttribute(new Float32Array(sparkCount), 1),
    );
    sparkGeo.setAttribute(
      "aAlpha",
      new BufferAttribute(new Float32Array(sparkCount), 1),
    );
    const sparkMat = new ShaderMaterial({
      vertexShader: EMBER_VERT,
      fragmentShader: EMBER_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uScale: { value: 1 },
      },
    });
    this.emberPoints = new Points(sparkGeo, sparkMat);
    this.scene.add(this.emberPoints);
    this.disposables.push(sparkGeo, sparkMat, this.renderer);

    this.updateParticles(0);
    this.updateBubbles(0);
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    const aspect = width / height;
    this.camera.aspect = aspect;

    // Hero-stage framing: gives generous vertical room for rising smoke plumes
    if (aspect >= 1.35) {
      this.camera.fov = 29;
      this.baseCamZ = 18.6;
      this.baseCamY = 4.55;
      this.lookAtY = 4.1;
    } else if (aspect >= 0.9) {
      this.camera.fov = 30;
      this.baseCamZ = 19.8;
      this.baseCamY = 4.4;
      this.lookAtY = 4.0;
    } else {
      this.camera.fov = 32;
      this.baseCamZ = 22.8;
      this.baseCamY = 4.2;
      this.lookAtY = 3.85;
    }

    this.camera.position.set(0, this.baseCamY, this.baseCamZ);
    this.camera.lookAt(0, this.lookAtY, 0);
    this.camera.updateProjectionMatrix();

    const scale = height * this.renderer.getPixelRatio() * 1.18;
    (this.smokePoints.material as ShaderMaterial).uniforms.uScale.value = scale;
    (this.emberPoints.material as ShaderMaterial).uniforms.uScale.value =
      scale * 0.42;

    if (!this.running) this.render();
  }

  private updateBubbles(dt: number) {
    for (const b of this.bubbles) {
      b.life = (b.life + dt * b.speed) % 1;
      const t = b.life;
      const y = 0.2 + t * 0.8;
      const wobble = Math.sin(this.time * 4.2 + b.angle * 3) * 0.045;
      const r = b.radius * (1 - t * 0.14);
      b.mesh.position.set(
        Math.cos(b.angle) * r + wobble,
        y,
        Math.sin(b.angle) * r,
      );
      const s = Math.sin(t * Math.PI) * 1.15;
      b.mesh.scale.setScalar(Math.max(0.01, s));
    }
  }

  private updateParticles(dt: number) {
    const pos = this.smokePoints.geometry.getAttribute(
      "position",
    ) as BufferAttribute;
    const size = this.smokePoints.geometry.getAttribute(
      "aSize",
    ) as BufferAttribute;
    const alpha = this.smokePoints.geometry.getAttribute(
      "aAlpha",
    ) as BufferAttribute;
    const rot = this.smokePoints.geometry.getAttribute(
      "aRot",
    ) as BufferAttribute;
    const warm = this.smokePoints.geometry.getAttribute(
      "aWarm",
    ) as BufferAttribute;
    const seedAttr = this.smokePoints.geometry.getAttribute(
      "aSeed",
    ) as BufferAttribute;

    const smokeMat = this.smokePoints.material as ShaderMaterial;
    smokeMat.uniforms.uTime.value = this.time;

    const wind = this.pointerWind.x;
    const smokeBoost = easeOutCubic(this.entrance);

    for (let i = 0; i < this.puffs.length; i++) {
      const p = this.puffs[i];
      p.life = (p.life + dt * p.speed) % 1;
      p.rot += p.spin * dt;
      const t = p.life;

      if (p.layer === 0) {
        // Primary silky curling plume rising freely high above the coals
        const rise = t * 4.9;
        const helix = Math.sin(this.time * 0.62 + p.seed + t * 4.5);
        const swayX = helix * (0.12 + t * 1.85) + wind * t * 1.8;
        const driftZ =
          Math.cos(this.time * 0.45 + p.seed * 1.5 + t * 3.3) * (0.1 + t * 1.1);
        pos.setXYZ(i, swayX, 5.95 + rise, driftZ);
        size.setX(i, 0.9 + t * 7.4);
        const fadeIn = Math.min(1, t / 0.1);
        const fadeOut = (1 - t) ** 1.35;
        alpha.setX(i, fadeIn * fadeOut * 0.38 * (0.35 + 0.65 * smokeBoost));
        warm.setX(i, p.warm * (1 - t * 0.55));
      } else if (p.layer === 1) {
        // Signature horizontal purge-valve smoke wisps drifting from the stem hub
        const dir = p.seed % 2 > 1 ? 1 : -1;
        const out = 0.38 + t * 2.9;
        const x = dir * out + wind * t * 1.1;
        const y = 3.68 + t * 1.65 + Math.sin(this.time + p.seed) * 0.18;
        const z = Math.cos(p.seed * 2.3) * (0.18 + t * 0.9);
        pos.setXYZ(i, x, y, z);
        size.setX(i, 0.65 + t * 4.4);
        const env = Math.min(1, t / 0.14) * (1 - t) ** 1.5;
        alpha.setX(i, env * 0.24 * smokeBoost);
        warm.setX(i, p.warm);
      } else {
        // Ambient low lounge mist gliding around the crystal base
        const spread = Math.sin(p.seed) * 3.8 + wind * 1.4;
        const driftX =
          spread + Math.sin(this.time * 0.28 + p.seed + t * 2.2) * 1.6;
        const driftY = 0.25 + t * 3.4;
        const driftZ = Math.cos(p.seed * 1.9) * 2.0 - 0.5;
        pos.setXYZ(i, driftX, driftY, driftZ);
        size.setX(i, 2.8 + t * 5.8);
        const env = Math.sin(t * Math.PI);
        alpha.setX(i, env * 0.18 * smokeBoost);
        warm.setX(i, p.warm);
      }
      rot.setX(i, p.rot);
      seedAttr.setX(i, p.seed);
    }
    pos.needsUpdate = true;
    size.needsUpdate = true;
    alpha.needsUpdate = true;
    rot.needsUpdate = true;
    warm.needsUpdate = true;
    seedAttr.needsUpdate = true;

    // Micro-sparks rising from coals
    const sPos = this.emberPoints.geometry.getAttribute(
      "position",
    ) as BufferAttribute;
    const sSize = this.emberPoints.geometry.getAttribute(
      "aSize",
    ) as BufferAttribute;
    const sAlpha = this.emberPoints.geometry.getAttribute(
      "aAlpha",
    ) as BufferAttribute;

    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      s.life = (s.life + dt * s.speed) % 1;
      const t = s.life;
      const angle = s.seed + this.time * 1.15 + t * 3.8;
      const r = s.radius + t * 0.95;
      const x = Math.cos(angle) * r + wind * t * 0.9;
      const y = 5.95 + t * 3.6;
      const z = Math.sin(angle) * r;
      sPos.setXYZ(i, x, y, z);
      sSize.setX(
        i,
        (0.4 + (1 - t) * 0.5) * (0.7 + 0.3 * Math.sin(this.time * 9 + s.seed)),
      );
      const env = Math.min(1, t / 0.12) * (1 - t) ** 1.55;
      sAlpha.setX(i, env * 0.92 * smokeBoost);
    }
    sPos.needsUpdate = true;
    sSize.needsUpdate = true;
    sAlpha.needsUpdate = true;
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const minStep = this.opts.lowPower ? 1000 / 30 : 0;
    const elapsed = now - this.last;
    if (elapsed < minStep) return;
    const dt = Math.min(0.05, elapsed / 1000);
    this.last = now;
    this.time += dt;

    // Smooth auto-turntable + flick inertia
    this.yaw += (0.22 + this.spin) * dt;
    this.spin *= Math.exp(-dt * 2.3);

    // Smooth pointer parallax & smoke wind
    this.tilt.x += (this.tilt.tx - this.tilt.x) * Math.min(1, dt * 3.5);
    this.tilt.y += (this.tilt.ty - this.tilt.y) * Math.min(1, dt * 3.5);
    this.pointerWind.x +=
      (this.pointerWind.tx - this.pointerWind.x) * Math.min(1, dt * 2.4);

    // Cinematic hero entrance (dolly-in, regal settle & light bloom)
    if (this.entrance < 1) {
      this.entrance = Math.min(1, this.entrance + dt / 2.4);
    }
    const e = easeOutQuint(this.entrance);

    // Camera responds to entrance, pointer orbit, and subtle scroll depth
    this.camera.position.z =
      this.baseCamZ + (1 - e) * 3.8 + this.scrollOffset * 1.8;
    this.camera.position.x = this.tilt.y * 1.45;
    this.camera.position.y =
      this.baseCamY +
      (1 - e) * 1.2 -
      this.tilt.x * 0.75 +
      this.scrollOffset * 1.1;
    this.camera.lookAt(0, this.lookAtY - this.scrollOffset * 0.35, 0);

    this.shishaGroup.rotation.set(
      this.tilt.x * 0.5,
      this.yaw - (1 - e) * 2.2 + this.tilt.y * 0.85,
      0,
    );
    this.shishaGroup.scale.setScalar(0.84 + 0.16 * e);
    this.shishaGroup.position.y =
      -0.22 - (1 - e) * 0.9 + Math.sin(this.time * 0.9) * 0.06;

    // Gentle golden halo ring breathing
    for (let i = 0; i < this.haloRings.length; i++) {
      const pulse = 1 + Math.sin(this.time * 0.8 - i * 0.9) * 0.025;
      this.haloRings[i].scale.setScalar(pulse * (0.8 + 0.2 * e));
    }

    // Orbiting luxury golden highlight light across the brushed-gold stem
    this.sweepLight.position.set(
      Math.cos(this.time * 0.45) * 4.2,
      3.4 + Math.sin(this.time * 0.7) * 0.8,
      Math.sin(this.time * 0.45) * 3.8 + 1.5,
    );

    // Breathing coal glow
    const flicker =
      0.78 +
      0.22 * Math.sin(this.time * 2.2) +
      0.11 * Math.sin(this.time * 6.8 + 1.2);
    this.emberLight.intensity = 9.5 * flicker * (0.35 + 0.65 * e);
    this.coalMaterial.emissiveIntensity = 1.9 + 1.15 * flicker;
    this.rimLight.intensity = 30 + 12 * e + 3 * Math.sin(this.time * 0.85);

    this.updateBubbles(dt);
    this.updateParticles(dt);
    this.render();
  };

  /** Play the cinematic hero entrance once. */
  playEntrance() {
    if (!this.opts.still) this.entrance = 0;
  }

  /** Drag by a horizontal pixel delta; feeds turntable inertia. */
  drag(dx: number) {
    if (this.opts.still) return;
    this.spin = Math.max(-6, Math.min(6, this.spin + dx * 0.024));
  }

  /** Normalized pointer position (-1..1) for parallax orbit & smoke wind. */
  pointer(nx: number, ny: number) {
    this.tilt.tx = ny * 0.1;
    this.tilt.ty = nx * 0.26;
    this.pointerWind.tx = nx * 0.9;
  }

  /** Scroll progress (0..1) across the hero viewport for subtle depth parallax. */
  scroll(progress: number) {
    this.scrollOffset = Math.max(0, Math.min(1, progress));
  }

  start() {
    if (this.opts.still) {
      this.shishaGroup.rotation.set(0, this.yaw, 0);
      this.render();
      return;
    }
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
  }
}
