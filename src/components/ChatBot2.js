import React, { useState } from "react";
import "./Chatbot.css"; // same styling reused

function MaintenanceChatbot() {
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi! Need help with maintenance planning? 🔧" }
  ]);

  const [input, setInput] = useState("");

  // 🔥 Your NGROK Backend URL
  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  // -------------------------------
  // Call Maintenance API
  // -------------------------------
  async function sendToMaintenanceModel(userText) {
  try {
    const response = await fetch(`${NGROK_URL}/maintenance`, {
      method: "POST",
      body: userText,
    });

    const data = await response.json();
    console.log("Maintenance Response:", data);

    // CORRECT DATA PATH
    return (
      data?.maintenance_prediction?.description ||
      "⚠️ I couldn't process the maintenance request."
    );

  } catch (err) {
    console.error("Maintenance Chatbot Error:", err);
    return "⚠️ Error connecting to maintenance system.";
  }
}


  // -------------------------------
  // Handle Send Message
  // -------------------------------
  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = input.trim();

    // User message
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");

    // API call
    const botReply = await sendToMaintenanceModel(userMsg);

    // Add bot reply
    setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);
  }

  return (
    <div className={`chatbot-container ${expanded ? "expanded" : "collapsed"}`}>
      
      {/* Header */}
      <div className="chatbot-header" onClick={() => setExpanded(!expanded)}>
        <span>Maintenance Bot 🔧🤖</span>
        <button className="toggle-btn">{expanded ? "⤢" : "⤡"}</button>
      </div>

      {/* Chat Section */}
      {expanded && (
        <>
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div className="chat-input-area">
            <input
              className="chat-input"
              placeholder="Describe fault or ask maintenance..."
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

export default MaintenanceChatbot;
