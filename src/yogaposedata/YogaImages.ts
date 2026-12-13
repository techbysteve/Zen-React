import type { YogaPose } from "../movements/catalog";
import camel from "./camel.png";
import chair from "./chair.png";
import cobra from "./cobra.png";
import triangle from "./triangle.png";
import goddess_pose from "./goddess_pose.png";
import plank from "./plank.png";
import tree from "./tree.png";
import upward_dog from "./upward_dog.png";
import warrior1 from "./warrior1.png";
import warrior2 from "./warrior2.png";
import bound_ankle from "./bound_ankle.png";
import bridge from "./bridge.png";
import down_dog from "./down_dog.png";
import gate from "./gate.png";
import half_moon from "./half_moon.png";

export const YogaImages = {
  camel,
  chair,
  cobra,
  triangle,
  goddess_pose,
  plank,
  tree,
  upward_dog,
  warrior1,
  warrior2,
  bound_ankle,
  bridge,
  down_dog,
  gate,
  half_moon,
} satisfies Record<YogaPose["key"], string>;
