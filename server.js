// ==========================================================
// server.js — Express server (Member 2)
// ==========================================================
require("dotenv").config({ quiet: true });

const express = require("express");
const pool = require("./db");
const resourcesRouter = require("./routes/resources");
const requestsRouter = require("./routes/requests");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

app.use("/api/resources", resourcesRouter);
app.use("/api/requests", requestsRouter);

app.use("/api", (req, res) => {
  res.status(404).json({ error: "This API route does not exist" });
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "The request body is not valid JSON" });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Server error. Please try again later." });
});

app.listen(PORT, async () => {
  console.log(`Server is running: http://localhost:${PORT}`);

  try {
    await pool.query("SELECT 1");
    console.log("Database is connected");
  } catch (error) {
    console.error("Database is NOT connected:", error.message);
  }
});
