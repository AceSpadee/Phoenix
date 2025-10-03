require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors()); // keep open in dev; tighten for prod
app.use(express.json());

// Mongo connect
const { MONGODB_URI, PORT = 3001 } = process.env;
mongoose.set("strictQuery", true);
mongoose.connect(MONGODB_URI).then(() => {
  console.log("Mongo connected");
}).catch(err => {
  console.error("Mongo connection error:", err);
  process.exit(1);
});


if (process.env.NODE_ENV !== "production") {
  app.use("/api/dev", require("./routes/dev"));
}

// Routes
app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/profile", require("./routes/profile"));
app.use("/api/body", require("./routes/body"));
app.use("/api/quests", require("./routes/quests"));
app.use("/api/history", require("./routes/history"));

// Start
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
