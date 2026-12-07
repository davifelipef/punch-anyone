import {
  addPunch,
  state,
  resetGameState,
} from "../game/state";

import { impacts } from "../game/effects";
import { getHitRegion } from "../game/hit-detection";
import { Renderer } from "../canvas/renderer";
import type { GameUI } from "./game-ui";
import { FaceController } from "../controllers/face-controller";

interface GameEventsOptions {
  ui: GameUI;
  renderer: Renderer;
  getCurrentImage: () => HTMLImageElement | null;
  setCurrentImage: (
    image: HTMLImageElement | null
  ) => void;
  faceController: FaceController;
}

export function setupGameEvents({
  ui,
  renderer,
  getCurrentImage,
  setCurrentImage,
  faceController,
}: GameEventsOptions) {
  const {
    canvas,
    uploadLabel,
    fileInput,
    clearButton,
  } = ui;

  // ==========================================================
  // UPLOAD DA FOTO
  // ==========================================================

  fileInput.addEventListener(
    "change",
    () => {
      const file =
        fileInput.files?.[0];

      if (!file) {
        return;
      }

      const image = new Image();

      image.onload = () => {
        resetGameState();

        impacts.length = 0;

        setCurrentImage(image);

        // ------------------------------------------------------
        // DETECTA O ROSTO
        // ------------------------------------------------------

        const detectedFace =
          faceController.detect(image);

        if (detectedFace) {
          console.log(
            "Rosto detectado:",
            detectedFace
          );
        } else {
          console.log(
            "Nenhum rosto detectado."
          );
        }

        renderer.drawImage(image);

        uploadLabel.classList.add(
          "hidden"
        );

        clearButton.classList.remove(
          "hidden"
        );
      };

      image.src =
        URL.createObjectURL(file);
    }
  );

  // ==========================================================
  // LIMPAR FOTO
  // ==========================================================

  clearButton.addEventListener(
    "click",
    () => {
      resetGameState();

      impacts.length = 0;

      setCurrentImage(null);

      faceController.clear();

      uploadLabel.classList.remove(
        "hidden"
      );

      clearButton.classList.add(
        "hidden"
      );

      fileInput.value = "";
    }
  );

  // ==========================================================
  // CLIQUE — APLICA UM SOCO
  // ==========================================================

  canvas.addEventListener(
    "click",
    (event) => {
      // Só permite um soco por vez.
      // Enquanto o punho estiver em animação,
      // novos cliques são ignorados.
      if (state.punches.length > 0) {
        return;
      }

      const rect =
        canvas.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

      const y =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

      // ------------------------------------------------------
      // IDENTIFICA A REGIÃO FACIAL ATINGIDA
      // ------------------------------------------------------

      const region = getHitRegion(
        renderer,
        getCurrentImage(),
        faceController.getDetectedFace(),
        x,
        y
      );

      addPunch(
        x,
        y,
        10,
        region
      );

      console.log(
        region !== null
          ? "HIT 👊"
          : "MISS 💨",
        {
          x,
          y,
          region,
        }
      );
    }
  );
}