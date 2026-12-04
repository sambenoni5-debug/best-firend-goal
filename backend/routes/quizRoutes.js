
const express = require("express");
const crypto = require("crypto");
const Quiz = require("../models/Quiz");

const router = express.Router();

// Create Quiz
router.post("/create", async (req, res) => {
  try {
    const { creatorName, creatorAge, questions } = req.body;

    if (!creatorName || !creatorAge || !Array.isArray(questions) ||
        questions.length !== 10 || questions.some(q => !q.trim())) {
      return res.status(400).json({
        message: "Name, age and exactly 10 questions are required"
      });
    }

    const shareCode = crypto.randomBytes(6).toString("hex");

    const quiz = await Quiz.create({
      creatorName,
      creatorAge,
      questions,
      shareCode
    });

    res.status(201).json({
      message: "Quiz created successfully",
      quiz
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Quiz Questions
router.get("/:shareCode", async (req, res) => {
  try {
    const quiz = await Quiz.findOne(
      { shareCode: req.params.shareCode },
      "-friendAnswers"
    );

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit Friend Answers
router.post("/:shareCode/answer", async (req, res) => {
  try {
    const { friendName, friendAge, answers } = req.body;

    if (!friendName || !friendAge || !Array.isArray(answers) ||
        answers.length !== 10 || answers.some(a => !a.trim())) {
      return res.status(400).json({
        message: "Name, age and all 10 answers are required"
      });
    }

    const quiz = await Quiz.findOne({
      shareCode: req.params.shareCode
    });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    quiz.friendAnswers.push({
      friendName,
      friendAge,
      answers
    });

    await quiz.save();

    res.status(201).json({
      message: "Answers submitted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Quiz Results
router.get("/:shareCode/results", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      shareCode: req.params.shareCode
    });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
