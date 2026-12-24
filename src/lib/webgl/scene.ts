import {
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

type Tick = (deltaRatio: number) => void;

/**
 * Shared full-viewport WebGL layer (reference objects/scene.js): a fixed,
 * pointer-transparent canvas prepended to <main id="main"> with an
 * orthographic camera in CSS pixel units.
 */
export class WebGLScene {
  static instance: WebGLScene | null = null;
  static refs = 0;

  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera: OrthographicCamera;
  private ticks = new Set<Tick>();
  private raf = 0;
  private last = 0;
  private resizeTimer: number | undefined;

  static acquire(): WebGLScene {
    WebGLScene.instance ??= new WebGLScene();
    WebGLScene.refs += 1;
    return WebGLScene.instance;
  }

  static release() {
    WebGLScene.refs -= 1;
    if (WebGLScene.refs <= 0 && WebGLScene.instance) {
      WebGLScene.instance.destroy();
      WebGLScene.instance = null;
      WebGLScene.refs = 0;
    }
  }

  private constructor() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer = new WebGLRenderer({ alpha: true });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.setSize(w, h);
    this.camera = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -10, 10);
    this.camera.position.z = 1;
    Object.assign(this.renderer.domElement.style, {
      position: "fixed",
      left: "0",
      right: "0",
      top: "0",
      bottom: "0",
      zIndex: "0",
      pointerEvents: "none",
    });
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    document.querySelector("main#main")?.prepend(this.renderer.domElement);
    window.addEventListener("resize", this.onResize);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  onTick(fn: Tick) {
    this.ticks.add(fn);
    return () => this.ticks.delete(fn);
  }

  private loop = (now: number) => {
    const deltaRatio = (now - this.last) / (1000 / 60);
    this.last = now;
    for (const t of this.ticks) t(deltaRatio);
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  };

  private onResize = () => {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.left = -w / 2;
      this.camera.right = w / 2;
      this.camera.top = h / 2;
      this.camera.bottom = -h / 2;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      this.renderer.setSize(w, h);
    }, 100);
  };

  private destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    window.clearTimeout(this.resizeTimer);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
