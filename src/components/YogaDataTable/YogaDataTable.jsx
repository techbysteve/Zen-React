import React from "react";
import Table from "react-bootstrap/Table";
import "./YogaDataTable.css";
export default function YogaDataTable({ totals }) {
  return (
    <>
      <Table>
        <thead>
          <tr>
            <th className="bg-warning yoga_table_body" colSpan="3">
              Yoga Overview
            </th>
          </tr>
          <tr className="table-dark">
            <th className="yoga_table_header">Pose</th>
            <th className="yoga_table_header">Difficulty</th>
            <th className="yoga_table_header">Rounds</th>
          </tr>
        </thead>
        <tbody className="yoga_table_body">
          <tr>
            <td>Chair</td>
            <td>Beginner</td>
            <td>{totals["chair"]}</td>
          </tr>
          <tr>
            <td>Cobra</td>
            <td>Beginner</td>
            <td>{totals["cobra"]}</td>
          </tr>
          <tr>
            <td>Goddess</td>
            <td>Beginner</td>
            <td>{totals["goddess_pose"]}</td>
          </tr>
          <tr>
            <td>Triangle</td>
            <td>Beginner</td>
            <td>{totals["triangle"]}</td>
          </tr>
          <tr>
            <td>Tree</td>
            <td>Beginner</td>
            <td>{totals["tree"]}</td>
          </tr>
          <tr>
            <td>Camel</td>
            <td>Intermediate</td>
            <td>{totals["camel"]}</td>
          </tr>
          <tr>
            <td>Plank</td>
            <td>Intermediate</td>
            <td>{totals["plank"]}</td>
          </tr>
          <tr>
            <td>Upward Dog</td>
            <td>Intermediate</td>
            <td>{totals["upward_dog"]}</td>
          </tr>
          <tr>
            <td>Warrior 1</td>
            <td>Intermediate</td>
            <td>{totals["warrior1"]}</td>
          </tr>
          <tr>
            <td>Warrior 2</td>
            <td>Intermediate</td>
            <td>{totals["warrior2"]}</td>
          </tr>
          <tr>
            <td>Bound Ankle</td>
            <td>Advanced</td>
            <td>{totals["bound_ankle"]}</td>
          </tr><tr>
            <td>Bridge</td>
            <td>Advanced</td>
            <td>{totals["bridge"]}</td>
          </tr><tr>
            <td>Down Dog</td>
            <td>Advanced</td>
            <td>{totals["down_dog"]}</td>
          </tr><tr>
            <td>Gate</td>
            <td>Advanced</td>
            <td>{totals["gate"]}</td>
          </tr><tr>
            <td>Half Moon</td>
            <td>Advanced</td>
            <td>{totals["half_moon"]}</td>
          </tr>
        </tbody>
      </Table>
    </>
  );
}
