import React, { useEffect, useState } from "react";
import GeneralChatbot from "./GeneralChatBot.js";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const [activeFaults, setActiveFaults] = useState(0);
  const [severityData, setSeverityData] = useState([]);
  const [faults, setFaults] = useState([]);

  const NGROK_URL = "http://localhost:5000";

  // -------------------------
  // Fetch Fault Stats
  // -------------------------
  const fetchFaultStats = async () => {
    try {
      const res = await fetch(`${NGROK_URL}/fault_stats`);
      const data = await res.json();

      setActiveFaults(data?.total_faults || 0);

      const chartData = Object.entries(data?.severity_breakdown || {}).map(
        ([sev, count]) => ({
          severity: sev,
          count: count,
        })
      );

      setSeverityData(chartData);
    } catch (err) {
      console.error("Error loading fault stats:", err);
    }
  };

  // -------------------------
  // Fetch All Faults
  // -------------------------
  const fetchFaults = async () => {
    try {
      const res = await fetch(`${NGROK_URL}/faults`);
      const data = await res.json();
      setFaults(data);
    } catch (err) {
      console.error("Error loading faults:", err);
    }
  };

  useEffect(() => {
    fetchFaultStats();
    fetchFaults();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard Overview</h2>
        <p className="page-subtitle">System health and key performance indicators</p>
      </div>

      <GeneralChatbot />

      {/* METRICS SECTION */}
      <div className="metrics-grid" style={{ display: "flex", gap: "20px" }}>
        
        {/* Active Faults Card */}
        <div className="metric-card" style={{ flex: 1 , background:"#0f1a2b"}}>
          <div className="metric-header">
            <h3>Active Faults</h3> ⚡
          </div>
          <div className="metric-value">{activeFaults}</div>
        </div>

        {/* Severity Bar Graph */}
        <div
          className="metric-card"
          style={{
            flex: 2,
            padding: "15px",
            background: "#0f1a2b",
            borderRadius: "12px",
          }}
        >
          <h3 style={{ marginBottom: "10px" }}>Faults by Severity</h3>

          {severityData.length === 0 ? (
            <p>No data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#233044" />
                <XAxis dataKey="severity" stroke="#aaa" />
                <YAxis allowDecimals={false} stroke="#aaa" />
                <Tooltip />
                <Bar dataKey="count" fill="#1dcaff" barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* -------------------------- */}
      {/* 🔥 RECENT HIGH-SEVERITY ALERTS */}
      {/* -------------------------- */}
      <div className="dashboard-section" style={{ marginTop: "30px" }}>
        <h3>Recent High Severity Alerts</h3>

        {faults.filter(f => f.severity.toLowerCase() === "high").length === 0 ? (
          <p>No high-severity alerts 🎉</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {faults
              .filter(f => f.severity.toLowerCase() === "high")
              .map(fault => (
                <div
                  key={fault.id}
                  style={{
                    background: "#0f1a2b",
                    borderLeft: "6px solid #ff4b4b",
                    padding: "20px",
                    borderRadius: "10px",
                    color: "white",
                  }}
                >
                  <h3 style={{ marginBottom: "10px", color: "#ff6b6b" }}>
                    🔥 {fault.fault_type} detected
                  </h3>

                  <p><b>Equipment:</b> {fault.equipment_name}</p>
                  <p><b>Description:</b> {fault.description}</p>
                  <p><b>Status:</b> {fault.status}</p>
                  <p><b>Severity:</b> {fault.severity}</p>

                  <small>
                    <b>Detected at:</b> {new Date(fault.detected_at).toLocaleString()}
                  </small>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
