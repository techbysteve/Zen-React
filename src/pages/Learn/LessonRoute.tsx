import { Navigate, useParams } from "react-router-dom";
import { hasIndividualLesson, movements } from "../../movements/catalog";
import { learn } from "../../navigation";
import RightCurlLesson from "./RightCurlLesson";
import YogaLesson from "./YogaLesson";

export default function LessonRoute() {
  const { movementId } = useParams();
  const movement = movements.find(({ id }) => id === movementId);
  if (!movement || !hasIndividualLesson(movement)) return <Navigate to={learn.path} replace />;

  // A new pose starts a fresh hold and releases the previous camera and detector.
  return movement.discipline === "Yoga"
    ? <YogaLesson key={movement.id} pose={movement} />
    : <RightCurlLesson />;
}
