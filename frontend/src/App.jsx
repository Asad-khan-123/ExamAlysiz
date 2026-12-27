import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import { apiRequest } from "./utils/api";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    let cancelled = false;
    apiRequest("/user/me")
      .then((data) => {
        if (!cancelled) setUser(data);
      })
      .catch((err) => {
        if (err.status === 401 && !cancelled) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar user={user} setUser={setUser} token={token} setToken={setToken} />
      <main className="flex-1">
        <Outlet context={{ user, setUser, token, setToken }} />
      </main>
      <footer className="border-t border-slate-200 bg-white/70 py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-600">
            ExamAlysiz <span className="text-slate-400">•</span> Built for smarter exam prep
          </p>
          <p>Powered by Groq AI • © {new Date().getFullYear()} ExamAlysiz</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
