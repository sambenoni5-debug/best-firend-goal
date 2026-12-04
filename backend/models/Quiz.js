const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
  {
    creatorName: {
      type: String,
      required: true,
      trim: true
    },

    creatorAge: {
      type: Number,
      required: true
    },

    questions: {
      type: [String],
      required: true,
      validate: {
        validator: function (value) {
          return value.length === 10 &&
            value.every(q => q.trim() !== "");
        },
        message: "Exactly 10 questions are required"
      }
    },

    shareCode: {
      type: String,
      required: true,
      unique: true
    },

    friendAnswers: [
      {
        friendName: String,
        friendAge: Number,
        answers: [String],
        submittedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Quiz", quizSchema);