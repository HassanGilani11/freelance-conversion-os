"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fetchFromAPI } from "@/../lib/api";
import { Loader2, ArrowLeft, Send, TrendingUp } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

/**
 * 15 Questions based on Freelance Conversion metrics
 */
const QUESTIONS = [
    "Do you have a clearly defined niche and target audience?",
    "Is your portfolio tailored strictly to your target audience?",
    "Do you actively reach out to ideal clients weekly?",
    "Do you have a structured framework for discovery calls?",
    "Do you qualify leads before getting on a call?",
    "Do you present solutions rather than just listing your services?",
    "Do you send proposals within 24 hours of a discovery call?",
    "Are your proposals structured to focus on ROI and value?",
    "Do you have a clear follow-up sequence for unaccepted proposals?",
    "Do you offer tiered pricing options (e.g., packages) instead of hourly rates?",
    "Do you require a deposit before starting any work?",
    "Do you have a written contract for every project?",
    "Do you have a standardized client onboarding process?",
    "Do you set clear communication boundaries and expectations upfront?",
    "Do you actively ask for testimonials and referrals upon project completion?"
];

export default function AssessmentPage() {
    const router = useRouter();

    // Track 0-4 ratings for each of the 15 questions
    const [answers, setAnswers] = useState<number[]>(Array(15).fill(-1));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSelect = (index: number, value: number) => {
        const newAnswers = [...answers];
        newAnswers[index] = value;
        setAnswers(newAnswers);
    };

    const isComplete = answers.every((v) => v !== -1);
    const answeredCount = answers.filter((v) => v !== -1).length;
    const progressPercent = Math.round((answeredCount / 15) * 100);

    const handleSubmit = async () => {
        if (!isComplete) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const { submitAssessment } = await import("@/app/actions/auth");

            // Map to the backend expected schema AssessmentCreate
            const payload = answers.map((answer_value, idx) => ({
                question_id: idx + 1,
                answer_value,
            }));

            const response = await submitAssessment(payload);

            sessionStorage.setItem("assessmentResults", JSON.stringify(response));
            router.push("/assessment/results");
        } catch (err: any) {
            setError(err.message || "Failed to submit assessment.");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-[100dvh] bg-[#0A0A0B] text-white font-sans selection:bg-blue-500/30 pb-24 relative overflow-hidden">

            {/* Ambient Glow Effects */}
            <div className="fixed inset-0 w-full h-full overflow-hidden z-0 pointer-events-none opacity-50">
                <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full blur-[120px] bg-blue-600/20 mix-blend-screen"></div>
                <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[150px] bg-purple-600/20 mix-blend-screen"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
            </div>

            {/* Header */}
            <header className="px-6 lg:px-8 h-20 flex items-center border-b border-white/5 bg-[#0A0A0B]/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="flex items-center space-x-6">
                    <Link href="/" className="inline-flex items-center font-bold text-lg tracking-tight text-white group">
                        <div className="bg-blue-600 p-1 rounded-md mr-2 group-hover:bg-blue-500 transition-colors">
                            <TrendingUp className="h-4 w-4 text-white" />
                        </div>
                        FreelanceOS<span className="text-gray-400 font-medium">.</span>
                    </Link>

                    <div className="h-6 w-px bg-white/10 hidden sm:block"></div>

                    <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Back</span>
                    </Link>
                </div>

                {/* Dynamic Progress Bar Header */}
                <div className="ml-auto flex items-center space-x-4">
                    <span className="text-sm font-mono text-gray-400">{answeredCount}/15</span>
                    <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 relative z-10">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium backdrop-blur-sm text-gray-300 mb-6">
                        Performance Audit
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        Freelance Systems Check
                    </h1>
                    <p className="text-lg text-gray-400">
                        Rate your current business operations honestly to uncover exactly where you are losing revenue.
                    </p>
                </motion.div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl"
                        >
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="space-y-6">
                    {QUESTIONS.map((question, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.4, delay: index * 0.05 }}
                            className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 ${answers[index] !== -1 ? 'bg-white/[0.04] border-blue-500/30' : 'bg-white/[0.02] border-white/5 hover:border-white/10'}`}
                        >
                            <h3 className="text-xl font-medium text-gray-100 mb-6 flex items-start">
                                <span className="text-gray-500 font-mono text-sm mr-4 mt-1.5 w-6 shrink-0">{String(index + 1).padStart(2, '0')}</span>
                                {question}
                            </h3>

                            <div className="flex flex-col sm:flex-row justify-between pl-0 md:pl-10 relative">
                                {/* Visual Track (Desktop setup) */}
                                <div className="hidden sm:block absolute top-1/2 left-10 right-0 h-0.5 bg-white/5 -translate-y-1/2 z-0 rounded-full overflow-hidden">
                                    {answers[index] !== -1 && (
                                        <div className="h-full bg-blue-500/30 w-full transition-all duration-300 transform origin-left" style={{ transform: `scaleX(${answers[index] / 4})` }} />
                                    )}
                                </div>

                                {/* Rating Bubbles */}
                                <div className="flex justify-between w-full relative z-10 gap-x-2 sm:gap-x-0">
                                    {[
                                        { val: 0, label: "Never" },
                                        { val: 1, label: "" },
                                        { val: 2, label: "Sometimes" },
                                        { val: 3, label: "" },
                                        { val: 4, label: "Always" }
                                    ].map(({ val, label }) => (
                                        <div key={val} className="flex flex-col items-center gap-3">
                                            <button
                                                onClick={() => handleSelect(index, val)}
                                                className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full text-lg font-medium transition-all shadow-sm ${answers[index] === val
                                                    ? "bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] scale-110 border-blue-400"
                                                    : "bg-[#141415] text-gray-400 border border-white/10 hover:border-white/30 hover:bg-[#1A1A1C]"
                                                    }`}
                                            >
                                                {val}
                                            </button>
                                            {/* Desktop Labels */}
                                            <span className={`hidden sm:block text-xs font-medium uppercase tracking-wider h-4 ${answers[index] === val ? 'text-blue-400' : 'text-gray-600'}`}>
                                                {label}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Mobile Labels */}
                                <div className="flex justify-between w-full mt-4 sm:hidden px-2">
                                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">Never</span>
                                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">Always</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="pt-10"
                    >
                        <button
                            onClick={handleSubmit}
                            disabled={!isComplete || isSubmitting}
                            className="w-full group flex items-center justify-center py-5 px-6 border border-transparent rounded-2xl text-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:bg-white/5 disabled:text-gray-500 disabled:cursor-not-allowed transition-all shadow-[0_0_30px_rgba(37,99,235,0.2)] hover:shadow-[0_0_40px_rgba(37,99,235,0.4)]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                                    Analyzing Systems...
                                </>
                            ) : (
                                <>
                                    Generate Audit Report
                                    <Send className="w-5 h-5 ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </>
                            )}
                        </button>
                        {!isComplete && (
                            <p className="text-center text-sm font-medium text-orange-400/80 mt-4 bg-orange-500/10 py-2 px-4 rounded-full inline-block mx-auto flex items-center justify-center">
                                <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse mr-2"></span>
                                Answer all 15 questions to unlock your score.
                            </p>
                        )}
                        {isComplete && !isSubmitting && (
                            <p className="text-center text-sm text-gray-500 mt-4">
                                Audit complete. Ready to analyze.
                            </p>
                        )}
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
