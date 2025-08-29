import React, { useState, useEffect } from "react";
import Gun from "gun";
import { getUserId } from "./utils/user";
import { Blockchain, Block } from "./blockchain";

// Connect to Gun relay
const gun = Gun({ peers: ["http://localhost:8765/gun"] });

// Local blockchain instance
const blockchain = new Blockchain();

export default function App() {
  const userId = getUserId();
  const [friendId, setFriendId] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [chain, setChain] = useState([blockchain.chain[0]]); // Genesis block

  // 🔹 Listen for messages sent to me
  useEffect(() => {
    const messages = {};
    gun.get(`messages/${userId}`).map().on((data, key) => {
      if (!data || !data.from || !data.text) return;

      if (!messages[key]) {
        messages[key] = true;

        // Add message to chat UI
        setChat((prev) => [...prev, data]);

        // Also add message to blockchain
        const newBlock = new Block(
          blockchain.chain.length,
          Date.now(),
          data
        );
        blockchain.addBlock(newBlock);
        setChain([...blockchain.chain]); // update state
      }
    });

    return () => {
      gun.get(`messages/${userId}`).off(); // Cleanup listener
    };
  }, [userId]);

  // 🔹 Send message to friend
  const sendMessage = () => {
    if (!message || !friendId) return;

    const msgData = {
      from: userId,
      text: message,
      timestamp: Date.now(),
    };

    // Store in Gun
    gun.get(`messages/${friendId}`).set(msgData);

    // Store in my blockchain
    const newBlock = new Block(
      blockchain.chain.length,
      Date.now(),
      msgData
    );
    blockchain.addBlock(newBlock);
    setChain([...blockchain.chain]);

    setMessage("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>💬 Gun Chat + Blockchain</h2>
      <p><b>Your ID:</b> {userId}</p>

      <input
        type="text"
        placeholder="Friend's ID"
        value={friendId}
        onChange={(e) => setFriendId(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />

      {/* Chat messages */}
      <div
        style={{
          border: "1px solid #ccc",
          height: 200,
          overflowY: "scroll",
          marginBottom: 10,
          padding: 10,
        }}
      >
        {chat.map((msg, i) =>
          msg?.from && msg?.text ? (
            <p key={i}>
              {msg.from.slice(0, 5)}: {msg.text}
            </p>
          ) : null
        )}
      </div>

      <input
        type="text"
        placeholder="Type message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        style={{ width: "80%", marginRight: 5 }}
      />
      <button onClick={sendMessage}>Send</button>

      {/* Blockchain Debug */}
      <h3>⛓ Blockchain</h3>
      <div style={{ maxHeight: 200, overflowY: "scroll", border: "1px solid #eee", padding: 10 }}>
        {chain.map((block, i) => (
          <pre key={i} style={{ fontSize: 12, borderBottom: "1px solid #ddd", paddingBottom: 5 }}>
            #{block.index} | Hash: {block.hash.slice(0, 10)}...
            {"\n"}Data: {JSON.stringify(block.data)}
          </pre>
        ))}
      </div>
    </div>
  );
}
