import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  FileUp,
  Timer,
  BarChart3,
  BookOpenCheck,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  BrainCircuit,
} from "lucide-react";

const FEATURES = [
  {
    icon: FileUp,
    title: "PDF to Interactive Exam",
    desc: "Upload any PDF question paper. Groq AI extracts, cleans, and tags every question with topics and difficulty.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: BrainCircuit,
    title: "AI Topic Quiz Generator",
    desc: "No PDF? Just enter a topic like DBMS Normalization or OS Deadlocks and generate a custom mock test instantly.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: Timer,
    title: "Realistic CBT Exam Mode",
    desc: "Timed interface with question palette, mark-for-review, negative marking, auto-save, and keyboard shortcuts.",
    color: "bg-sky-50 text-sky-600",
  },
  {
    icon: BarChart3,
    title: "Deep Performance Analytics",
    desc: "Track accuracy, marks obtained, topic-wise breakdowns, and compare progress across multiple reattempts.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: BookOpenCheck,
    title: "On-Demand AI Tutor",
    desc: "Review solutions after every test and ask Groq AI for step-by-step explanations on any tricky question.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: ShieldCheck,
    title: "Fair & Secure Testing",
    desc: "Answers stay strictly server-side during live attempts so every score genuinely reflects your preparation.",
    color: "bg-rose-50 text-rose-600",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Upload or Generate",
    desc: "Drop a PDF question paper or type any syllabus topic to let Groq AI build your MCQ set.",
  },
  {
    step: "02",
    title: "Customize & Attempt",
    desc: "Pick duration, set negative marking, review extracted questions, and take the timed mock test.",
  },
  {
    step: "03",
    title: "Analyze & Master",
    desc: "Inspect topic-wise accuracy charts, read AI explanations, and reattempt to track improvement.",
  },
];

const Home = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-grid-pattern border-b border-slate-200/80">
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-slate-50/40 to-slate-50 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-semibold mb-6"
          >
            <Zap className="w-3.5 h-3.5 fill-indigo-600" />
            Now Powered by Groq AI (Ultra-Fast Llama 3.3)
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.1]"
          >
            Turn any question paper into a{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
              smart mock exam
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Upload PDF question banks or generate custom MCQs from any topic. Practice in a
            distraction-free CBT interface with topic analytics and instant AI explanations.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Link
              to="/createTest"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-600/20 transition"
            >
              <Sparkles className="w-4 h-4" />
              Create Your First Test
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/previous-tests"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold shadow-sm transition"
            >
              View Previous Tests
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500"
          >
            {["PDF Parsing + Topic Tagging", "Negative Marking Support", "Instant AI Tutor Explanations"].map(
              (item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {item}
                </span>
              )
            )}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Everything you need to ace your exams
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Upgraded from a basic mock test runner into a complete AI-assisted preparation studio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color }, idx) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How it works in 3 simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map(({ step, title, desc }) => (
              <div
                key={step}
                className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/70"
              >
                <span className="inline-block text-3xl font-extrabold text-indigo-200 font-display mb-3">
                  {step}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 p-8 sm:p-12 text-center text-white shadow-xl shadow-indigo-600/15">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to test your knowledge?
          </h2>
          <p className="mt-3 text-indigo-100 max-w-xl mx-auto text-sm sm:text-base">
            Start a PDF-based practice exam or let Groq AI craft a tailored quiz in seconds.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/createTest"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-indigo-700 font-semibold hover:bg-indigo-50 transition shadow-sm"
            >
              Launch Create Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
