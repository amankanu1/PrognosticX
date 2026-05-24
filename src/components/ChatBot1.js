import React, { useState } from "react";
import "./Chatbot.css";

function RULChatbot() {
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! Send me motor details to estimate the RUL 📘⚙️" }
  ]);
  const [input, setInput] = useState("");

  // 🔥 Your RUL NGROK API endpoint
  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  // -----------------------------
  // Send user text to RUL model
  // -----------------------------
  async function sendToRULModel(userText) {
    try {
      const response = await fetch(`${NGROK_URL}/rul`, {
        method: "POST",
        body: userText,
      });

      const data = await response.json();
      console.log("Chatbot RUL API:", data);

      const rul = data?.rul_prediction?.rul_value;
      const raw = data?.rul_prediction?.raw_text;

      if (!rul) return "⚠️ Unable to calculate RUL. Please check the input format.";

      return (
        `⏳ **Estimated RUL:** ${rul} hours\n\n` +
        `📘 Model Interpretation:\n${raw}`
      );

    } catch (err) {
      console.error("Chatbot RUL API Error:", err);
      return "⚠️ Error connecting to RUL estimation system.";
    }
  }

  // -----------------------------
  // Handle user message
  // -----------------------------
  async function sendMessage() {
    if (!input.trim()) return;

    const userText = input.trim();

    // Add user message
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInput("");

    // Get model reply
    const botReply = await sendToRULModel(userText);

    // Add bot reply
    setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);
  }

  // -----------------------------
  // UI Rendering
  // -----------------------------
  return (
    <div className={`chatbot-container ${expanded ? "expanded" : "collapsed"}`}>
      
      {/* Header Toggle */}
      <div className="chatbot-header" onClick={() => setExpanded(!expanded)}>
        <span>RUL Assistant ⏳🤖</span>
        <button className="toggle-btn">{expanded ? "⤢" : "⤡"}</button>
      </div>

      {/* Full Chatbox */}
      {expanded && (
        <>
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-msg ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input field */}
          <div className="chat-input-area">
            <input
              className="chat-input"
              placeholder="Enter motor data for RUL..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <button className="chat-send-btn" onClick={sendMessage}>
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default RULChatbot;
