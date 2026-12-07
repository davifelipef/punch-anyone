import type { GameState } from "../types";

import type {
  FaceRegionName,
} from "../face/face-regions";

import {
  createFaceDamage,
} from "./damage";

export const state: GameState = {
  damage: createFaceDamage(),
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

// ==========================================================
// REINICIA O ESTADO DO JOGO
// ==========================================================

export function resetGameState(): void {
  state.damage = createFaceDamage();

  state.punches.length = 0;
}