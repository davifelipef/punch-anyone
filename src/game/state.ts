import type { GameState } from "../types";

import type {
  FaceRegionName,
} from "../face/face-regions";

export const state: GameState = {
  damage: 0,
  punches: [],
};

// ==========================================================
// ADICIONA UM SOCO
// ==========================================================

export function addPunch(
  x: number,
  y: number,
  power: number,
  region: FaceRegionName | null
) {
  state.punches.push({
    x,
    y,
    power,
    createdAt: Date.now(),
    impactCreated: false,
    hit: region !== null,
    region,
  });
}