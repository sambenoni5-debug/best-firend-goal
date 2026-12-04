
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Best Friend Backend Running 💜");
});

// Quiz routes
app.use("/api/quizzes", require("./routes/quizRoutes"));

// Not Found route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API Route Not Found"
  });
});

// MongoDB connection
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
