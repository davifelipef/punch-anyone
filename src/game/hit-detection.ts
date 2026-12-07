import { Renderer } from "../canvas/renderer";

import type {
  DetectedFace,
} from "../face/face-detector";

import {
  getFaceRegions,
  type FaceRegionName,
} from "../face/face-regions";

interface Point {
  x: number;
  y: number;
}

// ==========================================================
// CALCULA A ORIENTAÇÃO ENTRE TRÊS PONTOS
// ==========================================================

function sign(
  p1: Point,
  p2: Point,
  p3: Point
): number {
  return (
    (p1.x - p3.x) *
      (p2.y - p3.y) -
    (p2.x - p3.x) *
      (p1.y - p3.y)
  );
}

// ==========================================================
// VERIFICA SE UM PONTO ESTÁ DENTRO DE UM TRIÂNGULO
// ==========================================================

function isPointInTriangle(
  point: Point,
  a: Point,
  b: Point,
  c: Point
): boolean {
  // Ignora triângulos degenerados.
  if (Math.abs(sign(a, b, c)) < 0.000001) {
    return false;
  }

  const d1 = sign(point, a, b);
  const d2 = sign(point, b, c);
  const d3 = sign(point, c, a);

  const hasNegative =
    d1 < 0 || d2 < 0 || d3 < 0;

  const hasPositive =
    d1 > 0 || d2 > 0 || d3 > 0;

  return !(hasNegative && hasPositive);
}

// ==========================================================
// VERIFICA SE UM PONTO ESTÁ DENTRO DE UM POLÍGONO
// ==========================================================

function isPointInPolygon(
  point: Point,
  polygon: Point[]
): boolean {
  let inside = false;

  for (
    let i = 0, j = polygon.length - 1;
    i < polygon.length;
    j = i++
  ) {
    const a = polygon[i];
    const b = polygon[j];

    const intersects =
      (a.y > point.y) !== (b.y > point.y) &&
      point.x <
        ((b.x - a.x) *
          (point.y - a.y)) /
          (b.y - a.y) +
          a.x;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

// ==========================================================
// IDENTIFICA A REGIÃO FACIAL ATINGIDA
// ==========================================================

// ==========================================================
// IDENTIFICA A REGIÃO FACIAL ATINGIDA
// ==========================================================

export function getHitRegion(
  renderer: Renderer,
  image: HTMLImageElement | null,
  face: DetectedFace | null,
  x: number,
  y: number
): FaceRegionName | null {
  if (!image || !face) {
    return null;
  }

  const point = { x, y };

  const regions =
    getFaceRegions(face);

  // ========================================================
  // VERIFICA OS CONTORNOS DOS OLHOS E DA BOCA
  // ========================================================

  for (const region of regions) {
    if (
      region.name !== "leftEye" &&
      region.name !== "rightEye" &&
      region.name !== "mouth"
    ) {
      continue;
    }

    const polygon = region.points.map(
      (landmark) =>
        renderer.getImageCoordinates(
          image,
          landmark.x,
          landmark.y
        )
    );

    if (isPointInPolygon(point, polygon)) {
      return region.name;
    }
  }

  // ========================================================
  // VERIFICA OS TRIÂNGULOS DA MALHA FACIAL
  // ========================================================

  for (const region of regions) {
    for (const triangle of region.triangles) {
      const [a, b, c] = triangle.map(
        (landmark) =>
          renderer.getImageCoordinates(
            image,
            landmark.x,
            landmark.y
          )
      );

      if (
        isPointInTriangle(
          point,
          a,
          b,
          c
        )
      ) {
        return region.name;
      }
    }
  }

  return null;
}