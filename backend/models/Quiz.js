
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
        resultId: {
          type: String,
          required: true
        },

        friendName: {
          type: String,
          required: true
        },

        friendAge: {
          type: Number,
          required: true
        },

        answers: {
          type: [String],
          required: true
        },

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
