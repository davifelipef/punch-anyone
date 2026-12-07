import { FaceLandmarker } from "@mediapipe/tasks-vision";

import type {
  DetectedFace,
  FaceLandmark,
} from "./face-detector";

export type FaceRegionName =
  | "forehead"
  | "leftEye"
  | "rightEye"
  | "leftEyebrow"
  | "rightEyebrow"
  | "leftCheek"
  | "rightCheek"
  | "nose"
  | "mouth"
  | "chin";

export type FaceTriangle = [
  FaceLandmark,
  FaceLandmark,
  FaceLandmark,
];

export interface FaceRegion {
  name: FaceRegionName;
  points: FaceLandmark[];
  triangles: FaceTriangle[];
}

// ==========================================================
// ÍNDICES DOS LANDMARKS POR REGIÃO
// ==========================================================

const REGION_LANDMARKS: Record<
  FaceRegionName,
  number[]
> = {
  forehead: [
    103, 67, 109, 10, 338, 297, 332,
    334, 296, 336, 9, 107, 66, 105,
  ],

  leftEye: [
    362, 382, 381, 380, 374, 373,
    390, 249, 263, 466, 388, 387,
    386, 385, 384, 398,
  ],

  rightEye: [
    33, 7, 163, 144, 145, 153,
    154, 155, 133, 173, 157, 158,
    159, 160, 161, 246,
  ],

  leftEyebrow: [
    276, 283, 282, 295, 285,
    336, 296, 334, 293, 300,
  ],

  rightEyebrow: [
    46, 53, 52, 65, 55,
    107, 66, 105, 63, 70,
  ],

  leftCheek: [
    340, 346, 280, 330, 266,
    425, 411, 376, 352, 345,
  ],

  rightCheek: [
    111, 117, 50, 101, 36,
    205, 187, 147, 123, 116,
  ],

  nose: [
    168, 6, 197, 195, 5, 4,
    1, 19, 94, 2, 98, 327,
    48, 278,
  ],

  mouth: [
    61, 185, 40, 39, 37, 0,
    267, 269, 270, 409, 291,
    375, 321, 405, 314, 17,
    84, 181, 91, 146,
  ],

  chin: [
    175, 199, 200, 18,
    152, 148, 176, 377, 400,
  ],
};

// ==========================================================
// CACHE DAS REGIÕES FACIAIS
// ==========================================================

const regionCache = new WeakMap<
  DetectedFace,
  FaceRegion[]
>();

// ==========================================================
// CALCULA O CENTRO DE UM CONJUNTO DE PONTOS
// ==========================================================

function getCenter(
  points: FaceLandmark[]
): FaceLandmark {
  return {
    x:
      points.reduce(
        (sum, point) => sum + point.x,
        0
      ) / points.length,

    y:
      points.reduce(
        (sum, point) => sum + point.y,
        0
      ) / points.length,

    z:
      points.reduce(
        (sum, point) => sum + point.z,
        0
      ) / points.length,
  };
}

// ==========================================================
// CALCULA A DISTÂNCIA ENTRE DOIS PONTOS
// ==========================================================

function getDistanceSquared(
  a: FaceLandmark,
  b: FaceLandmark
): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;

  return dx * dx + dy * dy;
}

// ==========================================================
// RECONSTRÓI OS TRIÂNGULOS DA MALHA FACIAL
// ==========================================================

function getFaceTriangles(
  face: DetectedFace
): FaceTriangle[] {
  const connections =
    FaceLandmarker.FACE_LANDMARKS_TESSELATION;

  const triangles: FaceTriangle[] = [];

  for (
    let i = 0;
    i + 2 < connections.length;
    i += 3
  ) {
    const a =
      face.landmarks[connections[i].start];

    const b =
      face.landmarks[connections[i].end];

    const c =
      face.landmarks[connections[i + 1].end];

    if (!a || !b || !c) {
      continue;
    }

    triangles.push([a, b, c]);
  }

  return triangles;
}

// ==========================================================
// OBTÉM A REGIÃO MAIS PRÓXIMA DE UM PONTO
// ==========================================================

function getClosestRegion(
  point: FaceLandmark,
  regions: FaceRegion[]
): FaceRegion {
  let closestRegion = regions[0];

  let closestDistance = Infinity;

  for (const region of regions) {
    for (const landmark of region.points) {
      const distance =
        getDistanceSquared(
          point,
          landmark
        );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestRegion = region;
      }
    }
  }

  return closestRegion;
}

// ==========================================================
// OBTÉM AS REGIÕES FACIAIS
// ==========================================================

export function getFaceRegions(
  face: DetectedFace
): FaceRegion[] {
  const cached =
    regionCache.get(face);

  if (cached) {
    return cached;
  }

  const regions: FaceRegion[] = (
    Object.keys(
      REGION_LANDMARKS
    ) as FaceRegionName[]
  ).map((name) => ({
    name,

    points: REGION_LANDMARKS[name].map(
      (index) => face.landmarks[index]
    ),

    triangles: [],
  }));

  const triangles =
    getFaceTriangles(face);

  for (const triangle of triangles) {
    const center =
      getCenter(triangle);

    const region =
      getClosestRegion(
        center,
        regions
      );

    region.triangles.push(triangle);
  }

  regionCache.set(face, regions);

  return regions;
}