import { pilatesLevel, useInitialMovementIndex } from "../../../legacy/movements";
import { drawPilatesOverlay, usePilatesCamera } from "../../../legacy/pilatesCamera";
import React, { useRef } from "react";
import Webcam from "react-webcam";
import useState from "react-usestateref";
import RotateDevice from "../../../components/RotateDevice/RotateDevice";
import { MinimalFooter } from "../../../containers";
import Confetti from "react-confetti";
import { PilatesImages } from "../../../pilatesposedata/PilatesImages";
import { PilatesInstructions } from "../../../pilatesposedata/PilatesInstructions";
import "./Pilates-Learn-Intermediate.css";
const radians_to_degrees = (rad) => (rad * 180.0) / Math.PI;
function find_angle(p1, p2, p3) {
  //angle between 3 points
  let angle_radians =
    Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle_degrees = radians_to_degrees(angle_radians);
  if (angle_degrees > 180.0) {
    angle_degrees = 360 - angle_degrees;
  }
  return angle_degrees;
}

const exercise_pack = pilatesLevel("Intermediate");

function Pilates() {
  const initialIndex = useInitialMovementIndex(exercise_pack);
  var current_exercise_index = initialIndex;
  var current_exercise = exercise_pack[current_exercise_index];
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  var poseResults;

  var stage;
  var angle_deg;

  stage = null;
  const [counter, setCounter, counterRef] = useState(0);

  const [sparkles, setSparkles] = useState(false);

  const [toggleImage, setToggleImage] = useState(true);

  function incrementCounter() {
    setCounter((prevCounter) => prevCounter + 1);
  }
  function resetCounter() {
    setCounter(0);
  }
  const [exercise_name_for_display, setexercise_name_for_display] =
    useState(current_exercise.name);
  function changeDisplay() {
    setexercise_name_for_display(current_exercise.name);
  }

  function onResults(results) {
    // const video = webcamRef.current.video;
    const videoWidth = webcamRef.current.video.videoWidth;
    const videoHeight = webcamRef.current.video.videoHeight;

    // Set canvas width
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;

    const canvasElement = canvasRef.current;
    const canvasCtx = canvasElement.getContext("2d");
    try {
      canvasCtx.save();

      canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

      canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height
      );

      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
      // canvasCtx.drawImage(results.segmentationMask, 0, 0,
      //                     canvasElement.width, canvasElement.height);

      // Only overwrite existing pixels.
      canvasCtx.globalCompositeOperation = "source-in";
      canvasCtx.fillStyle = "#ff5500";
      canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);

      // Only overwrite missing pixels.
      canvasCtx.globalCompositeOperation = "destination-atop";
      canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height
      );

      canvasCtx.globalCompositeOperation = "source-over";
      drawPilatesOverlay(canvasCtx, results);
      canvasCtx.restore();

      if (!current_exercise) return;
      poseResults = results.poseWorldLandmarks;
      const { landmarks, startAbove, targetBelow } = current_exercise.angle;
      const [a, b, c] = landmarks;
      angle_deg = find_angle(poseResults[a], poseResults[b], poseResults[c]);

      if (angle_deg > startAbove) {
        stage = "down";
      }
      if (angle_deg < targetBelow && stage === "down") {
        stage = "up";

        incrementCounter();
      }
      if (counterRef.current === 12) {
        resetCounter();
        current_exercise = exercise_pack[++current_exercise_index];
        if (current_exercise) {
          changeDisplay();
          return;
        }
        setexercise_name_for_display("No Pose");
        setSparkles(true);
        setTimeout(function () {
          setSparkles(false);
        }, 20000);
      }
    } catch (error) {}
  }

  usePilatesCamera(webcamRef, onResults);
  if (window.innerWidth < 640) {
    return <RotateDevice />;
  } else {
    return (
      <div className="Pilates-Learn-Intermediate">
        <h2 className="pilates_learn_heading">Learn Pilates (Intermediate)</h2>
        {sparkles ? (
          <>
            <Confetti
              width={window.innerWidth}
              height={window.innerHeight}
              initialVelocityX={15}
              initialVelocityY={15}
            />
          </>
        ) : null}
        <div className="flexbox_container">
          <div className="pilates_camera_and_canvas">
            <Webcam
              ref={webcamRef}
              width="640px"
              height="480px"
              // style={{ backgroundColor: "black" }}
            />{" "}
            <div className="pilates_canvas_container">
              <canvas
                ref={canvasRef}
                width="640px"
                height="480px"
                // style={{ backgroundColor: "black" }}
              ></canvas>
            </div>
          </div>
          {toggleImage ? (
            <div className="pilates_pose_image_container">
              <img
                alt=""
                src={PilatesImages[exercise_name_for_display]}
                onClick={() => {
                  setToggleImage(false);
                }}
              />
            </div>
          ) : (
            <div className="pilates_pose_text_container">
              <textarea
                onClick={() => {
                  setToggleImage(true);
                }}
                value={PilatesInstructions[exercise_name_for_display]}
                readOnly={true}
                spellCheck={false}
              ></textarea>
            </div>
          )}
        </div>
        <div className="feedback_container">
          <div className="feedback_style">
            <p>Current Exercise: {exercise_name_for_display}</p>
            <p>Repetitions: {counter}/12</p>
          </div>
        </div>

        <MinimalFooter />
      </div>
    );
  }
}
export default Pilates;
