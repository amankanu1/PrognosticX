import React, { useState } from "react";
import "./Chatbot.css";

function Chatbot() {
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hey! How can I assist you today? 😊" }
  ]);
  const [input, setInput] = useState("");

  // 🔥 ADD YOUR NGROK URL HERE
  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  async function sendToFaultModel(userText) {
    try {
      const response = await fetch(`${NGROK_URL}/fault`, {
        method: "POST",
        body: userText,
      });

      const data = await response.json();
      console.log("Chatbot Fault API:", data);

      return (
        data?.fault_prediction?.description ||
        "I'm sorry, I could not analyze the data."
      );

    } catch (err) {
      console.error("Chatbot API Error:", err);
      return "⚠️ Error connecting to fault analysis system.";
    }
  }

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = input.trim();

    // Add user message
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInput("");

    // Get model reply
    const botReply = await sendToFaultModel(userMsg);

    // Add bot reply
    setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);
  }

  return (
    <div className={`chatbot-container ${expanded ? "expanded" : "collapsed"}`}>
      
      {/* Header */}
      <div className="chatbot-header" onClick={() => setExpanded(!expanded)}>
        <span>ChatBot 🤖</span>
        <button className="toggle-btn">{expanded ? "⤢" : "⤡"}</button>
      </div>

      {/* Expanded Chat UI */}
      {expanded && (
        <>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.sender}`}>
                {m.text}
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div className="chat-input-area">
            <input
              className="chat-input"
              placeholder="Type motor data or query..."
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

export default Chatbot;
