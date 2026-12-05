
import React, { useState, useEffect } from "react";
import "./App.css";

const API_URL =
  "https://best-firend-goal.onrender.com/api/quizzes";

const defaultQuestions = Array(10).fill("");

async function apiRequest(url, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to backend. Please check your internet or try again."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

function App() {
  const [page, setPage] = useState("home");

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [questions, setQuestions] = useState(defaultQuestions);

  const [shareLink, setShareLink] = useState("");
  const [resultShareLink, setResultShareLink] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [friendQuiz, setFriendQuiz] = useState(null);
  const [friendName, setFriendName] = useState("");
  const [friendAge, setFriendAge] = useState("");
  const [friendAnswers, setFriendAnswers] = useState(
    Array(10).fill("")
  );

  const [resultsData, setResultsData] = useState(null);

  // Check shared quiz or individual result link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const quizCode = params.get("quiz");
    const resultsCode = params.get("results");
    const resultId = params.get("resultId");

    if (resultsCode && resultId) {
      loadResults(resultsCode, resultId);
    } else if (quizCode) {
      loadFriendQuiz(quizCode);
    } else if (resultsCode || resultId) {
      setError("Invalid result link.");
      setPage("error");
    }
  }, []);

  // Load Friend Quiz
  const loadFriendQuiz = async (shareCode) => {
    setPage("loading");
    setError("");

    try {
      const data = await apiRequest(
        `${API_URL}/${encodeURIComponent(shareCode)}`
      );

      setFriendQuiz(data.quiz || data);
      setPage("friend-details");
    } catch (err) {
      setError(err.message);
      setPage("error");
    }
  };

  // Load Individual Friend Result
  const loadResults = async (shareCode, resultId) => {
    setPage("loading");
    setError("");

    try {
      const data = await apiRequest(
        `${API_URL}/${encodeURIComponent(shareCode)}/results/${encodeURIComponent(resultId)}`
      );

      setResultsData(data);
      setPage("results");
    } catch (err) {
      setError(err.message);
      setPage("error");
    }
  };

  // Creator Continue
  const handleContinue = (e) => {
    e.preventDefault();

    if (!name.trim() || !age || Number(age) < 1) {
      alert("Please enter your name and valid age!");
      return;
    }

    setPage("questions");
  };

  const handleQuestionChange = (index, value) => {
    const updated = [...questions];
    updated[index] = value;
    setQuestions(updated);
  };

  // Create Quiz
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (questions.some((q) => !q.trim())) {
      alert("Please fill all 10 questions!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(`${API_URL}/create`, {
        method: "POST",
        body: JSON.stringify({
          creatorName: name.trim(),
          creatorAge: Number(age),
          questions: questions.map((q) => q.trim())
        })
      });

      if (!data.quiz?.shareCode) {
        throw new Error("Quiz created, but share code was not received.");
      }

      setShareLink(
        `${window.location.origin}/?quiz=${encodeURIComponent(data.quiz.shareCode)}`
      );

      setPage("success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Friend Details Continue
  const handleFriendDetails = (e) => {
    e.preventDefault();

    if (!friendName.trim() || !friendAge || Number(friendAge) < 1) {
      alert("Please enter your name and valid age!");
      return;
    }

    setPage("friend-questions");
  };

  const handleFriendAnswerChange = (index, value) => {
    const updated = [...friendAnswers];
    updated[index] = value;
    setFriendAnswers(updated);
  };

  // Submit Friend Answers and Create Individual Result Link
  const handleFriendSubmit = async (e) => {
    e.preventDefault();

    if (friendAnswers.some((answer) => !answer.trim())) {
      alert("Please answer all 10 questions!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        `${API_URL}/${encodeURIComponent(friendQuiz.shareCode)}/answer`,
        {
          method: "POST",
          body: JSON.stringify({
            friendName: friendName.trim(),
            friendAge: Number(friendAge),
            answers: friendAnswers.map((a) => a.trim())
          })
        }
      );

      if (!data.resultId) {
        throw new Error("Answer submitted, but result ID was not received.");
      }

      const link =
        `${window.location.origin}/?results=${encodeURIComponent(friendQuiz.shareCode)}&resultId=${encodeURIComponent(data.resultId)}`;

      setResultShareLink(link);
      setPage("friend-success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Copy Creator Quiz Link
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      alert("Share link copied successfully! 💜");
    } catch {
      alert("Please copy this link manually: " + shareLink);
    }
  };

  // Copy Individual Result Link
  const copyResultLink = async () => {
    try {
      await navigator.clipboard.writeText(resultShareLink);
      alert("Answer Result Link copied successfully! 💜");
    } catch {
      alert("Please copy this link manually: " + resultShareLink);
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <span className="logo-heart">♥</span>
          friendshipGoals
        </div>
        <span className="nav-tag">Friendship Forever ✨</span>
      </nav>

      <main>
        {page === "home" && (
          <section className="home-page">
            <div className="hero-content">
              <span className="small-badge">
                ✨ YOUR FRIENDSHIP STORY
              </span>

              <h1>
                How Well Do
                <br />
                Your Friends
                <br />
                <span>Know You?</span>
              </h1>

              <p className="hero-description">
                Create your own friendship quiz, share it
                with your friend and discover how special
                your friendship really is!
              </p>

              <form className="form-card" onSubmit={handleContinue}>
                <h2>Let's Get Started 💜</h2>

                <label>Your Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label>Your Age</label>
                <input
                  type="number"
                  placeholder="Enter your age"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />

                <button className="primary-btn" type="submit">
                  Continue ✨
                </button>
              </form>
            </div>

            <div className="hero-art">
              <div className="glow-circle"></div>

              <div className="besties-card">
                <div className="heart-icon">💜</div>
                <h2>BEST FRIENDS</h2>
                <p>One Soul, Two Hearts</p>
                <div className="art-stars">✦　♡　✦</div>
              </div>

              <span className="floating-label label-one">
                Forever friends ♡
              </span>

              <span className="floating-label label-two">
                Friendship Goals ✨
              </span>
            </div>
          </section>
        )}

        {page === "questions" && (
          <section className="questions-page">
            <span className="small-badge">💜 CREATE YOUR QUIZ</span>
            <h1>Your Friendship Questions</h1>

            <p>
              Hey {name}! Add any 10 questions you want
              to ask your best friend.
            </p>

            <form className="questions-form" onSubmit={handleSubmit}>
              {questions.map((question, index) => (
                <div className="question-item" key={index}>
                  <label>Question {index + 1}</label>

                  <input
                    type="text"
                    placeholder={`Enter question ${index + 1}`}
                    value={question}
                    onChange={(e) =>
                      handleQuestionChange(index, e.target.value)
                    }
                    required
                  />
                </div>
              ))}

              {error && <p className="error-message">{error}</p>}

              <button
                className="primary-btn full-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating Quiz..." : "Submit Questions 💜"}
              </button>
            </form>

            <button
              className="back-btn"
              onClick={() => setPage("home")}
            >
              ← Back
            </button>
          </section>
        )}

        {page === "success" && (
          <section className="success-page">
            <div className="success-icon">💜</div>
            <span className="small-badge">QUIZ READY</span>
            <h1>Beautiful Start, {name}!</h1>

            <p>
              Your 10 friendship questions have been saved
              successfully!
            </p>

            <h3>Share this link with your best friend 💌</h3>

            <input type="text" value={shareLink} readOnly />

            <button className="primary-btn" onClick={copyLink}>
              Copy Share Link 💜
            </button>

            <button
              className="back-btn"
              onClick={() => {
                setPage("home");
                setName("");
                setAge("");
                setQuestions(defaultQuestions);
                setShareLink("");
              }}
            >
              Back to Home
            </button>
          </section>
        )}

        {page === "friend-details" && friendQuiz && (
          <section className="success-page">
            <span className="small-badge">💜 FRIENDSHIP QUIZ</span>
            <h1>{friendQuiz.creatorName}'s Quiz</h1>

            <p>
              Enter your details to start your friend's
              friendship quiz!
            </p>

            <form className="form-card" onSubmit={handleFriendDetails}>
              <h2>About You 💜</h2>

              <label>Your Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                required
              />

              <label>Your Age</label>
              <input
                type="number"
                placeholder="Enter your age"
                min="1"
                max="120"
                value={friendAge}
                onChange={(e) => setFriendAge(e.target.value)}
                required
              />

              <button className="primary-btn full-btn" type="submit">
                Continue to Questions ✨
              </button>
            </form>
          </section>
        )}

        {page === "friend-questions" && friendQuiz && (
          <section className="questions-page">
            <span className="small-badge">💜 FRIENDSHIP QUIZ</span>
            <h1>{friendQuiz.creatorName}'s Questions</h1>

            <p>
              Welcome {friendName}! Answer all 10 questions.
            </p>

            <form className="questions-form" onSubmit={handleFriendSubmit}>
              {friendQuiz.questions.map((question, index) => (
                <div className="question-item" key={index}>
                  <label>
                    Question {index + 1}: {question}
                  </label>

                  <input
                    type="text"
                    placeholder="Write your answer"
                    value={friendAnswers[index]}
                    onChange={(e) =>
                      handleFriendAnswerChange(index, e.target.value)
                    }
                    required
                  />
                </div>
              ))}

              {error && <p className="error-message">{error}</p>}

              <button
                className="primary-btn full-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit My Answers 💜"}
              </button>
            </form>

            <button
              className="back-btn"
              onClick={() => setPage("friend-details")}
            >
              ← Back
            </button>
          </section>
        )}

        {page === "friend-success" && (
          <section className="success-page">
            <div className="success-icon">💜</div>
            <span className="small-badge">ANSWERS SUBMITTED</span>

            <h1>Thank You for Answering, {friendName}!</h1>

            <p>
              Your answers have been successfully saved.
            </p>

            <h2>Friendship Forever! ✨</h2>

            <h3>Copy this Result Link and send it to {friendQuiz?.creatorName} 💌</h3>

            <input
              type="text"
              value={resultShareLink}
              readOnly
            />

            <button
              className="primary-btn"
              onClick={copyResultLink}
            >
              Copy Answer Result Link 💜
            </button>

            <p>
              You can send this copied link manually through WhatsApp
              or any other app.
            </p>
          </section>
        )}

        {page === "results" && resultsData && (
          <section className="questions-page">
            <span className="small-badge">
              💜 FRIENDSHIP RESULTS
            </span>

            <h1>{resultsData.creatorName}'s Quiz Results</h1>

            <div className="form-card">
              <h2>💜 {resultsData.friendAnswer.friendName}</h2>
              <p>Age: {resultsData.friendAnswer.friendAge}</p>

              {(resultsData.questions || []).map((question, index) => (
                <div className="question-item" key={index}>
                  <label>
                    Question {index + 1}: {question}
                  </label>

                  <p>
                    Answer:{" "}
                    {resultsData.friendAnswer.answers?.[index] || "No answer"}
                  </p>
                </div>
              ))}

              <p>
                <small>
                  Submitted:{" "}
                  {resultsData.friendAnswer.submittedAt
                    ? new Date(
                        resultsData.friendAnswer.submittedAt
                      ).toLocaleString()
                    : "Date unavailable"}
                </small>
              </p>
            </div>
          </section>
        )}

        {page === "loading" && (
          <section className="success-page">
            <h1>Loading Friendship Quiz... 💜</h1>
            <p>Please wait a moment.</p>
          </section>
        )}

        {page === "error" && (
          <section className="success-page">
            <div className="success-icon">💔</div>
            <h1>Quiz Not Found</h1>
            <p>{error}</p>

            <button
              className="primary-btn"
              onClick={() => {
                window.history.replaceState({}, "", "/");
                setError("");
                setPage("home");
              }}
            >
              Go to Home
            </button>
          </section>
        )}
      </main>

      <footer>
        Made with 💜 for Best Friends Everywhere
      </footer>
    </div>
  );
}

export default App;
