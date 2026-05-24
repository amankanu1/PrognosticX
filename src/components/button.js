import React, { useState } from "react";
import "./FaultInputBox.css";

function FaultInputBox({ onDetectFault }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  async function sendData() {
    if (!input.trim()) return alert("Please enter motor data!");

    setLoading(true);

    try {
      // Call the external model
      const response = await fetch(`${NGROK_URL}/fault`, {
        method: "POST",
        body: input,
      });

      const data = await response.json();
      console.log("MODEL RAW RESPONSE:", data);

      // IMPORTANT: pass only motorData (no second param)
      if (onDetectFault) {
        onDetectFault(input, data); // Pass full raw result also
      }

    } catch (err) {
      console.error("FaultInputBox Error:", err);
    }

    setLoading(false);
  }

  return (
    <div className="fault-box-container">
      <h3 className="fault-box-title">Enter Motor Data</h3>

      <textarea
        className="fault-input"
        placeholder={`Example:\nType: L\nAir Temperature: 300\nProcess Temperature: 380\nVibration: 30\nOperational Hours: 100`}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <br></br>
      <button className="fault-submit-btn" onClick={sendData} disabled={loading}>
        {loading ? "Analyzing..." : "Detect Fault"}
      </button>
    </div>
  );
}

export default FaultInputBox;
