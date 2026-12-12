import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { findProgress } from "../../legacy/store";
import PilatesDataTable from "../../components/PilatesDataTable/PilatesDataTable";
import YogaDataTable from "../../components/YogaDataTable/YogaDataTable";
import BarChart from "../../components/BarChart/BarChart";
import RadarChart from "../../components/RadarChart/RadarChart";
import { MinimalFooter } from "../../containers";
import "./Dashboard.css";

export default function Dashboard() {
  const [totals, setTotals] = useState(null);
  const [failed, setFailed] = useState(false);
  const { currentUser } = useAuth();
  useEffect(() => {
    let active = true;
    findProgress(currentUser.uid).then(
      (record) => { if (active) setTotals(record.data()); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [currentUser.uid]);

  if (failed) return <p role="alert">Could not load your Dashboard. Please try again.</p>;
  if (!totals) return <p role="status">Loading Dashboard…</p>;

  const yogaBarData = {
    labels: [
      "Chair",
      "Cobra",
      "Goddess",
      "Triangle",
      "Tree",
      "Camel",
      "Plank",
      "Upward Dog",
      "Warrior 1",
      "Warrior 2",
      "Bound Ankle",
      "Bridge",
      "Down Dog",
      "Gate",
      "Half Moon",
    ],
    datasets: [
      {
        label: "Rounds",
        data: [
          totals["chair"],
          totals["cobra"],
          totals["goddess_pose"],
          totals["triangle"],
          totals["tree"],
          totals["camel"],
          totals["plank"],
          totals["upward_dog"],
          totals["warrior1"],
          totals["warrior2"],
          totals["bound_ankle"],
          totals["bridge"],
          totals["down_dog"],
          totals["gate"],
          totals["half_moon"],
        ],
        backgroundColor: "rgba(153, 102, 255, 0.6)",
      },
    ],
  };
  const pilatesBarData = {
    labels: [
      "Right Curl",
      "Left Curl",
      "Lateral Raise",
      "Lunges",
      "Side Lunge",
      "Squats",
      "Tricep Kickback",
      "Plie Squat",
    ],
    datasets: [
      {
        label: "Repetitions",
        data: [
          totals["Right Curl"],
          totals["Left Curl"],
          totals["Lateral Raise"],
          totals["Lunges"],
          totals["Side Lunge"],
          totals["Squats"],
          totals["Tricep Kickback"],
          totals["Plie Squat"],
        ],
        backgroundColor: "rgba(255, 99, 132, 0.6)",
      },
    ],
  };

  const Chart = window.innerWidth < 480 ? RadarChart : BarChart;
  return (
    <div className="dashboard">
      <div className="dashboard_header">
        <h2>Your Dashboard</h2>
      </div>
      <div className="dashboard_desc">
        <p>&#128200; Visualize your gains here.</p>
      </div>
      <div className="graph_container">
        <div className="yoga_graph">
          <Chart chartData={yogaBarData} chartTitle="Yoga Overview" />
        </div>
        <div className="pilates_graph">
          <Chart chartData={pilatesBarData} chartTitle="Pilates Overview" />
        </div>
      </div>
      <div className="dashboard_desc">
        <p> &#128194; Your data. </p>
      </div>
      <div className="table_container">
        <div className="yoga_table_style">
          <YogaDataTable totals={totals} />
        </div>
        <div className="pilates_table_style">
          <PilatesDataTable totals={totals} />
        </div>
      </div>
      <MinimalFooter />
    </div>
  );
}
