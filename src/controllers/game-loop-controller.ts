import { Renderer } from "../canvas/renderer";
import { startGameLoop } from "../game/game-loop";
import type { DetectedFace } from "../face/face-detector";

export interface GameLoopControllerOptions {
  renderer: Renderer;
  canvas: HTMLCanvasElement;
  getCurrentImage: () => HTMLImageElement | null;
  getDetectedFace: () => DetectedFace | null;
  punchImage: HTMLImageElement;
  isPunchImageLoaded: () => boolean;
}

export class GameLoopController {
  private readonly renderer: Renderer;
  private readonly canvas: HTMLCanvasElement;
  private readonly getCurrentImage: () => HTMLImageElement | null;
  private readonly getDetectedFace: () => DetectedFace | null;
  private readonly punchImage: HTMLImageElement;
  private readonly isPunchImageLoaded: () => boolean;

  constructor(
    options: GameLoopControllerOptions
  ) {
    this.renderer = options.renderer;
    this.canvas = options.canvas;
    this.getCurrentImage =
      options.getCurrentImage;
    this.getDetectedFace =
      options.getDetectedFace;
    this.punchImage = options.punchImage;
    this.isPunchImageLoaded =
      options.isPunchImageLoaded;
  }

  start(): void {
    startGameLoop({
      renderer: this.renderer,
      canvas: this.canvas,
      getCurrentImage:
        this.getCurrentImage,
      getDetectedFace:
        this.getDetectedFace,
      punchImage: this.punchImage,
      isPunchImageLoaded:
        this.isPunchImageLoaded,
    });
  }
}