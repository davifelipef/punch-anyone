import type { FaceDamage } from "../types";

import type {
  FaceRegionName,
} from "../face/face-regions";

// ============================================================
// CONFIGURAÇÃO DOS DANOS
// ============================================================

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

const MAX_BRUISE_STAGE = 4;

const BRUISE_MERGE_DISTANCE = 0.65;

// ============================================================
// CRIA O ESTADO INICIAL DOS DANOS
// ============================================================

export function createFaceDamage(): FaceDamage {
  const damage = {} as FaceDamage;

  const regions = Object.keys(
    MAX_DAMAGE_STAGE
  ) as FaceRegionName[];

  for (const region of regions) {
    damage[region] = {
      hits: 0,
      stage: 0,
      bruises: [],
    };
  }

  return damage;
}

// ============================================================
// APLICA DANO A UMA REGIÃO
// ============================================================

export function applyDamage(
  damage: FaceDamage,
  region: FaceRegionName,
  x: number,
  y: number,
  radius: number
): void {
  const regionDamage = damage[region];

  regionDamage.hits++;

  regionDamage.stage = Math.min(
    regionDamage.stage + 1,
    MAX_DAMAGE_STAGE[region]
  );

  // A boca terá um efeito visual próprio.
  if (region === "mouth") {
    return;
  }

  // ----------------------------------------------------------
  // PROCURA UM HEMATOMA PRÓXIMO
  // ----------------------------------------------------------

  const existingBruise =
    regionDamage.bruises.find((bruise) => {
      const distance = Math.hypot(
        bruise.x - x,
        bruise.y - y
      );

      return (
        distance <
        bruise.radius *
          BRUISE_MERGE_DISTANCE
      );
    });

  // ----------------------------------------------------------
  // EVOLUI UM HEMATOMA EXISTENTE
  // ----------------------------------------------------------

  if (existingBruise) {
    existingBruise.hits++;

    existingBruise.stage = Math.min(
      existingBruise.stage + 1,
      MAX_BRUISE_STAGE
    );

    return;
  }

  // ----------------------------------------------------------
  // CRIA UM NOVO HEMATOMA
  // ----------------------------------------------------------

  regionDamage.bruises.push({
    x,
    y,
    radius,
    hits: 1,
    stage: 1,
  });
}