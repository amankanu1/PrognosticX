import React, { useState } from "react";
import "./Chatbot.css";

function GeneralChatbot() {
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hey! Ask me anything about faults, RUL, or maintenance 😊" }
  ]);
  const [input, setInput] = useState("");

  // 🔥 Backend NGROK URL
  const NGROK_URL = "https://unsparked-uncontemptibly-gage.ngrok-free.dev";

  // -----------------------------
  // SEND MESSAGE TO BACKEND
  // -----------------------------
  async function sendToGeneralBot(userText) {
    try {
      const response = await fetch(`${NGROK_URL}/general_chat`, {
        method: "POST",
        body: userText,
      });

      const data = await response.json();
      console.log("General Chatbot API Response:", data);

      return data?.reply || "I couldn't process that.";
    } catch (err) {
      console.error("General Chatbot API Error:", err);
      return "⚠️ Unable to connect to the AI engine.";
    }
  }

  // Handle Send button
  async function sendMessage() {
    if (!input.trim()) return;

    const userText = input.trim();
    setInput("");

    // add user message
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);

    // get bot reply
    const botReply = await sendToGeneralBot(userText);

    // add bot message
    setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);
  }

  return (
    <div className={`chatbot-container ${expanded ? "expanded" : "collapsed"}`}>
      
      {/* Chatbot Header */}
      <div className="chatbot-header" onClick={() => setExpanded(!expanded)}>
        <span>General ChatBot 🤖</span>
        <button className="toggle-btn">{expanded ? "⤢" : "⤡"}</button>
      </div>

      {/* Expanded Chat UI */}
      {expanded && (
        <>
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-msg ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <div className="chat-input-area">
            <input
              className="chat-input"
              placeholder="Ask anything: Fault, RUL, Maintenance..."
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

export default GeneralChatbot;
