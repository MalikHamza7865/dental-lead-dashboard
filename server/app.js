require("dotenv").config();

const cors = require("cors");
const express = require("express");

const authRoutes = require("./routes/auth");
const leadRoutes = require("./routes/leads");
const messageRoutes = require("./routes/messages");
const statsRoutes = require("./routes/stats");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/stats", statsRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: "Unexpected server error." });
});

module.exports = app;

