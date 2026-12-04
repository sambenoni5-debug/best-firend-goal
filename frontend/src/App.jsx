
import React, { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/quizzes";
const defaultQuestions = Array(10).fill("");

function App() {
  const [page, setPage] = useState("home");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [questions, setQuestions] = useState(defaultQuestions);

  const [shareLink, setShareLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [friendQuiz, setFriendQuiz] = useState(null);
  const [friendName, setFriendName] = useState("");
  const [friendAge, setFriendAge] = useState("");
  const [friendAnswers, setFriendAnswers] = useState(
    Array(10).fill("")
  );

  const [resultsData, setResultsData] = useState(null);

  // Check shared quiz link or results link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const quizCode = params.get("quiz");
    const resultsCode = params.get("results");

    if (resultsCode) {
      loadResults(resultsCode);
    } else if (quizCode) {
      loadFriendQuiz(quizCode);
    }
  }, []);

  // Load Friend Quiz
  const loadFriendQuiz = async (shareCode) => {
    setPage("loading");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(shareCode)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Quiz not found");
      }

      setFriendQuiz(data);
      setPage("friend-details");
    } catch (err) {
      setError(err.message);
      setPage("error");
    }
  };

  // Load Creator Results
  const loadResults = async (shareCode) => {
    setPage("loading");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(shareCode)}/results`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Results not found");
      }

      setResultsData(data.quiz || data);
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
      const response = await fetch(`${API_URL}/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          creatorName: name.trim(),
          creatorAge: Number(age),
          questions
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Quiz creation failed");
      }

      setShareLink(
        `${window.location.origin}/?quiz=${data.quiz.shareCode}`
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

  // Submit Friend Answers
  const handleFriendSubmit = async (e) => {
    e.preventDefault();

    if (friendAnswers.some((answer) => !answer.trim())) {
      alert("Please answer all 10 questions!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(friendQuiz.shareCode)}/answer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            friendName: friendName.trim(),
            friendAge: Number(friendAge),
            answers: friendAnswers
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Answer submission failed");
      }

      setPage("friend-success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // WhatsApp Share Results Link
  const sendAnswersToFriend = () => {
    const resultsLink =
      `${window.location.origin}/?results=${encodeURIComponent(
        friendQuiz.shareCode
      )}`;

    const message =
      `Hello ${friendQuiz.creatorName}! 💜\n\n` +
      `${friendName} has completed your Best Friend Quiz!\n\n` +
      `Click here to see the answers:\n${resultsLink}\n\n` +
      `Friendship Forever! ✨`;

    const whatsappURL =
      `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");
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
        {/* HOME PAGE */}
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

        {/* CREATOR QUESTIONS */}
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

              {error && (
                <p className="error-message">{error}</p>
              )}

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

        {/* CREATOR SUCCESS */}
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

        {/* FRIEND DETAILS PAGE */}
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

        {/* FRIEND QUESTIONS PAGE */}
        {page === "friend-questions" && friendQuiz && (
          <section className="questions-page">
            <span className="small-badge">💜 FRIENDSHIP QUIZ</span>

            <h1>{friendQuiz.creatorName}'s Questions</h1>

            <p>
              Welcome {friendName}! Answer all 10 questions.
            </p>

            <form
              className="questions-form"
              onSubmit={handleFriendSubmit}
            >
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

              {error && (
                <p className="error-message">{error}</p>
              )}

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

        {/* FRIEND THANK YOU PAGE */}
        {page === "friend-success" && (
          <section className="success-page">
            <div className="success-icon">💜</div>

            <span className="small-badge">
              ANSWERS SUBMITTED
            </span>

            <h1>Thank You for Answering, {friendName}!</h1>

            <p>
              Your answers have been successfully saved.
              You made your friendship story even more special!
            </p>

            <h2>Friendship Forever! ✨</h2>

            <button
              className="primary-btn"
              onClick={sendAnswersToFriend}
            >
              💌 Send Answers to Your Friend
            </button>

            <p>
              Share your quiz answers with the friend who
              created this quiz!
            </p>
          </section>
        )}

        {/* CREATOR RESULTS PAGE */}
        {page === "results" && resultsData && (
          <section className="questions-page">
            <span className="small-badge">
              💜 FRIENDSHIP RESULTS
            </span>

            <h1>{resultsData.creatorName}'s Quiz Results</h1>

            <p>
              Here are the answers submitted by your friends!
            </p>

            {resultsData.friendAnswers &&
            resultsData.friendAnswers.length > 0 ? (
              resultsData.friendAnswers.map((friend, friendIndex) => (
                <div className="form-card" key={friend._id || friendIndex}>
                  <h2>
                    💜 {friend.friendName}
                  </h2>

                  <p>Age: {friend.friendAge}</p>

                  {(resultsData.questions || []).map(
                    (question, index) => (
                      <div className="question-item" key={index}>
                        <label>
                          Question {index + 1}: {question}
                        </label>

                        <p>
                          Answer:{" "}
                          {friend.answers?.[index] || "No answer"}
                        </p>
                      </div>
                    )
                  )}

                  <p>
                    <small>
                      Submitted:{" "}
                      {friend.submittedAt
                        ? new Date(friend.submittedAt).toLocaleString()
                        : "Date unavailable"}
                    </small>
                  </p>
                </div>
              ))
            ) : (
              <div className="form-card">
                <h2>No Answers Yet 💜</h2>
                <p>Your friends have not submitted answers yet.</p>
              </div>
            )}
          </section>
        )}

        {/* LOADING */}
        {page === "loading" && (
          <section className="success-page">
            <h1>Loading Friendship Quiz... 💜</h1>
            <p>Please wait a moment.</p>
          </section>
        )}

        {/* ERROR */}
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
