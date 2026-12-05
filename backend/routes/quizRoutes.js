
const express = require("express");
const crypto = require("crypto");
const Quiz = require("../models/Quiz");

const router = express.Router();

// Create Quiz
router.post("/create", async (req, res) => {
  try {
    const { creatorName, creatorAge, questions } = req.body;

    if (
      !creatorName ||
      !creatorAge ||
      !Array.isArray(questions) ||
      questions.length !== 10 ||
      questions.some(q => typeof q !== "string" || !q.trim())
    ) {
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

// Submit Friend Answers and Generate Result ID
router.post("/:shareCode/answer", async (req, res) => {
  try {
    const { friendName, friendAge, answers } = req.body;

    if (
      !friendName ||
      !friendAge ||
      !Array.isArray(answers) ||
      answers.length !== 10 ||
      answers.some(a => typeof a !== "string" || !a.trim())
    ) {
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

    const resultId = crypto.randomBytes(12).toString("hex");

    quiz.friendAnswers.push({
      resultId,
      friendName,
      friendAge,
      answers,
      submittedAt: new Date()
    });

    await quiz.save();

    res.status(201).json({
      message: "Answers submitted successfully",
      resultId
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get One Friend's Result
router.get("/:shareCode/results/:resultId", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      shareCode: req.params.shareCode,
      "friendAnswers.resultId": req.params.resultId
    });

    if (!quiz) {
      return res.status(404).json({
        message: "Result not found"
      });
    }

    const friendResult = quiz.friendAnswers.find(
      item => item.resultId === req.params.resultId
    );

    res.json({
      creatorName: quiz.creatorName,
      questions: quiz.questions,
      friendAnswer: friendResult
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Quiz Results (Creator)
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
