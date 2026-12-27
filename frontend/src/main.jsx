import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import "./index.css";
import { ToastProvider } from "./components/Toast";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AddPost from "./pages/AddPost";
import PdfOverview from "./components/PdfOverview";
import TimeLimit from "./components/Timelimit";
import TakeTest from "./components/TakeTest";
import PreviousTest from "./pages/PreviousTest";
import ReattemptTest from "./pages/ReattemptTest";
import ScoreDashboard from "./pages/DashBoard";
import AnalyzePage from "./pages/AnalyzePage";
import NotFound from "./pages/NotFound";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<Home />} />
            <Route path="createTest" element={<PdfOverview />} />
            <Route path="time-select" element={<TimeLimit />} />
            <Route path="signup" element={<Signup />} />
            <Route path="login" element={<Login />} />
            <Route path="take-test" element={<TakeTest />} />
            <Route path="take-test/:id" element={<TakeTest />} />
            <Route path="add-post" element={<AddPost />} />
            <Route path="reattempt/:id" element={<ReattemptTest />} />
            <Route path="previous-tests" element={<PreviousTest />} />
            <Route path="dashboard/:id" element={<ScoreDashboard />} />
            <Route path="analyze/:id" element={<AnalyzePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  </React.StrictMode>
);
