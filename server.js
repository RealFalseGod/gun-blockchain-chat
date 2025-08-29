// server.js
const Gun = require("gun");
const express = require("express");

const app = express();

// Let Gun serve its assets (CORS + JS)
app.use(Gun.serve);

// Start HTTP server on port 8765
const server = app.listen(8765, () => {
  console.log("🚀 Gun relay server running on http://localhost:8765/gun");
});

// Attach Gun to the server
Gun({ web: server });
