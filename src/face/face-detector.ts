import {
  FaceLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";

let detector: FaceLandmarker | null = null;

export interface FaceLandmark {
  x: number;
  y: number;
  z: number;
}

export interface DetectedFace {
  x: number;
  y: number;
  width: number;
  height: number;
  landmarks: FaceLandmark[];
}

export async function initializeFaceDetector() {
  const vision =
    await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
    );

  detector =
    await FaceLandmarker.createFromOptions(
      vision,
      {
        baseOptions: {
          modelAssetPath:
            `${import.meta.env.BASE_URL}models/face_landmarker.task`,
        },

        runningMode: "IMAGE",

        numFaces: 1,

        minFaceDetectionConfidence: 0.5,

        minFacePresenceConfidence: 0.5,
      }
    );
}

export function detectFace(
  image: HTMLImageElement
): DetectedFace | null {
  if (!detector) {
    throw new Error(
      "Face detector não foi inicializado"
    );
  }

  const result =
    detector.detect(image);

  const faceLandmarks =
    result.faceLandmarks[0];

  if (!faceLandmarks?.length) {
    return null;
  }

  const imageWidth = image.naturalWidth;
  const imageHeight = image.naturalHeight;

  const landmarks: FaceLandmark[] =
    faceLandmarks.map((landmark) => ({
      x: landmark.x * imageWidth,
      y: landmark.y * imageHeight,
      z: landmark.z * imageWidth,
    }));

  const minX = Math.min(
    ...landmarks.map((landmark) => landmark.x)
  );

  const minY = Math.min(
    ...landmarks.map((landmark) => landmark.y)
  );

  const maxX = Math.max(
    ...landmarks.map((landmark) => landmark.x)
  );

  const maxY = Math.max(
    ...landmarks.map((landmark) => landmark.y)
  );

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    landmarks,
  };
}