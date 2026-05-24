import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import RULChatbot from "./ChatBot1";

function RULPrediction() {
  const [input, setInput] = useState("");
  const [rulValue, setRulValue] = useState(null);
  const [healthData, setHealthData] = useState([]);
  const [loading, setLoading] = useState(false);

  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  // -------------------------------------------------------------------
  // Smooth exponential health curve (similar to your screenshot)
  // -------------------------------------------------------------------
  const generateHealthCurve = (rul) => {
    const points = 8;
    const data = [];

    for (let i = 0; i < points; i++) {
      const x = i / (points - 1);

      // smooth curve
      const health = Math.round(100 * Math.exp(-2.8 * x));

      data.push({
        hour: Math.round(rul * x),
        health,
      });
    }

    return data;
  };

  // -------------------------------------------------------------------
  // Predict RUL
  // -------------------------------------------------------------------
  async function predictRUL() {
    if (!input.trim()) {
      alert("Please enter motor data!");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${NGROK_URL}/rul`, {
        method: "POST",
        body: input,
      });

      const data = await res.json();
      console.log("RUL RESPONSE:", data);

      const rulHours = data?.rul_prediction?.rul_value || 0;
      setRulValue(rulHours);

      // Create smooth health curve
      const curve = generateHealthCurve(rulHours);
      setHealthData(curve);

    } catch (err) {
      console.error("RUL Prediction Error:", err);
    }

    setLoading(false);
  }

  // -------------------------------------------------------------------
  return (
    <div className="page-container" style={{ padding: "20px", color: "#fff" , background: "#0f1a2b" }}>
      <h2 style={{ fontSize: "28px", fontWeight: "600" }}>
        Remaining Useful Life Prediction
      </h2>
      <p style={{ marginBottom: "20px", opacity: 0.7 }}>
        Equipment health monitoring and remaining life estimation
      </p>

      {/* Input Section */}
      
      <div
        style={{
          display: "flex",
          gap: "20px",
          alignItems: "center",
          background: "#0f1a2b",
          padding: "15px",
          borderRadius: "12px",
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter motor parameters..."
          style={{
            width: "80%",
            height: "25px",
            padding: "10px",
            background: "#0b1422",
            color: "white",
            border: "1px solid #1f2a38",
            borderRadius: "10px",
          }}
        ></textarea>

        <button
          onClick={predictRUL}
          disabled={loading}
          style={{
            background: "#00c9ff",
            color: "#000",
            padding: "12px 22px",
            borderRadius: "12px",
            fontWeight: "600",
            cursor: "pointer",
            border: "none",
          }}
        >
          {loading ? "Predicting..." : "Predict RUL"}
        </button>
      </div>

      {/* Graph Section */}
      <div
        style={{
          background: "rgb(31, 33, 33, 1)",
          padding: "20px",
          borderRadius: "14px",
          marginTop: "25px",
        }}
      >
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={healthData}>
            <CartesianGrid stroke="#2c3e50" />
            <XAxis dataKey="hour" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="health"
              stroke="#1dcaff"
              strokeWidth={3}
              dot={{ r: 5, fill: "#1dcaff" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Cards Section */}
      {rulValue !== null && (
        <div style={{ display: "flex", gap: "20px", marginTop: "25px" }}>
          {/* Start Life */}
          <div
            style={{
              flex: 1,
              background: "#0f1a2b",
              padding: "20px",
              borderRadius: "14px",
              border:"2px solid rgb(31 , 42 ,56)"
            }}
          >
            <h3 style={{ opacity: 0.7 }}>Motor X</h3>
            <h2>0.0 hours</h2>
            <p>Health Score: 100%</p>
          </div>

          {/* Mid Point */}
          <div
            style={{
              flex: 1,
              background: "#0f1a2b",
              padding: "20px",
              borderRadius: "14px",
              border:"2px solid rgb(31 , 42 ,56)"
            }}
          >
            <h3 style={{ opacity: 0.7 }}>Motor X</h3>
            <h2>{(rulValue * 0.5).toFixed(1)} hours</h2>
            <p>Health Score: {healthData[4]?.health}%</p>
          </div>

          {/* Final RUL */}
          <div
            style={{
              flex: 1,
              background: "#0f1a2b",
              padding: "20px",
              borderRadius: "14px",
              border:"2px solid rgb(31 , 42 ,56)"
            }}
          >
            <h3 style={{ opacity: 0.7 }}>Motor X</h3>
            <h2>{rulValue} hours</h2>
            <p>Health Score: {healthData[7]?.health}%</p>
          </div>
        </div>
      )}
      <h3>Want to know more..</h3>
      <RULChatbot/>
    </div>
  );
}

export default RULPrediction;
