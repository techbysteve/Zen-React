import type { Keypoint } from "@tensorflow-models/pose-detection";
import {
  add,
  div,
  gather,
  max,
  maximum,
  mul,
  norm,
  reshape,
  sub,
  tensor2d,
  tidy,
  type Tensor2D,
} from "@tensorflow/tfjs";

// MoveNet lists each left landmark immediately before its right counterpart.
const leftShoulder = 5;
const leftHip = 11;

function midpoint(points: Tensor2D, left: number) {
  return mul(add(gather(points, left), gather(points, left + 1)), 0.5);
}

export function yogaEmbedding(points: Keypoint[]) {
  return tidy(() => {
    const landmarks = tensor2d(
      points.map(({ x, y }) => [x, y]),
      [17, 2],
    );
    const centered = sub<Tensor2D>(landmarks, midpoint(landmarks, leftHip));
    const hips = midpoint(centered, leftHip);
    const torso = norm(sub(midpoint(centered, leftShoulder), hips));
    // The trained classifiers use the larger of the x and y column norms.
    const extent = max(norm(sub(centered, hips), "euclidean", 0));
    const scale = maximum(mul(torso, 2.5), extent);
    return reshape(div(centered, scale), [1, 34]);
  });
}
