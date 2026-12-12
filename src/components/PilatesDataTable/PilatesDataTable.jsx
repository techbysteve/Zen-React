import React from "react";
import Table from "react-bootstrap/Table";
import "./PilatesDataTable.css";
export default function PilatesDataTable({ totals }) {
  return (
    <>
      <Table>
        <thead>
          <tr>
            <th className="bg-warning pilates_table_body" colSpan="3">
              Pilates Overview
            </th>
          </tr>
          <tr className="table-dark">
            <th className="pilates_table_header">Exercise</th>
            <th className="pilates_table_header">Difficulty</th>
            <th className="pilates_table_header">Repetitions</th>
          </tr>
        </thead>
        <tbody className="pilates_table_body">
          <tr>
            <td>Right Curl</td>
            <td>Beginner</td>
            <td>{totals["Right Curl"]}</td>
          </tr>
          <tr>
            <td>Left Curl</td>
            <td>Beginner</td>
            <td>{totals["Left Curl"]}</td>
          </tr>
          <tr>
            <td>Lateral Raise</td>
            <td>Beginner</td>
            <td>{totals["Lateral Raise"]}</td>
          </tr>
          <tr>
            <td>Lunges</td>
            <td>Intermediate</td>
            <td>{totals["Lunges"]}</td>
          </tr>
          <tr>
            <td>Side Lunge</td>
            <td>Intermediate</td>
            <td>{totals["Side Lunge"]}</td>
          </tr>
          <tr>
            <td>Squats</td>
            <td>Intermediate</td>
            <td>{totals["Squats"]}</td>
          </tr>
          <tr>
            <td>Tricep Kickback</td>
            <td>Advanced</td>
            <td>{totals["Tricep Kickback"]}</td>
          </tr>
          <tr>
            <td>Plie Squat</td>
            <td>Advanced</td>
            <td>{totals["Plie Squat"]}</td>
          </tr>
        </tbody>
      </Table>
    </>
  );
}
