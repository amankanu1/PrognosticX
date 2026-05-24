import React, { useEffect, useState } from "react";
import MaintenanceChatbot from "./ChatBot2";

const BACKEND_URL = "http://localhost:5000";

const priorityColors = {
  high: "#e07b28",     // Orange border
  normal: "#2ecc71",   // Green border
  low: "#3498db"       // Blue border
};

function MaintenancePlanning() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchMaintenance();
  }, []);

  async function fetchMaintenance() {
    try {
      const res = await fetch(`${BACKEND_URL}/maintenance`);
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error("Maintenance error:", err);
    }
  }

  return (
    <div style={{ padding: "20px", color: "#fff" }}>
      <h2 style={{ fontSize: "28px", fontWeight: 600 }}>Maintenance Planning</h2>
      <p style={{ opacity: 0.7 }}>Scheduled maintenance tasks and priorities</p>

      {/* Cards */}
      {tasks.map((task) => (
        <div
          key={task.id}
          style={{
            background: "#3f4547",
            padding: "20px",
            marginTop: "25px",
            borderRadius: "12px",
            borderLeft: `10px solid ${priorityColors[task.priority.toLowerCase()]}`,
          }}
        >
          <h3 style={{ fontSize: "22px", marginBottom: "10px" }}>{task.title}</h3>
          <p style={{ opacity: 0.8, marginBottom: "10px" }}>{task.description}</p>

          <p><strong>Equipment:</strong> {task.equipment}</p>
          <p><strong>Priority:</strong> {task.priority}</p>
          <p><strong>Date:</strong> {task.date}</p>
          <p><strong>Assigned:</strong> {task.assigned_to}</p>

          <MaintenanceChatbot/>
        </div>
      ))}
    </div>
  );
}

export default MaintenancePlanning;
