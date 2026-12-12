import { Navigate, useParams } from "react-router-dom";
import { movements } from "../../movements/catalog";
import { learn } from "../../navigation";
import PilatesLesson from "./PilatesLesson";
import YogaLesson from "./YogaLesson";

export default function LessonRoute() {
  const { movementId } = useParams();
  const movement = movements.find(({ id }) => id === movementId);
  if (!movement) return <Navigate to={learn.path} replace />;

  // Changing movements resets progress and aborts the previous camera and detector.
  return movement.discipline === "Yoga"
    ? <YogaLesson key={movement.id} pose={movement} />
    : <PilatesLesson key={movement.id} exercise={movement} />;
}
