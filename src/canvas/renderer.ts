import type { FaceRegion } from "../face/face-regions";
import { DamageRenderer } from "./damage-renderer";
import type { FaceDamage } from "../types";

export class Renderer {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private readonly damageRenderer: DamageRenderer;

  // ==========================================================
  // SCREEN SHAKE
  // ==========================================================

  private shakeAmount = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Não foi possível criar o contexto do Canvas");
    }

    this.context = context;

    this.context = context;

    this.damageRenderer =
      new DamageRenderer(context);
  }

  // ==========================================================
  // LIMPA O CANVAS
  // ==========================================================

  clear() {
    this.context.setTransform(1, 0, 0, 1, 0, 0);

    this.context.clearRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    // Aplica um novo deslocamento aleatório
    // para o próximo frame.
    if (this.shakeAmount > 0) {
      const offsetX =
        (Math.random() - 0.5) *
        this.shakeAmount;

      const offsetY =
        (Math.random() - 0.5) *
        this.shakeAmount;

      this.context.translate(
        offsetX,
        offsetY
      );

      // Reduz o shake progressivamente.
      this.shakeAmount *= 0.75;

      if (this.shakeAmount < 0.1) {
        this.shakeAmount = 0;
      }
    }
  }

  // ==========================================================
  // ATIVA O SCREEN SHAKE
  // ==========================================================

  shake(amount: number) {
    this.shakeAmount = Math.max(
      this.shakeAmount,
      amount
    );
  }

  // ==========================================================
  // DESENHA A FOTO
  // ==========================================================

  drawImage(image: HTMLImageElement) {
    const canvasRatio =
      this.canvas.width /
      this.canvas.height;

    const imageRatio =
      image.naturalWidth /
      image.naturalHeight;

    let width = this.canvas.width;
    let height = this.canvas.height;

    let x = 0;
    let y = 0;

    if (imageRatio > canvasRatio) {
      // Imagem mais larga que o canvas:
      // mantém altura e corta as laterais
      height = this.canvas.height;
      width = height * imageRatio;

      x =
        (this.canvas.width - width) /
        2;
    } else {
      // Imagem mais alta que o canvas:
      // mantém largura e corta topo/base
      width = this.canvas.width;
      height = width / imageRatio;

      y =
        (this.canvas.height - height) /
        2;
    }

    this.context.drawImage(
      image,
      x,
      y,
      width,
      height
    );
  }

  // ==========================================================
  // OBTÉM AS COORDENADAS DA IMAGEM
  // ==========================================================

  getImageCoordinates(
    image: HTMLImageElement,
    imageX: number,
    imageY: number
  ) {
    const canvasRatio =
      this.canvas.width /
      this.canvas.height;

    const imageRatio =
      image.naturalWidth /
      image.naturalHeight;

    let scale: number;
    let offsetX = 0;
    let offsetY = 0;

    if (imageRatio > canvasRatio) {
      // Imagem mais larga que o canvas.
      // A altura ocupa todo o canvas e as laterais são cortadas.

      scale =
        this.canvas.height /
        image.naturalHeight;

      const width =
        image.naturalWidth * scale;

      offsetX =
        (this.canvas.width - width) / 2;
    } else {
      // Imagem mais alta que o canvas.
      // A largura ocupa todo o canvas e topo/base são cortados.

      scale =
        this.canvas.width /
        image.naturalWidth;

      const height =
        image.naturalHeight * scale;

      offsetY =
        (this.canvas.height - height) / 2;
    }

    return {
      x: imageX * scale + offsetX,
      y: imageY * scale + offsetY,
    };
  }

  // ==========================================================
  // CONVERTE COORDENADAS DO CANVAS PARA A IMAGEM
  // ==========================================================

  getOriginalImageCoordinates(
    image: HTMLImageElement,
    canvasX: number,
    canvasY: number
  ) {
    const scale = Math.max(
      this.canvas.width /
        image.naturalWidth,
      this.canvas.height /
        image.naturalHeight
    );

    const offsetX =
      (this.canvas.width -
        image.naturalWidth * scale) / 2;

    const offsetY =
      (this.canvas.height -
        image.naturalHeight * scale) / 2;

    return {
      x: (canvasX - offsetX) / scale,
      y: (canvasY - offsetY) / scale,
    };
  }

  // ==========================================================
  // DESENHA O PONTO DO SOCO
  // ==========================================================

  drawPunch(x: number, y: number) {
    this.context.beginPath();

    this.context.arc(
      x,
      y,
      30,
      0,
      Math.PI * 2
    );

    this.context.fillStyle =
      "rgba(255, 0, 0, 0.5)";

    this.context.fill();

    this.context.closePath();
  }

  // ==========================================================
  // DESENHA O PUNHO
  // ==========================================================

  drawPunchImage(
    image: HTMLImageElement,
    x: number,
    y: number,
    scale: number,
    flipX: boolean
  ) {
    this.context.save();

    const width =
      image.naturalWidth * scale;

    const height =
      image.naturalHeight * scale;

    const anchorX =
      212 * scale;

    const anchorY =
      171 * scale;

    this.context.translate(x, y);

    if (flipX) {
      this.context.scale(-1, 1);
    }

    this.context.drawImage(
      image,
      -anchorX,
      -anchorY,
      width,
      height
    );

    this.context.restore();
  }

  // ==========================================================
  // EFEITO DE IMPACTO
  // ==========================================================

  drawImpact(
    x: number,
    y: number,
    progress: number
  ) {
    this.context.save();

    const radius =
      10 + progress * 50;

    const opacity =
      1 - progress;

    this.context.beginPath();

    this.context.arc(
      x,
      y,
      radius,
      0,
      Math.PI * 2
    );

    this.context.strokeStyle =
      `rgba(255, 255, 0, ${opacity})`;

    this.context.lineWidth = 8;

    this.context.stroke();

    this.context.restore();
  }

  // ==========================================================
  // DESENHA AS REGIÕES FACIAIS (DEBUG)
  // ==========================================================

  drawFaceRegions(
    image: HTMLImageElement,
    regions: FaceRegion[]
  ) {
    this.context.save();

    this.context.lineWidth = 0.5;
    this.context.font = "10px monospace";
    this.context.textAlign = "center";
    this.context.textBaseline = "middle";

    regions.forEach((region, index) => {
      const hue = index * 36;

      this.context.fillStyle =
        `hsla(${hue}, 80%, 50%, 0.35)`;

      this.context.strokeStyle =
        `hsla(${hue}, 80%, 50%, 0.7)`;

      this.context.beginPath();

      // ------------------------------------------------------
      // DESENHA OS TRIÂNGULOS DA REGIÃO
      // ------------------------------------------------------

      for (const triangle of region.triangles) {
        const points = triangle.map(
          (point) =>
            this.getImageCoordinates(
              image,
              point.x,
              point.y
            )
        );

        this.context.moveTo(
          points[0].x,
          points[0].y
        );

        this.context.lineTo(
          points[1].x,
          points[1].y
        );

        this.context.lineTo(
          points[2].x,
          points[2].y
        );

        this.context.closePath();
      }

      this.context.fill();
      this.context.stroke();
    });

    // ========================================================
    // IDENTIFICA AS REGIÕES
    // ========================================================

    for (const region of regions) {
      if (region.points.length === 0) {
        continue;
      }

      const points = region.points.map(
        (point) =>
          this.getImageCoordinates(
            image,
            point.x,
            point.y
          )
      );

      const centerX =
        points.reduce(
          (sum, point) => sum + point.x,
          0
        ) / points.length;

      const centerY =
        points.reduce(
          (sum, point) => sum + point.y,
          0
        ) / points.length;

      this.context.fillStyle = "#ffffff";
      this.context.strokeStyle = "#000000";
      this.context.lineWidth = 2;

      this.context.strokeText(
        region.name,
        centerX,
        centerY
      );

      this.context.fillText(
        region.name,
        centerX,
        centerY
      );
    }

    this.context.restore();
  }

  // ==========================================================
  // DESENHA OS DANOS FACIAIS
  // ==========================================================

  drawDamage(
    image: HTMLImageElement,
    regions: FaceRegion[],
    damage: FaceDamage
  ): void {
    this.damageRenderer.draw(
      regions,
      damage,
      (x, y) =>
        this.getImageCoordinates(
          image,
          x,
          y
        )
    );
  }

}