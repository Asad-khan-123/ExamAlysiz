# ExamAlysiz

**AI-powered mock exam platform** that converts PDF question papers into interactive CBT tests, generates custom MCQ quizzes from any topic, and delivers deep performance analytics with on-demand AI tutor explanations — powered by **LangChain + Groq AI**.

![Tech Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20LangChain%20%2B%20Groq-4f46e5?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%20%7C%20Tailwind%20v4-0ea5e9?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-Express%205%20%7C%20MongoDB-10b981?style=flat-square)

---

## Features

- **PDF to Interactive Exam** — Upload any PDF question paper (drag & drop, validated up to 10 MB). LangChain + Groq AI extracts, cleans, and tags every MCQ with a `topic`, `difficulty`, and `explanation`.
- **AI Topic Quiz Generator** — No PDF? Enter any syllabus topic, choose difficulty (`Easy` / `Medium` / `Hard`) and question count (`5`–`20`), and optionally paste syllabus notes to generate a fresh quiz instantly.
- **Interactive Question Preview** — Inspect and remove extracted/generated questions before configuring your exam timer.
- **Configurable CBT Exam Mode** — Set custom title, subject tag, duration presets (`5m`–`60m`), and negative marking (`0`, `-0.25`, `-0.33`, `-0.50`, `-1.00`).
- **Smooth Test-Taking UX** — Live countdown timer bar, question palette, Mark for Review, Clear Response, auto-save to MongoDB, resume support, submit confirmation modal, and keyboard shortcuts (`A–D` select, `←/→` navigate, `M` mark review).
- **Performance Analytics Dashboard** — KPI summary (score, accuracy %, percentage), Recharts response distribution donut chart, **topic-wise accuracy breakdown**, and **attempt history comparison** across reattempts.
- **Solution Review + AI Tutor** — Filter questions (`All`, `Correct`, `Wrong`, `Unattempted`) and click **Ask Groq AI Tutor** on any question for a cached, step-by-step explanation.
- **My Test Library** — Overall stats strip, search, status/source filter pills, Resume, Report, Analyze, Reattempt, and Delete actions.
- **Security Hardening** — JWT auth (`HS256`), `bcryptjs` hashing, answer stripping during live exams (prevents inspecting answers client-side), PDF magic-byte validation (`%PDF-`), rate limiting, strict CORS, and security headers.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 7, React Router 7, Tailwind CSS v4, Framer Motion, Recharts, Lucide React |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose 8, JWT, bcryptjs, Multer, `pdf-parse` |
| **AI Layer** | LangChain (`@langchain/core`, `@langchain/groq`), Zod (structured output), Groq API |

---

## Project Structure

```text
ExamAlysiz/
├── backend/
│   ├── middlewares/        # JWT authentication middleware
│   ├── model/              # Mongoose schemas (User, Test)
│   ├── routes/             # Auth, PDF upload, AI generate/explain, exam CRUD & analytics
│   ├── utils/              # MongoDB connection, Groq LangChain client & prompt chains
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, PdfOverview, Timelimit, TakeTest, TimeBar, NavigationPanel, Toast
│   │   ├── pages/          # Home, Login, Signup, PreviousTest, ReattemptTest, DashBoard, AnalyzePage, NotFound
│   │   ├── utils/          # Centralized API helper
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **MongoDB** (local instance or MongoDB Atlas)
- **Groq API Key** — free key from [console.groq.com/keys](https://console.groq.com/keys)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git](https://github.com/Asad-khan-123/ExamAlysiz
cd ExamAlysiz
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env`:
```env
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/examalysiz
SECRET=replace_with_a_strong_random_secret
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
```
*(You can also leave `GROQ_MODEL` unset to use the default `llama-3.3-70b-versatile`.)*

Start the backend server:
```bash
npm start
```

### 3. Setup Frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Key API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check & AI configuration status |
| `POST` | `/auth/signup` | Register a new user |
| `POST` | `/auth/login` | Authenticate user & receive JWT |
| `GET` | `/user/me` | Fetch current logged-in user profile |
| `POST` | `/upload` | Upload PDF & extract structured MCQs via Groq AI |
| `POST` | `/test/generate-ai` | Generate custom MCQs from a topic via LangChain + Groq |
| `POST` | `/test/explain` | Generate & cache an AI tutor explanation for a question |
| `POST` | `/test/start-test` | Save test configuration & start exam |
| `GET` | `/test/get-test/:id` | Fetch sanitized exam questions (answers hidden) |
| `POST` | `/test/save-answer` | Persist selected option or review flag |
| `POST` | `/test/submit-test/:id` | Evaluate exam with negative marking & store attempt history |
| `GET` | `/test/result/:id` | Fetch score, topic breakdown & attempt history |
| `GET` | `/test/analyze/:id` | Fetch full test with correct answers & explanations |
| `POST` | `/test/reattempt/:id` | Start a new attempt while preserving past score history |
| `GET` | `/test/previous-tests` | List all user tests with summary stats |
| `DELETE` | `/test/delete/:id` | Delete a test |

---

## Keyboard Shortcuts (During Exam)

| Key | Action |
| --- | --- |
| `A` / `B` / `C` / `D` (or `1`–`4`) | Select option |
| `←` / `→` | Previous / Next question |
| `M` | Toggle Mark for Review |

---

## License

This project is open source and available for learning and portfolio use.
