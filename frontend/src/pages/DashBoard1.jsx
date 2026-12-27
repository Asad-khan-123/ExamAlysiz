// frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const Dashboard = () => {
  const { id } = useParams(); // dashboard/:id
  const [score, setScore] = useState(null);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchScore = async () => {
      try {
        const res = await fetch(`http://localhost:8000/test/result/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setScore(data.score);
        setTitle(data.title || "Your Test Result");
      } catch (err) {
        console.error(err);
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchScore();
  }, [id, token]);

  if (loading) return <div className="p-6 text-center">Loading...</div>;
  if (!score) return <div className="p-6 text-center">No score data found!</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-[90%] max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          {title}
        </h1>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="bg-blue-100 p-4 rounded-lg shadow-md">
            <h2 className="text-gray-700 font-semibold">Total Questions</h2>
            <p className="text-gray-900 font-bold text-xl">{score.total}</p>
          </div>
          <div className="bg-green-100 p-4 rounded-lg shadow-md">
            <h2 className="text-gray-700 font-semibold">Correct</h2>
            <p className="text-gray-900 font-bold text-xl">{score.correct}</p>
          </div>
          <div className="bg-red-100 p-4 rounded-lg shadow-md">
            <h2 className="text-gray-700 font-semibold">Wrong</h2>
            <p className="text-gray-900 font-bold text-xl">{score.wrong}</p>
          </div>
          <div className="bg-yellow-100 p-4 rounded-lg shadow-md">
            <h2 className="text-gray-700 font-semibold">Not Attempted</h2>
            <p className="text-gray-900 font-bold text-xl">{score.notAttempted}</p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-700 font-medium">
            Attempted: {score.attempted} / {score.total}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;