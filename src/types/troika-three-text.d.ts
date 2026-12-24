declare module "troika-three-text" {
  import type { Color, Material, Mesh, BufferGeometry } from "three";

  export class Text extends Mesh<BufferGeometry, Material | Material[]> {
    text: string;
    font: string | null;
    fontSize: number;
    color: Color | string | number | null;
    outlineColor: Color | string | number;
    outlineWidth: number | string;
    anchorX: number | "left" | "center" | "right" | string;
    anchorY: number | "top" | "middle" | "bottom" | string;
    glyphGeometryDetail: number;
    sync(callback?: () => void): void;
    dispose(): void;
  }
}
