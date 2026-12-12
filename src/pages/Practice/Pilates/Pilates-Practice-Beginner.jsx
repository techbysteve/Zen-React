import { drawPilatesOverlay, usePilatesCamera } from "../../../legacy/pilatesCamera";
import React, { useRef, useEffect } from "react";
import Webcam from "react-webcam";
import { MinimalFooter } from "../../../containers";
import { PilatesImages } from "../../../pilatesposedata/PilatesImages";
import { PilatesInstructions } from "../../../pilatesposedata/PilatesInstructions";
import useState from "react-usestateref";
import DropDown from "../../../components/DropDown/DropDown";
import { usePracticeCounter } from "../../../legacy/usePracticeCounter";
import RotateDevice from "../../../components/RotateDevice/RotateDevice";
import "./Pilates-Practice-Beginner.css";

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

function Pilates_Practice() {
  var exercise_pack = [
    {
      name: "Right Curl",
      pose_landmark_1: 12,
      pose_landmark_2: 14,
      pose_landmark_3: 16,
      max_angle: 160,
      min_angle: 30,
    },
    {
      name: "Left Curl",
      pose_landmark_1: 11,
      pose_landmark_2: 13,
      pose_landmark_3: 15,
      max_angle: 160,
      min_angle: 30,
    },
    {
      name: "Lateral Raise",
      pose_landmark_1: 13,
      pose_landmark_2: 11,
      pose_landmark_3: 23,
      max_angle: 77,
      min_angle: 10,
    },
  ]; //pose array
  // var current_exercise_index = 0;

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  var poseResults;
  var current_exercise;
  var stage;
  var angle_deg;

  stage = null;
  const [counter, setCounter] = useState(0); //hook to deal with counter
  const [currentPose, setCurrentPose, currentPoseRef] = useState("Right Curl");
  const [toggleImage, setToggleImage] = useState(true);

  const updateCounter = usePracticeCounter();
  function incrementCounter() {
    setCounter((prevCounter) => prevCounter + 1);
    updateCounter(currentPoseRef.current);
  }
  function resetCounter() {
    setCounter(0);
  }
  // const [exercise_name_for_display, setexercise_name_for_display] = useState("Left Curl") //hook to deal with current exercise to display
  // function changeDisplay(){
  //   setexercise_name_for_display(current_exercise.name);
  // }
  useEffect(() => {
    resetCounter();
  }, [currentPose]);

  function onResults(results) {
    // const video = webcamRef.current.video;
    // const videoWidth = webcamRef.current.video.clientWidth;
    // const videoHeight = webcamRef.current.video.clientHeight;

    // Set canvas width
    // canvasRef.current.width = videoWidth;
    // canvasRef.current.height = videoHeight;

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

      poseResults = results.poseWorldLandmarks;
      current_exercise = exercise_pack.find(
        (current_exercise) => current_exercise.name === currentPoseRef.current
      );

      angle_deg = find_angle(
        poseResults[current_exercise.pose_landmark_1],
        poseResults[current_exercise.pose_landmark_2],
        poseResults[current_exercise.pose_landmark_3]
      );

      if (angle_deg > current_exercise.max_angle) {
        stage = "down";
      }
      if (angle_deg < current_exercise.min_angle && stage === "down") {
        stage = "up";

        incrementCounter();
        console.log(current_exercise.name);
      }
      // if (counterRef.current === 20 && current_exercise_index < 2) {
      //   resetCounter();

      //   current_exercise_index += 1;
      //   console.log("Updated current exercise index");
      //   current_exercise = exercise_pack[current_exercise_index];
      //   console.log(current_exercise.name);
      //   changeDisplay();
      // }
      // if (counterRef.current === 20 && current_exercise_index === 2) {
      //   resetCounter();

      //   current_exercise=exercise_pack[exercise_pack.length-1]
      //   console.log(current_exercise.name);
      //   console.log("Finished");
      //   changeDisplay();
      // }
    } catch (error) {}
  }

  usePilatesCamera(webcamRef, onResults);
  if (window.innerWidth < 640) {
    return <RotateDevice />;
  } else {
    return (
      <div className="Pilates-Practice-Beginner">
        <h2 className="pilates_practice_heading">
          Practice Pilates (Beginner)
        </h2>
        <div className="dropdown_container">
          <div className="dropdown_style">
            <DropDown
              exercise_pack={exercise_pack}
              currentPose={currentPose}
              setCurrentPose={setCurrentPose}
            />
          </div>
        </div>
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
                src={PilatesImages[currentPose]}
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
                value={PilatesInstructions[currentPose]}
                readOnly={true}
                spellCheck={false}
              ></textarea>
            </div>
          )}
        </div>

        <div className="feedback_container">
          <div className="feedback_style">
            <p>Current Exercise: {currentPose}</p>
            <p>Repetitions: {counter}</p>
          </div>
        </div>

        <MinimalFooter />
      </div>
    );
  }
}
export default Pilates_Practice;
