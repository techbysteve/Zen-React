# Keep MoveNet for Yoga and use MediaPipe Pose Landmarker for Pilates

Upgrade MoveNet and TensorFlow.js while retaining the three existing Yoga classifiers, and migrate Pilates to MediaPipe Pose Landmarker. Each Yoga classifier expects 34 values derived from MoveNet's 17 two-dimensional landmarks. Keeping two detection engines lets us reuse those classifiers without adapting and revalidating their inputs against a different landmark model.
