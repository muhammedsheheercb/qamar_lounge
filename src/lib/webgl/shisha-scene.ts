import {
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
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface ShishaOptions {
  /** Fewer particles, lower pixel ratio, ~30fps. */
  lowPower: boolean;
  /** Render a single still frame and never animate. */
  still: boolean;
}

const lathe = (pts: [number, number][], segments = 48) =>
  new LatheGeometry(
    pts.map(([r, y]) => new Vector2(r, y)),
    segments,
  );

const SMOKE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;
  uniform float uScale;
  void main() {
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const SMOKE_FRAG = /* glsl */ `
  varying float vAlpha;
  uniform vec3 uColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha);
  }
`;

interface Puff {
  seed: number;
  life: number;
  speed: number;
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Soft radial contact shadow, drawn once into a small canvas. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(c);
}

/**
 * Premium brass-and-crystal shisha with glowing coals and slow smoke.
 * Turns slowly on its own, can be dragged (with inertia), tilts towards the
 * pointer and plays a one-off entrance. Self-contained: owns its renderer,
 * loop and disposal.
 */
export class ShishaScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 100);
  private group = new Group();
  private ember: PointLight;
  private coalMaterial: MeshStandardMaterial;
  private smoke: Points;
  private puffs: Puff[];
  private raf = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private yaw = 0.6;
  private spin = 0;
  private tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  private entrance = 1;
  private disposables: { dispose: () => void }[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    private opts: ShishaOptions,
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
    pmrem.dispose();
    this.disposables.push(env);

    // Framed so the hose stays inside the canvas through a full turn.
    this.camera.position.set(0, 4.2, 19.5);
    this.camera.lookAt(0, 3.7, 0);

    this.scene.add(new AmbientLight(0x4a4632, 1.1));
    const key = new DirectionalLight(0xfff0d2, 2.4);
    key.position.set(-4, 7, 6);
    const rim = new DirectionalLight(0xe4cb92, 2.8);
    rim.position.set(5, 4, -5);
    const fill = new DirectionalLight(0xb9c3a0, 0.7);
    fill.position.set(4, 1, 6);
    this.scene.add(key, rim, fill);

    this.ember = new PointLight(0xff7a2e, 6, 6, 1.6);
    this.ember.position.set(0, 5.6, 0.4);
    this.scene.add(this.ember);

    const brass = new MeshStandardMaterial({
      color: 0xd2ae6c,
      metalness: 1,
      roughness: 0.26,
      envMapIntensity: 1.2,
    });
    const darkBrass = new MeshStandardMaterial({
      color: 0x9a7740,
      metalness: 1,
      roughness: 0.4,
    });
    // Cut crystal: few lathe segments + flat shading give polished facets.
    const glass = new MeshPhysicalMaterial({
      color: 0xd9cfb0,
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2,
      flatShading: true,
      depthWrite: false,
    });
    const water = new MeshStandardMaterial({
      color: 0x6f7c58,
      transparent: true,
      opacity: 0.4,
      roughness: 0.15,
      depthWrite: false,
    });
    const clay = new MeshStandardMaterial({ color: 0x9a5636, roughness: 0.8 });
    const hoseMat = new MeshStandardMaterial({
      color: 0x2b2a22,
      roughness: 0.5,
      metalness: 0.15,
    });
    this.coalMaterial = new MeshStandardMaterial({
      color: 0x2a120a,
      emissive: new Color(0xff5a1a),
      emissiveIntensity: 1.6,
      roughness: 1,
    });
    this.disposables.push(
      brass,
      darkBrass,
      glass,
      water,
      clay,
      hoseMat,
      this.coalMaterial,
    );

    const add = (geo: BufferGeometry, mat: MeshStandardMaterial, y = 0) => {
      const m = new Mesh(geo, mat);
      m.position.y = y;
      this.group.add(m);
      this.disposables.push(geo);
      return m;
    };

    // Smoked-glass vase and water.
    add(
      lathe(
        [
          [0.001, 0],
          [0.95, 0.04],
          [1.32, 0.45],
          [1.42, 0.95],
          [1.25, 1.55],
          [0.72, 2.0],
          [0.34, 2.3],
          [0.3, 2.55],
          [0.36, 2.62],
        ],
        16,
      ),
      glass,
    );
    // Gilded bands painted on the crystal.
    for (const [r, y] of [
      // Pulled in by cos(π/16) so the bands sit on the flat facets.
      [1.3, 0.45],
      [1.395, 0.95],
      [0.72, 1.98],
    ]) {
      add(new TorusGeometry(r, 0.022, 6, 64), brass, y).rotation.x =
        Math.PI / 2;
    }
    add(
      lathe([
        [0.001, 0.05],
        [0.9, 0.09],
        [1.26, 0.45],
        [1.33, 0.95],
        [0.001, 0.95],
      ]),
      water,
    );
    // Brass stem with turned collars.
    add(
      lathe(
        [
          [0.44, 2.5],
          [0.48, 2.6],
          [0.24, 2.7],
          [0.24, 2.84],
          [0.4, 2.94],
          [0.4, 3.02],
          [0.2, 3.12],
          [0.17, 3.3],
          [0.3, 3.4],
          [0.3, 3.46],
          [0.17, 3.58],
          [0.15, 4.08],
          [0.3, 4.18],
          [0.13, 4.32],
          [0.12, 4.86],
          [0.27, 4.96],
          [0.001, 5.0],
        ],
        64,
      ),
      brass,
    );
    // Ash tray.
    add(new CylinderGeometry(1.05, 0.95, 0.06, 48), darkBrass, 4.62);
    add(new TorusGeometry(1.02, 0.035, 8, 64), brass, 4.65).rotation.x =
      Math.PI / 2;
    // Clay bowl, foil and coals.
    add(
      lathe([
        [0.16, 4.98],
        [0.34, 5.08],
        [0.52, 5.42],
        [0.001, 5.44],
      ]),
      clay,
    );
    add(new CylinderGeometry(0.56, 0.54, 0.02, 32), darkBrass, 5.45);
    for (const [x, z] of [
      [-0.17, 0.05],
      [0.18, -0.06],
    ]) {
      const coal = add(
        new CylinderGeometry(0.15, 0.15, 0.16, 6),
        this.coalMaterial,
        5.54,
      );
      coal.position.set(x, 5.54, z);
    }

    // Hose: from the stem port, arcing out and down to the mouthpiece.
    const curve = new CatmullRomCurve3([
      new Vector3(0.24, 3.75, 0),
      new Vector3(0.9, 3.95, 0.25),
      new Vector3(1.85, 3.2, 0.8),
      new Vector3(2.2, 1.6, 1.25),
      new Vector3(1.9, 0.5, 1.7),
      new Vector3(1.3, 0.25, 2.05),
    ]);
    add(new TubeGeometry(curve, 120, 0.085, 12), hoseMat);
    const port = add(new SphereGeometry(0.13, 20, 14), brass);
    port.position.set(0.24, 3.75, 0);
    // Brass ferrule where the hose leaves the stem, and a turned mouthpiece
    // continuing along the hose's end direction.
    const up = new Vector3(0, 1, 0);
    const orient = (m: Mesh, at: number, offset: number) => {
      const dir = curve.getTangent(at).normalize();
      m.quaternion.copy(new Quaternion().setFromUnitVectors(up, dir));
      m.position.copy(curve.getPoint(at)).addScaledVector(dir, offset);
    };
    orient(add(new CylinderGeometry(0.11, 0.11, 0.28, 20), brass), 0.03, 0);
    orient(add(new CylinderGeometry(0.11, 0.1, 0.22, 20), brass), 1, 0.08);
    orient(add(new CylinderGeometry(0.1, 0.08, 0.5, 20), darkBrass), 1, 0.42);
    orient(add(new CylinderGeometry(0.08, 0.045, 0.42, 20), brass), 1, 0.88);

    this.group.position.y = -0.2;
    this.scene.add(this.group);

    // Contact shadow: stays put while the shisha turns and floats.
    const shadowTex = shadowTexture();
    const shadowMat = new MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      color: 0x000000,
    });
    const shadowGeo = new PlaneGeometry(5.6, 5.6);
    const shadow = new Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0.35, -0.24, 0.3);
    this.scene.add(shadow);
    this.disposables.push(shadowTex, shadowMat, shadowGeo);

    // Smoke particles.
    const count = opts.lowPower ? 34 : 70;
    this.puffs = Array.from({ length: count }, (_, i) => ({
      seed: Math.random() * 100,
      life: i / count,
      speed: 0.09 + Math.random() * 0.06,
    }));
    const geo = new BufferGeometry();
    geo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(count * 3), 3),
    );
    geo.setAttribute("aSize", new BufferAttribute(new Float32Array(count), 1));
    geo.setAttribute("aAlpha", new BufferAttribute(new Float32Array(count), 1));
    const smokeMat = new ShaderMaterial({
      vertexShader: SMOKE_VERT,
      fragmentShader: SMOKE_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new Color(0xeee6d4) },
        uScale: { value: 1 },
      },
    });
    this.smoke = new Points(geo, smokeMat);
    this.scene.add(this.smoke);
    this.disposables.push(geo, smokeMat, this.renderer);

    this.updateSmoke(0);
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    const mat = this.smoke.material as ShaderMaterial;
    mat.uniforms.uScale.value = height * this.renderer.getPixelRatio() * 1.1;
    if (!this.running) this.render();
  }

  private updateSmoke(dt: number) {
    const pos = this.smoke.geometry.getAttribute("position") as BufferAttribute;
    const size = this.smoke.geometry.getAttribute("aSize") as BufferAttribute;
    const alpha = this.smoke.geometry.getAttribute("aAlpha") as BufferAttribute;
    this.puffs.forEach((p, i) => {
      p.life = (p.life + dt * p.speed) % 1;
      const t = p.life;
      // Fades out before the top of the frame (~y 8.5).
      const rise = t * 2.6;
      const sway = Math.sin(this.time * 0.5 + p.seed) * (0.08 + t * 0.9);
      const drift = Math.cos(this.time * 0.37 + p.seed * 1.7) * t * 0.6;
      pos.setXYZ(i, sway, 5.62 + rise, drift);
      size.setX(i, 0.5 + t * 4.6);
      // Visible right from the coals, thinning out as it climbs.
      const fadeIn = Math.min(1, t / 0.08);
      alpha.setX(i, fadeIn * (1 - t) ** 1.6 * 0.2);
    });
    pos.needsUpdate = true;
    size.needsUpdate = true;
    alpha.needsUpdate = true;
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
    // Auto-turn plus drag velocity (decays like a flicked turntable).
    this.yaw += (0.18 + this.spin) * dt;
    this.spin *= Math.exp(-dt * 2.2);
    this.tilt.x += (this.tilt.tx - this.tilt.x) * Math.min(1, dt * 4);
    this.tilt.y += (this.tilt.ty - this.tilt.y) * Math.min(1, dt * 4);
    // One-off entrance: rise, grow and settle a half turn into place.
    if (this.entrance < 1)
      this.entrance = Math.min(1, this.entrance + dt / 1.8);
    const e = easeOutCubic(this.entrance);
    this.group.rotation.set(
      this.tilt.x,
      this.yaw - (1 - e) * 2.4 + this.tilt.y,
      0,
    );
    this.group.scale.setScalar(0.84 + 0.16 * e);
    this.group.position.y =
      -0.2 - (1 - e) * 0.9 + Math.sin(this.time * 0.8) * 0.06;
    const flicker =
      0.75 +
      0.25 * Math.sin(this.time * 2.3) +
      0.12 * Math.sin(this.time * 7.1 + 1.3);
    this.ember.intensity = 5 * flicker;
    this.coalMaterial.emissiveIntensity = 1.2 + 0.8 * flicker;
    this.updateSmoke(dt);
    this.render();
  };

  /** Play the entrance once (call when the shisha first scrolls into view). */
  playEntrance() {
    if (!this.opts.still) this.entrance = 0;
  }

  /** Drag by a horizontal pixel delta; feeds the turntable's velocity. */
  drag(dx: number) {
    if (this.opts.still) return;
    this.spin = Math.max(-6, Math.min(6, this.spin + dx * 0.02));
  }

  /** Pointer position in -1..1 across the canvas: a gentle tilt towards it. */
  pointer(nx: number, ny: number) {
    this.tilt.tx = ny * 0.08;
    this.tilt.ty = nx * 0.22;
  }

  start() {
    if (this.opts.still) {
      this.group.rotation.set(0, this.yaw, 0);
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
