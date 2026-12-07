import type { FaceDamage } from "../types";

import type {
  FaceRegionName,
} from "../face/face-regions";

// ==========================================================
// ESTÁGIO MÁXIMO DE DANO POR REGIÃO
// ==========================================================

const MAX_DAMAGE_STAGE: Record<
  FaceRegionName,
  number
> = {
  forehead: 4,
  leftEye: 4,
  rightEye: 4,
  leftEyebrow: 4,
  rightEyebrow: 4,
  leftCheek: 4,
  rightCheek: 4,
  nose: 4,
  mouth: 3,
  chin: 4,
};

// ==========================================================
// CRIA O ESTADO INICIAL DOS DANOS
// ==========================================================

export function createFaceDamage(): FaceDamage {
  const damage = {} as FaceDamage;

  const regions = Object.keys(
    MAX_DAMAGE_STAGE
  ) as FaceRegionName[];

  for (const region of regions) {
    damage[region] = {
      hits: 0,
      stage: 0,
    };
  }

  return damage;
}

// ==========================================================
// APLICA DANO A UMA REGIÃO
// ==========================================================

export function applyDamage(
  damage: FaceDamage,
  region: FaceRegionName
): void {
  const regionDamage = damage[region];

  regionDamage.hits++;

  regionDamage.stage = Math.min(
    regionDamage.stage + 1,
    MAX_DAMAGE_STAGE[region]
  );
}