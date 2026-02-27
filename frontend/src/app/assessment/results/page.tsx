"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, ShieldCheck, AlertCircle, TrendingUp, ArrowLeft } from "lucide-react";
import { getCurrentUser, getBillingStatus } from "@/app/actions/auth";

export default function ResultsPage() {
    const [results, setResults] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [billingStatus, setBillingStatus] = useState<any>(null);

    useEffect(() => {
        // Read the results from sessionStorage passed from the assessment form
        const data = sessionStorage.getItem("assessmentResults");
        if (data) {
            setResults(JSON.parse(data));
        }

        async function loadData() {
            const userData = await getCurrentUser();
            setUser(userData);
            if (userData) {
                const billing = await getBillingStatus();
                setBillingStatus(billing);
            }
        }
        loadData();
    }, []);

    if (!results) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Loading your score...</p>
            </div>
        );
    }

    const { total_score, risk_level, suggestions } = results;

    const getRiskIcon = () => {
        switch (risk_level) {
            case "High Risk": return <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />;
            case "Needs Improvement": return <AlertCircle className="w-16 h-16 text-yellow-500 mb-4" />;
            case "Healthy": return <ShieldCheck className="w-16 h-16 text-green-500 mb-4" />;
            default: return null;
        }
    };

    const getRiskColor = () => {
        switch (risk_level) {
            case "High Risk": return "text-red-600";
            case "Needs Improvement": return "text-yellow-600";
            case "Healthy": return "text-green-600";
            default: return "text-gray-900";
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0B] text-white font-sans selection:bg-blue-500/30 pb-24 relative overflow-hidden">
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
                        <span className="hidden sm:inline">Home</span>
                    </Link>
                </div>
            </header>

            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden z-0 pointer-events-none opacity-50">
                <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] rounded-full blur-[120px] bg-blue-600/20 mix-blend-screen"></div>
                <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[150px] bg-purple-600/20 mix-blend-screen"></div>
            </div>

            <div className="max-w-3xl mx-auto space-y-8 relative z-10">
                {/* Score Card */}
                <div className="bg-white/[0.02] p-8 rounded-3xl shadow-xl border border-white/5 flex flex-col items-center text-center backdrop-blur-sm">
                    {getRiskIcon()}
                    <h2 className={`text-4xl font-extrabold tracking-tight ${getRiskColor()}`}>
                        {risk_level}
                    </h2>
                    <p className="text-6xl font-black text-white mt-6 mb-2">
                        {total_score}<span className="text-2xl text-gray-500">/100</span>
                    </p>
                    <p className="text-gray-400 text-lg">Your Freelance Operations Score</p>
                </div>

                {/* Sneak Peek Restrictions - Hide if user is Pro */}
                <div className="bg-white/[0.02] p-8 rounded-3xl shadow-lg border border-white/5 backdrop-blur-sm">
                    <h3 className="text-2xl font-bold text-white mb-6">Top Improvement Areas</h3>

                    <ul className="space-y-4 mb-8">
                        {suggestions?.map((suggestion: string, idx: number) => (
                            <li key={idx} className="flex items-start bg-white/[0.03] p-4 rounded-xl border border-white/5">
                                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 font-bold mr-4">
                                    {idx + 1}
                                </span>
                                <p className="text-gray-300 font-medium pt-1">{suggestion}</p>
                            </li>
                        ))}
                    </ul>

                    {billingStatus?.plan_id !== 'pro' && (
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-white relative overflow-hidden">
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <h4 className="text-2xl font-bold mb-3">{user ? "Unlock your full plan now" : "Want your full, detailed action plan?"}</h4>
                                <p className="text-gray-300 mb-8 max-w-lg">
                                    {user
                                        ? "Your account is ready. Upgrade to Pro in your dashboard to view the exact breakdown of all 15 metrics and step-by-step instructions."
                                        : "Unlock the Premium Report. You will view the exact breakdown of all 15 metrics, benchmarks, and step-by-step instructions to hit a 100/100 conversion rating."}
                                </p>
                                <Link
                                    href={user ? "/dashboard" : "/register"}
                                    className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg flex items-center"
                                >
                                    {user ? "Go to Dashboard" : "Create Account To Upgrade"} <ArrowRight className="ml-2 w-5 h-5" />
                                </Link>
                            </div>
                            {/* Background design */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500 opacity-20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                        </div>
                    )}

                    {billingStatus?.plan_id === 'pro' && (
                        <div className="text-center pt-4">
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center text-blue-400 hover:text-blue-300 font-medium transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard to see Full Report
                            </Link>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
