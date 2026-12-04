
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send("Best Friend Backend Running 💜");
});

// Quiz Routes
app.use("/api/quizzes", require("./routes/quizRoutes"));

// MongoDB Connection
const MONGO_URI = "mongodb://127.0.0.1:27017/bestfriendsgoals";

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully 💜");
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });

// Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});
