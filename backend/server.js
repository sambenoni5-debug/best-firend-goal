
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// CORS
app.use(cors({
  origin: [
    "https://best-firend-goal-lz53.vercel.app"
  ],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

// Middleware
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});

// Home Route
app.get("/", (req, res) => {
  res.send("Best Friend Backend Running 💜");
});

// Health Route
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is working 💜",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// Quiz Routes
app.use("/api/quizzes", require("./routes/quizRoutes"));

// Not Found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API Route Not Found"
  });
});

// MongoDB
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is missing!");
    }

    await mongoose.connect(MONGO_URI);

    console.log("MongoDB Connected Successfully 💜");

    app.listen(PORT, () => {
      console.log(`Server Running on Port ${PORT}`);
      console.log("Best Friend Backend is Live 💜");
    });

  } catch (error) {
    console.error("Server Error:", error.message);
    process.exit(1);
  }
}

startServer();
