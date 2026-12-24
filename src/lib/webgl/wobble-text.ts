import { Color, type Material, Vector2, Vector3 } from "three";
import { Text } from "troika-three-text";

const HEADER = /* glsl */ `
uniform vec2 uNoiseScale;
uniform vec2 uNoiseStrength;
uniform vec2 uNoiseOffset;
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float map(float min1, float max1, float min2, float max2, float value) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}
float normalizeNoise(float noise) { return map(0.0, 1.0, -1.0, 1.0, noise); }
`;

const BODY = /* glsl */ `
float noiseValue = snoise(gl_Position.xy + uNoiseOffset);
vec2 displacement = vec2(
  normalizeNoise(noiseValue * uNoiseScale.x) * uNoiseStrength.x,
  normalizeNoise(noiseValue * uNoiseScale.y) * uNoiseStrength.y
);
gl_Position.xy += displacement;
`;

export interface WordStyle {
  fontSize: number;
  font: string;
  color?: Color;
  outlineColor?: Color;
  outlineWidth?: number;
}

export type WordStyler = (wordIndexGlobal: number) => WordStyle;

export interface WordMeta {
  lineIndex: number;
  defaultPosition: Vector3;
  initialPosition: Vector3;
}

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

/**
 * Port of reference objects/wobble-text.js: one troika Text mesh per word,
 * laid out in centred lines, with a simplex-noise vertex displacement.
 */
export class WobbleText {
  static wordSpace = 0.1;
  static lineHeight = 0.63;
  static reducedMotion =
    typeof window === "undefined"
      ? ({ matches: false } as Pick<MediaQueryList, "matches">)
      : window.matchMedia("(prefers-reduced-motion: reduce)");

  static colors = {
    primary: new Color("#65734b"),
    secondary: new Color("#faf7f0"),
  };

  readonly meshes: Text[] = [];
  readonly meta = new WeakMap<Text, WordMeta>();
  totalWidth = 0;
  totalHeight = 0;
  readonly uniforms = {
    uNoiseScale: { value: new Vector2(3.4, 1.25) },
    uNoiseStrength: { value: new Vector2(0.003, 0.02) },
    uNoiseOffset: { value: new Vector2() },
  };
  onReady?: () => void;

  constructor(text: string, styler: WordStyler, offset = new Vector3()) {
    if (window.innerWidth < 1024) {
      this.uniforms.uNoiseScale.value.multiplyScalar(0.5);
    }
    const lines = text.split("\n").map((l) => l.split(" "));
    const totalWords = lines.reduce((n, l) => n + l.length, 0);
    let globalIndex = 0;
    let synced = 0;

    for (const [lineIndex, words] of lines.entries()) {
      let lineWidth = 0;
      let cursor = 0;
      const lineMeshes: Text[] = [];
      for (const [wordIndex, word] of words.entries()) {
        const mesh = new Text();
        const style = styler(globalIndex++);
        mesh.fontSize = style.fontSize;
        mesh.font = style.font;
        if (style.color) mesh.color = style.color;
        if (style.outlineColor) mesh.outlineColor = style.outlineColor;
        if (style.outlineWidth !== undefined)
          mesh.outlineWidth = style.outlineWidth;
        mesh.glyphGeometryDetail = 10;
        mesh.text = word;
        mesh.anchorX = "middle";
        mesh.anchorY = "middle";
        const mat = Array.isArray(mesh.material)
          ? mesh.material[0]
          : mesh.material;
        this.patch(mat);
        this.meshes.push(mesh);
        lineMeshes.push(mesh);

        mesh.sync(() => {
          const bb = mesh.geometry.boundingBox;
          if (!bb) return;
          const w = Math.abs(bb.min.x) + bb.max.x;
          const lh = (Math.abs(bb.min.y) + bb.max.y) * WobbleText.lineHeight;
          const blockHeight = lh * lines.length;
          const x = cursor;
          const y =
            lh * (lines.length - 1 - lineIndex) -
            0.5 * blockHeight * WobbleText.lineHeight;
          mesh.position.set(x + offset.x, y + offset.y, 0);
          this.meta.set(mesh, {
            lineIndex,
            defaultPosition: new Vector3(x, y, 0),
            initialPosition: new Vector3(),
          });
          lineWidth += w + WobbleText.wordSpace;
          cursor += w + WobbleText.wordSpace * mesh.fontSize;
          if (wordIndex === words.length - 1) {
            const half = 0.5 * lineWidth;
            for (const m of lineMeshes) {
              const meta = this.meta.get(m);
              if (!meta) continue;
              m.position.x -= half;
              meta.defaultPosition.x -= half;
              meta.initialPosition.copy(m.position);
            }
          }
          synced += 1;
          if (synced === totalWords) {
            this.totalHeight = Math.max(this.totalHeight, blockHeight);
            this.totalWidth = Math.max(this.totalWidth, lineWidth);
            this.onReady?.();
          }
        });
      }
    }
  }

  private patch(material: Material) {
    material.onBeforeCompile = (shader: ShaderLike) => {
      for (const [k, v] of Object.entries(this.uniforms))
        shader.uniforms[k] = v;
      shader.vertexShader = [HEADER, shader.vertexShader].join("\n");
      // troika wraps the original main() as troikaOrigMain<N>(); append after the call
      shader.vertexShader = shader.vertexShader.replace(
        /troikaOrigMain\d+\(\);/,
        (call) => `${call}\n${BODY}`,
      );
    };
  }

  /** Idle wobble drift; frozen for visitors who prefer reduced motion. */
  advance(deltaRatio: number) {
    if (WobbleText.reducedMotion.matches) return;
    this.uniforms.uNoiseOffset.value.x += 5e-4 * deltaRatio;
  }

  dispose() {
    for (const m of this.meshes) m.dispose();
  }
}
