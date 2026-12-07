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

export interface GameState {
  damage: number;
  punches: Punch[];
}