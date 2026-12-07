import type { FaceRegionName } from "./face/face-regions";

export interface Punch {
  x: number;
  y: number;
  power: number;
  createdAt: number;
  impactCreated: boolean;
  hit: boolean;
  region: FaceRegionName | null;
}

export interface Bruise {
  x: number;
  y: number;
  radius: number;
  hits: number;
  stage: number;
}

export interface RegionDamage {
  hits: number;
  stage: number;
  bruises: Bruise[];
}

export type FaceDamage = Record<
  FaceRegionName,
  RegionDamage
>;

export interface GameState {
  damage: FaceDamage;
  punches: Punch[];
}