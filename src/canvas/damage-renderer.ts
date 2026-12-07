import type { FaceRegion } from "../face/face-regions";
import type { FaceDamage, Bruise } from "../types";

interface Point {
  x: number;
  y: number;
}

type CoordinateMapper = (
  x: number,
  y: number
) => Point;

// ============================================================
// CONFIGURAÇÃO VISUAL DOS HEMATOMAS
// ============================================================

const BRUISE_STYLES = [
  {
    center: "rgba(130, 45, 95, 0.25)",
    middle: "rgba(140, 65, 100, 0.15)",
  },
  {
    center: "rgba(105, 30, 90, 0.45)",
    middle: "rgba(120, 45, 100, 0.25)",
  },
  {
    center: "rgba(65, 15, 75, 0.65)",
    middle: "rgba(95, 25, 85, 0.40)",
  },
  {
    center: "rgba(45, 10, 55, 0.80)",
    middle: "rgba(75, 15, 65, 0.50)",
  },
];

// ============================================================
// DAMAGE RENDERER
// ============================================================

export class DamageRenderer {
  private readonly context: CanvasRenderingContext2D;

  constructor(context: CanvasRenderingContext2D) {
    this.context = context;
  }

  // ==========================================================
  // DESENHA OS DANOS FACIAIS
  // ==========================================================

  draw(
    regions: FaceRegion[],
    damage: FaceDamage,
    mapCoordinates: CoordinateMapper
  ): void {
    for (const region of regions) {
      const regionDamage =
        damage[region.name];

      for (const bruise of regionDamage.bruises) {
        this.drawBruise(
          bruise,
          mapCoordinates
        );
      }
    }
  }

  // ==========================================================
  // DESENHA UM HEMATOMA LOCALIZADO
  // ==========================================================

  private drawBruise(
    bruise: Bruise,
    mapCoordinates: CoordinateMapper
  ): void {
    const center = mapCoordinates(
      bruise.x,
      bruise.y
    );

    const edge = mapCoordinates(
      bruise.x + bruise.radius,
      bruise.y
    );

    const baseRadius = Math.hypot(
      edge.x - center.x,
      edge.y - center.y
    );

    const growth =
      1 + (bruise.stage - 1) * 0.15;

    const radiusX = Math.max(
      baseRadius * growth,
      1
    );

    const radiusY =
      radiusX * 0.85;

    const style =
      BRUISE_STYLES[
        Math.min(
          bruise.stage - 1,
          BRUISE_STYLES.length - 1
        )
      ];

    // --------------------------------------------------------
    // RENDERIZAÇÃO
    // --------------------------------------------------------

    this.context.save();

    this.context.translate(
      center.x,
      center.y
    );

    this.context.scale(
      radiusX,
      radiusY
    );

    const gradient =
      this.context.createRadialGradient(
        0, 0, 0,
        0, 0, 1
      );

    gradient.addColorStop(
      0,
      style.center
    );

    gradient.addColorStop(
      0.5,
      style.middle
    );

    gradient.addColorStop(
      1,
      "rgba(100, 30, 80, 0)"
    );

    this.context.globalCompositeOperation =
      "multiply";

    this.context.fillStyle = gradient;

    this.context.beginPath();

    this.context.arc(
      0,
      0,
      1,
      0,
      Math.PI * 2
    );

    this.context.fill();

    this.context.restore();
  }
}