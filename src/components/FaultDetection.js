import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import FaultInputBox from "./button";
import ChatBot from "./ChatBot";


function FaultDetection() {
  const [faults, setFaults] = useState([]);
  const [severity, setSeverity] = useState("all");
  const [status, setStatus] = useState("all");
  const [selectedFault, setSelectedFault] = useState(null);

  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev"; 
  const BACKEND_URL = "http://localhost:5000";

  // -----------------------------------------
  // Load faults from database at startup
  // -----------------------------------------
  useEffect(() => {
    async function loadFaults() {
      try {
        const res = await fetch(`${BACKEND_URL}/faults`);
        const data = await res.json();

        console.log("Loaded from DB:", data);

        setFaults(
          data.map(f => ({
            id: f.id,
            equipment_name: f.equipment_name,   // 🔥 FIXED
            type: f.type,                       // 🔥 FIXED
            severity: f.severity.toLowerCase(),
            status: f.status.toLowerCase(),
            description: f.description,
            detected_at: f.detected_at,
            agent: "Fault Specialist",
          }))
        );

      } catch (err) {
        console.error("Error loading faults:", err);
      }
    }

    loadFaults();
  }, []);
  async function deleteFault(id) {
  if (!window.confirm("Are you sure you want to delete this fault?")) return;

  try {
    await fetch(`${BACKEND_URL}/delete-fault/${id}`, {
      method: "DELETE",
    });

    // Remove from UI
    setFaults(prev => prev.filter(f => f.id !== id));

    // Close modal
    setSelectedFault(null);

  } catch (err) {
    console.error("Failed to delete:", err);
  }
}


  // -----------------------------------------
  // Helper to normalize statuses
  // -----------------------------------------
  function mapStatus(rawStatus) {
    if (!rawStatus) return "active";
    const s = rawStatus.toLowerCase();
    if (s === "normal" || s === "ok") return "active";
    if (s === "healthy") return "resolved";
    return s;
  }
  // delete record
  
  // -----------------------------------------
  // MAIN: Detect fault via Ngrok
  // -----------------------------------------
  async function detectFaultFromInput(motorData) {
    try {
      const res = await fetch(`${NGROK_URL}/fault`, {
        method: "POST",
        body: motorData,
      });

      const data = await res.json();
      console.log("MODEL RESPONSE:", data);

      if (!data.fault_prediction) return;
      const fp = data.fault_prediction;

      const faultRecord = {
        equipment: fp.equipment || "Motor",
        fault_type: fp.fault_type || "Unknown",
        severity: fp.severity || "Medium",
        status: mapStatus(fp.status || "active"),
        description: fp.description || "No description provided",
        detected_at: fp.detected_at || new Date().toISOString(),
      };

      // Save to SQLite backend
      await fetch(`${BACKEND_URL}/save-fault`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(faultRecord),
      });

      // Update UI instantly
      setFaults(prev => [
        {
          id: Date.now(),
          equipment_name: faultRecord.equipment,
          type: faultRecord.fault_type,
          severity: faultRecord.severity.toLowerCase(),
          status: faultRecord.status.toLowerCase(),
          description: faultRecord.description,
          detected_at: faultRecord.detected_at,
          agent: "Fault Specialist",
        },
        ...prev,
      ]);

    } catch (error) {
      console.error("Fault Detection Error:", error);
    }
  }

  // -----------------------------------------
  // Filter table results
  // -----------------------------------------
  const filteredFaults = faults.filter(f =>
    (severity === "all" || f.severity === severity) &&
    (status === "all" || f.status === status)
  );

  return (
    <div>
      <div className="page-header">
        <h2>Fault Detection</h2>
        <p className="page-subtitle">Real-time fault monitoring and alerts</p>
      </div>

      {/* Input Box */}
      <FaultInputBox onDetectFault={detectFaultFromInput} />

      {/* Filters */}
      <div className="filter-bar">
        <select value={severity} onChange={e => setSeverity(e.target.value)}>
          <option value="all">All Severities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Table */}
      <table className="data-table">
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Fault Type</th>
            <th>Severity</th>
            <th>Detected</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredFaults.map(fault => (
            <tr key={fault.id}>
              <td>{fault.equipment_name}</td>   {/* 🔥 FIXED */}
              <td>{fault.type}</td>             {/* 🔥 FIXED */}

              <td>
                <span className={`badge severity-${fault.severity}`}>
                  {fault.severity}
                </span>
              </td>

              <td>{new Date(fault.detected_at).toLocaleString()}</td>

              <td>
                <span className={`badge status-${fault.status}`}>
                  {fault.status}
                </span>
              </td>

              <td>
                <button
                  className="btn btn--sm btn--outline"
                  onClick={() => setSelectedFault(fault)}
                >
                  Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Want To Know More?</h3>
      <ChatBot />

      {/* Modal */}
      {selectedFault && (
  <Modal title="Fault Details" onClose={() => setSelectedFault(null)}>

    <h4>{selectedFault.equipment_name}</h4>
    <p><strong>Type:</strong> {selectedFault.type}</p>
    <p><strong>Severity:</strong> {selectedFault.severity}</p>
    <p><strong>Status:</strong> {selectedFault.status}</p>
    <p><strong>Description:</strong> {selectedFault.description}</p>
    <p><strong>Detected at:</strong> {new Date(selectedFault.detected_at).toLocaleString()}</p>
    <p><strong>Agent:</strong> {selectedFault.agent}</p>

    {/* DELETE BUTTON */}
    <button
      className="btn btn--danger"
      style={{
        backgroundColor: "#d9534f",
        color: "white",
        borderRadius: "6px",
        padding: "8px 14px",
        marginTop: "20px"
      }}
      onClick={() => deleteFault(selectedFault.id)}
    >
      🗑 Delete Fault
    </button>

  </Modal>
)}

    </div>
  );
}

export default FaultDetection;
