import { useState, useEffect } from "react";


const QuizUi = () => {
  const data = [
    {
      question: "What is the capital of France?",
      options: [
        { text: "Berlin", correct: false },
        { text: "Paris", correct: true },
        { text: "Rome", correct: false },
        { text: "Madrid", correct: false },
      ],
    },
    {
      question: "Which language is used for web apps?",
      options: [
        { text: "Python", correct: false },
        { text: "JavaScript", correct: true },
        { text: "C++", correct: false },
        { text: "Java", correct: false },
      ],
    },
    {
      question: "What is 2 + 2?",
      options: [
        { text: "3", correct: false },
        { text: "4", correct: true },
        { text: "5", correct: false },
        { text: "22", correct: false },
      ],
    },
    {
      question: "Which planet is known as the Red Planet?",
      options: [
        { text: "Earth", correct: false },
        { text: "Jupiter", correct: false },
        { text: "Mars", correct: true },
        { text: "Venus", correct: false },
      ],
    },
    {
      question: "Who wrote “Romeo and Juliet”?",
      options: [
        { text: "William Shakespeare", correct: true },
        { text: "Charles Dickens", correct: false },
        { text: "Leo Tolstoy", correct: false },
        { text: "Jane Austen", correct: false },
      ],
    },
  ];

  const [answered, setAnswered] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60 * 5); // 5 min test

  const currentQuestion = data[currentQuestionIndex];

  // Timer logic
  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  // Calculate score
  const score = Object.entries(answered).reduce((acc, [qIdx, ansIdx]) => {
    if (data[qIdx].options[ansIdx].correct) return acc + 1;
    return acc;
  }, 0);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (submitted || timeLeft <= 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-teal-600 via-cyan-500 to-cyan-300 p-6">
        <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md text-center">
          <h2 className="text-2xl font-bold text-teal-700 mb-4">Test Completed</h2>
          <p className="text-lg font-semibold">
            Your Score: {score} / {data.length}
          </p>
          <button
            className="mt-4 bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded-md"
            onClick={() => {
              setAnswered({});
              setCurrentQuestionIndex(0);
              setSubmitted(false);
              setTimeLeft(60 * 5);
            }}
          >
            Retake Test
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-br from-teal-600 via-cyan-500 to-cyan-300 p-4">
      {/* Header */}
      <div className="w-full max-w-4xl bg-white/90 backdrop-blur-md rounded-xl shadow-lg p-4 mb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-teal-700">Mock Test</h2>
        <div className="text-red-600 font-semibold text-lg">
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      {/* Main Test Area */}
      <div className="w-full max-w-4xl flex gap-4">
        {/* Question & Options */}
        <div className="flex-1 bg-white/90 p-6 rounded-xl shadow-md h-[calc(100vh-8rem)] max-h-[800px] min-h-[500px] flex flex-col">
          <h3 className="text-lg font-semibold text-teal-700 mb-4 min-h-[3rem]">
            Q{currentQuestionIndex + 1}. {currentQuestion.question}
          </h3>
          <ul className="space-y-2 flex-1 overflow-y-auto">
            {currentQuestion.options.map((opt, i) => (
              <li
                key={i}
                className={`border rounded-md p-2 transition-all ${
                  answered[currentQuestionIndex] === i
                    ? "bg-teal-100 border-teal-500 text-teal-700 font-medium"
                    : "hover:bg-gray-100 border-gray-200"
                }`}
              >
                <button
                  className="w-full text-left"
                  onClick={() =>
                    setAnswered({ ...answered, [currentQuestionIndex]: i })
                  }
                >
                  <span className="font-medium mr-2">
                    {String.fromCharCode(65 + i)}.
                  </span>
                  {opt.text}
                </button>
              </li>
            ))}
          </ul>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() =>
                setCurrentQuestionIndex((idx) => Math.max(idx - 1, 0))
              }
              disabled={currentQuestionIndex === 0}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-md disabled:opacity-50"
            >
              Previous
            </button>
            {currentQuestionIndex === data.length - 1 ? (
              <button
                onClick={() => setSubmitted(true)}
                className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md"
              >
                Submit Test
              </button>
            ) : (
              <button
                onClick={() =>
                  setCurrentQuestionIndex((idx) =>
                    Math.min(idx + 1, data.length - 1)
                  )
                }
                className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded-md"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* Sidebar: Question Navigation */}
        <div className="w-40 bg-white/90 p-4 rounded-xl shadow-md h-[calc(100vh-8rem)] max-h-[800px] min-h-[500px]">
          <h4 className="font-semibold text-teal-700 mb-3">Questions</h4>
          <div className="grid grid-cols-4 gap-2">
            {data.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQuestionIndex(i)}
                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-all ${
                  currentQuestionIndex === i
                    ? "bg-teal-600 text-white"
                    : answered[i] !== undefined
                    ? "bg-green-200 text-green-700"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizUi;