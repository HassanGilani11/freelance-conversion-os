"use client";

import { useEffect, useState } from "react";
import {
    getCurrentUser, logout, getLatestAssessment,
    updateUserProfile, getAssessmentHistory,
    getBillingStatus, getBillingHistory,
    createCheckoutSession, getAssessmentReport
} from "@/app/actions/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    LogOut, Crown, Loader2, CheckCircle2, ArrowRight, User, TrendingUp,
    ShieldCheck, Clock, Layers, CreditCard, Settings, LayoutDashboard,
    Download, AlertCircle, Mail, MapPin, Globe, X, Copy, Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [latestAssessment, setLatestAssessment] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isUpgrading, setIsUpgrading] = useState(false);

    // New State for expanded functionality
    const [activeTab, setActiveTab] = useState<"overview" | "audits" | "billing" | "settings">("overview");
    const [history, setHistory] = useState<any[]>([]);
    const [billingStatus, setBillingStatus] = useState<any>(null);
    const [billingHistory, setBillingHistory] = useState<any[]>([]);
    const [isSavingSettings, setIsSavingSettings] = useState(false);
    const [fullName, setFullName] = useState("");
    const [selectedReport, setSelectedReport] = useState<any>(null);
    const [isReportLoading, setIsReportLoading] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    useEffect(() => {
        async function loadData() {
            const userData = await getCurrentUser();
            if (!userData) {
                router.push("/login");
                return;
            }
            setUser(userData);
            setFullName(userData.full_name || "");

            const assessmentData = await getLatestAssessment();
            if (assessmentData && !assessmentData.error) {
                setLatestAssessment(assessmentData);
            }

            // Fetch History
            try {
                const historyData = await getAssessmentHistory();
                setHistory(historyData);

                const bStatus = await getBillingStatus();
                setBillingStatus(bStatus);

                const bHistory = await getBillingHistory();
                setBillingHistory(bHistory);
            } catch (err) {
                console.error("Error loading extended dashboard data:", err);
            }

            setLoading(false);
        }
        loadData();
    }, [router]);

    const handleLogout = async () => {
        await logout();
        router.push("/login");
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingSettings(true);
        try {
            const updated = await updateUserProfile(fullName);
            setUser(updated);
            alert("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to update profile.");
        } finally {
            setIsSavingSettings(false);
        }
    };

    const handleUpgrade = async () => {
        setIsUpgrading(true);
        try {
            const data = await createCheckoutSession("price_1T5KWaDZZVLlAIt6VpdQP8Nw");
            if (data.checkout_url) {
                window.location.href = data.checkout_url;
            }
        } catch (err) {
            console.error(err);
            alert("Failed to initiate checkout. Please ensure Stripe is configured.");
            setIsUpgrading(false);
        }
    };

    const handleViewReport = async (assessmentId: number) => {
        if (billingStatus?.plan_id !== 'pro') {
            alert("Upgrade to Pro to view detailed reports!");
            setActiveTab("billing");
            return;
        }

        setIsReportLoading(true);
        setShowReportModal(true);
        try {
            const report = await getAssessmentReport(assessmentId);
            if (report.error) {
                alert(report.error);
                setShowReportModal(false);
            } else {
                setSelectedReport(report);
            }
        } catch (err) {
            console.error(err);
            alert("Failed to load report.");
            setShowReportModal(false);
        } finally {
            setIsReportLoading(false);
        }
    };

    const handleExportPDF = () => {
        window.print();
    };

    const handleShareAudit = () => {
        if (!selectedReport) return;
        const shareUrl = `${window.location.origin}/assessment/results?id=${selectedReport.assessment_id}`;
        navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#030303]">
                <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
                    <p className="text-gray-400 font-medium animate-pulse">Initializing your dashboard...</p>
                </div>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-[#030303] text-white overflow-hidden relative selection:bg-purple-500/30">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none opacity-50" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none opacity-50" />

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 px-8 py-4 border-b border-white/5 bg-[#030303]/80 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="flex items-center space-x-2 group"
                    >
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center space-x-2"
                        >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:bg-purple-500 transition-colors">
                                <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">FreelanceOS<span className="text-purple-500">.</span></span>
                        </motion.div>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center space-x-4"
                    >
                        <div className="hidden md:flex flex-col items-end mr-2">
                            <span className="text-sm font-semibold text-white">{user.full_name || user.email.split('@')[0]}</span>
                            <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                                {billingStatus?.plan_id === 'pro' ? 'Pro Plan' : 'Free Plan'}
                            </span>
                        </div>
                        <div className="h-10 px-4 flex items-center bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
                            <User className="w-4 h-4 text-purple-400 mr-2" />
                            <span className="text-xs font-medium text-gray-300 truncate max-w-[150px]">
                                {user.email}
                            </span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all rounded-full border border-transparent hover:border-red-400/20"
                            title="Log out"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </motion.div>
                </div>
            </header>

            <div className="flex pt-20 h-screen">
                {/* Sidebar */}
                <aside className="w-72 border-r border-white/5 p-6 hidden lg:flex flex-col gap-2 z-20">
                    <h2 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 px-4">Menu</h2>

                    <button
                        onClick={() => setActiveTab("overview")}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === "overview" ? "bg-purple-600/10 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        <span className="font-bold text-sm">Overview</span>
                    </button>

                    <button
                        onClick={() => setActiveTab("audits")}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === "audits" ? "bg-purple-600/10 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}
                    >
                        <Layers className="w-5 h-5" />
                        <span className="font-bold text-sm">Audit History</span>
                    </button>

                    <button
                        onClick={() => setActiveTab("billing")}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === "billing" ? "bg-purple-600/10 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}
                    >
                        <CreditCard className="w-5 h-5" />
                        <span className="font-bold text-sm">Billing & Plan</span>
                    </button>

                    <button
                        onClick={() => setActiveTab("settings")}
                        className={`flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === "settings" ? "bg-purple-600/10 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"}`}
                    >
                        <Settings className="w-5 h-5" />
                        <span className="font-bold text-sm">Settings</span>
                    </button>

                    {billingStatus?.plan_id !== 'pro' && (
                        <div className="mt-auto p-6 rounded-3xl bg-gradient-to-br from-purple-600/20 to-blue-600/10 border border-purple-500/20">
                            <Crown className="w-8 h-8 text-purple-400 mb-3" />
                            <p className="text-xs font-bold text-white mb-1">Upgrade to Pro</p>
                            <p className="text-[10px] text-gray-400 mb-4 font-medium leading-relaxed">
                                Unlock advanced analytics and personalized fix plans.
                            </p>
                            <button
                                onClick={handleUpgrade}
                                className="w-full py-2 bg-white text-black text-[10px] font-black rounded-xl hover:scale-[1.02] transition-transform"
                            >
                                View Plans
                            </button>
                        </div>
                    )}
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto p-8 relative z-10 custom-scrollbar">
                    <AnimatePresence mode="wait">
                        {activeTab === "overview" && (
                            <motion.div
                                key="overview"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="max-w-6xl mx-auto space-y-8"
                            >
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                                    <div>
                                        <h2 className="text-4xl font-black mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                                            Welcome back, {user.full_name || user.email.split('@')[0]}
                                        </h2>
                                        <p className="text-gray-500 font-medium">Ready to optimize your conversion rates today?</p>
                                    </div>
                                    <button
                                        onClick={() => router.push("/assessment")}
                                        className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-purple-600/20 flex items-center"
                                    >
                                        New Audit <ArrowRight className="ml-2 w-4 h-4" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                                        <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
                                            <TrendingUp className="w-6 h-6 text-blue-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Conversion Score</p>
                                        <h3 className="text-3xl font-black">{latestAssessment?.total_score || 0}%</h3>
                                    </div>
                                    <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                                        <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-4 text-purple-400">
                                            <ShieldCheck className="w-6 h-6 text-purple-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Risk Level</p>
                                        <h3 className={`text-xl font-black ${latestAssessment?.risk_level === 'High Risk' ? 'text-red-500' : latestAssessment?.risk_level === 'Healthy' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                            {latestAssessment?.risk_level || 'N/A'}
                                        </h3>
                                    </div>
                                    <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4 text-emerald-400">
                                            <Clock className="w-6 h-6 text-emerald-400" />
                                        </div>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Last Audit</p>
                                        <h3 className="text-xl font-black">
                                            {latestAssessment?.created_at ? new Date(latestAssessment.created_at).toLocaleDateString() : 'No audits yet'}
                                        </h3>
                                    </div>
                                </div>

                                {billingStatus?.plan_id !== 'pro' && (
                                    <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-white/5 border border-white/10 backdrop-blur-xl group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32 transition-colors group-hover:bg-purple-500/20" />
                                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div>
                                                <h3 className="text-2xl font-bold mb-2">Unlock Pro Insights</h3>
                                                <p className="text-gray-400 max-w-md font-medium">Get a 15-metric breakdown and action plans to triple your conversion rate.</p>
                                            </div>
                                            <button onClick={handleUpgrade} className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:scale-[1.02] transition-transform flex items-center justify-center">
                                                Go Pro <ArrowRight className="ml-2 w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === "audits" && (
                            <motion.div
                                key="audits"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="max-w-6xl mx-auto space-y-8"
                            >
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-3xl font-black text-white">Audit History</h2>
                                    <button onClick={() => router.push("/assessment")} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 transition-all text-sm">
                                        Run New Scan
                                    </button>
                                </div>

                                <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden backdrop-blur-md">
                                    {history.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-white/5">
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Date</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Score</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Risk Level</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {history.map((item, i) => (
                                                        <tr key={i} className="hover:bg-white/5 border-b border-white/5 transition-colors group">
                                                            <td className="px-8 py-5">
                                                                <div className="flex items-center space-x-3">
                                                                    <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all">
                                                                        <Clock className="w-4 h-4" />
                                                                    </div>
                                                                    <span className="font-bold text-sm text-gray-300">
                                                                        {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="px-8 py-5">
                                                                <span className="font-bold text-base text-white">{item.total_score}%</span>
                                                            </td>
                                                            <td className="px-8 py-5">
                                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.risk_level === 'High Risk' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                                    item.risk_level === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                                        'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                                    }`}>
                                                                    {item.risk_level}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-5 text-right">
                                                                <button
                                                                    onClick={() => handleViewReport(item.id)}
                                                                    className="p-2 text-gray-500 hover:text-white transition-colors"
                                                                >
                                                                    <ArrowRight className="w-5 h-5" />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="p-20 text-center">
                                            <Layers className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                                            <p className="text-gray-500 font-medium tracking-tight">No assessment history found.</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {activeTab === "billing" && (
                            <motion.div
                                key="billing"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="max-w-6xl mx-auto space-y-10"
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div>
                                        <h2 className="text-3xl font-black text-white">Billing & Plan</h2>
                                        <p className="text-gray-500 font-medium">Manage your subscription and view payment details.</p>
                                    </div>
                                    {billingStatus?.plan_id !== 'pro' && (
                                        <button onClick={handleUpgrade} className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-black rounded-2xl shadow-xl shadow-purple-600/30 hover:scale-[1.02] transition-transform">
                                            Upgrade to Pro
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl">
                                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">Current Plan</h3>
                                        <div className="flex items-center space-x-4 mb-8">
                                            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${billingStatus?.plan_id === 'pro' ? 'bg-purple-600 text-white shadow-xl shadow-purple-600/30' : 'bg-white/10 text-gray-300'}`}>
                                                <Crown className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-2xl font-black text-white">
                                                    {billingStatus?.plan_id === 'pro' ? 'Pro Member' : 'Free Explorer'}
                                                </p>
                                                <p className="text-sm text-gray-500 font-medium">
                                                    {billingStatus?.plan_id === 'pro' ? 'Priority support & full reports' : 'Basic conversion scanning'}
                                                </p>
                                            </div>
                                        </div>
                                        {billingStatus?.current_period_end && (
                                            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Renewal Date</span>
                                                <span className="text-sm font-bold text-white">
                                                    {new Date(billingStatus.current_period_end).toLocaleDateString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl flex flex-col justify-center items-center text-center">
                                        <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center mb-4 text-gray-400">
                                            <ShieldCheck className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-xl font-black mb-2">Secure Payments</h3>
                                        <p className="text-gray-500 text-sm font-medium mb-6">Our payments are processed by Stripe, ensuring bank-level security for all transactions.</p>
                                        <p className="text-[10px] font-bold text-purple-500 uppercase tracking-widest">Compliance Guaranteed</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-xl font-bold flex items-center space-x-2">
                                        <Clock className="w-5 h-5 text-gray-500" />
                                        <span>Invoice History</span>
                                    </h3>
                                    <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                                        {billingHistory.length > 0 ? (
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-white/5">
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Date</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Amount</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                                                        <th className="px-8 py-5 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Invoice</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {billingHistory.map((invoice, i) => (
                                                        <tr key={invoice.id} className="hover:bg-white/5 border-b border-white/5 transition-colors group">
                                                            <td className="px-8 py-5">
                                                                <span className="font-bold text-sm text-gray-300">
                                                                    {new Date(invoice.date).toLocaleDateString()}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-5">
                                                                <span className="font-bold text-base text-white">
                                                                    ${invoice.amount.toFixed(2)} {invoice.currency.toUpperCase()}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-5">
                                                                <span className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                                    {invoice.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-5 text-right">
                                                                <a
                                                                    href={invoice.pdf_url}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="p-3 bg-white/5 hover:bg-white/10 text-white rounded-xl inline-flex transition-colors border border-white/5"
                                                                >
                                                                    <Download className="w-4 h-4" />
                                                                </a>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        ) : (
                                            <div className="p-20 text-center">
                                                <AlertCircle className="w-10 h-10 text-gray-700 mx-auto mb-4" />
                                                <p className="text-gray-500 font-medium capitalize">No payments recorded yet.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === "settings" && (
                            <motion.div
                                key="settings"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="max-w-3xl mx-auto space-y-10"
                            >
                                <div className="mb-8">
                                    <h2 className="text-3xl font-black text-white">Account Settings</h2>
                                    <p className="text-gray-500 font-medium">Update your profile and manage account security.</p>
                                </div>

                                <form onSubmit={handleUpdateProfile} className="space-y-6">
                                    <div className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl" />

                                        <div className="space-y-8">
                                            <div className="flex items-center space-x-6">
                                                <div className="relative group cursor-pointer">
                                                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-purple-600/20 group-hover:scale-[1.02] transition-transform">
                                                        {(fullName || user.email)[0].toUpperCase()}
                                                    </div>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg mb-1">{user.full_name || 'Set your name'}</h3>
                                                    <p className="text-xs text-gray-500 font-medium mb-3">Professional Tier • Member since Feb 2026</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center">
                                                        <User className="w-3 h-3 mr-2" /> Full Name
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={fullName}
                                                        onChange={(e) => setFullName(e.target.value)}
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium placeholder:text-gray-700"
                                                        placeholder="Enter your full name"
                                                    />
                                                </div>

                                                <div className="space-y-2 opacity-50 cursor-not-allowed">
                                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center">
                                                        <Mail className="w-3 h-3 mr-2" /> Email Address
                                                    </label>
                                                    <input
                                                        disabled
                                                        type="email"
                                                        value={user.email}
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-gray-400 font-medium"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="submit"
                                            disabled={isSavingSettings}
                                            className="px-10 py-4 bg-white text-black font-black rounded-2xl hover:bg-gray-100 transition-all disabled:opacity-50 flex items-center shadow-2xl"
                                        >
                                            {isSavingSettings ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Save Changes"}
                                        </button>
                                    </div>
                                </form>

                                <div className="p-8 rounded-[2rem] border border-red-500/20 bg-red-500/5 mt-12 group transition-colors hover:bg-red-500/10">
                                    <h4 className="text-red-400 font-bold mb-2 flex items-center">
                                        <AlertCircle className="w-4 h-4 mr-2" /> Danger Zone
                                    </h4>
                                    <p className="text-red-400/60 text-sm font-medium mb-6">Once you delete your account, there is no going back. Please be certain.</p>
                                    <button className="px-6 py-3 border border-red-500/20 text-red-500 font-bold rounded-xl text-xs hover:bg-red-500/20 transition-all">
                                        Delete Account
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>

            {/* Report Detail Modal */}
            <AnimatePresence>
                {showReportModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
                    >
                        {/* Overlay */}
                        <div
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                            onClick={() => setShowReportModal(false)}
                        />

                        {/* Modal Content */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-4xl max-h-[90vh] bg-[#0A0A0A] border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                                <div>
                                    <h3 className="text-2xl font-black text-white flex items-center">
                                        <TrendingUp className="w-6 h-6 mr-3 text-purple-500" />
                                        Audit Report Detail
                                    </h3>
                                    <p className="text-gray-500 text-sm font-medium">Full conversion breakdown for assessment #{selectedReport?.assessment_id || '...'}</p>
                                </div>
                                <button
                                    onClick={() => setShowReportModal(false)}
                                    className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                                {isReportLoading ? (
                                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                        <Loader2 className="w-12 h-12 animate-spin text-purple-500" />
                                        <p className="text-gray-400 font-bold animate-pulse">Generating your deep-dive report...</p>
                                    </div>
                                ) : selectedReport ? (
                                    <div className="space-y-10">
                                        {/* Summary Header */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 text-center">
                                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Overall Score</p>
                                                <p className="text-4xl font-black text-white">{selectedReport.overall_score}%</p>
                                            </div>
                                            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 text-center">
                                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Risk Status</p>
                                                <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${selectedReport.risk_assessment.level === 'High Risk' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                                    {selectedReport.risk_assessment.level}
                                                </span>
                                            </div>
                                            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 text-center">
                                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Audit Date</p>
                                                <p className="text-base font-bold text-gray-300">
                                                    {new Date(selectedReport.generated_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Score breakdown bar */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between px-2">
                                                <h4 className="font-bold text-lg">Performance Benchmark</h4>
                                                <span className="text-purple-400 font-black">Top 5% in your niche</span>
                                            </div>
                                            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden p-1">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${selectedReport.overall_score}%` }}
                                                    className="h-full rounded-full bg-gradient-to-r from-purple-600 via-blue-500 to-emerald-400 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                                                />
                                            </div>
                                        </div>

                                        {/* Detailed Metrics */}
                                        <div className="space-y-6">
                                            <h4 className="font-bold text-xl flex items-center">
                                                <ShieldCheck className="w-6 h-6 mr-3 text-emerald-500" />
                                                15 Point Analysis
                                            </h4>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {selectedReport.detailed_metrics.map((metric: any, idx: number) => (
                                                    <div key={idx} className="p-5 rounded-2xl bg-white/2 border border-white/5 hover:bg-white/5 transition-all group">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center space-x-3">
                                                                <span className="text-[10px] font-black w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-white transition-colors">
                                                                    {metric.question_id}
                                                                </span>
                                                                <span className="font-bold text-gray-300">Metric Calculation</span>
                                                            </div>
                                                            <span className={`text-sm font-black ${metric.score > 3 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                                                {metric.score}/5
                                                            </span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-3">
                                                            <div
                                                                className={`h-full rounded-full ${metric.score > 3 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                                                style={{ width: `${(metric.score / 5) * 100}%` }}
                                                            />
                                                        </div>
                                                        <p className="text-xs text-gray-500 font-medium leading-relaxed">
                                                            {metric.advice}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* ROI Estimation */}
                                        <div className="p-8 rounded-[2rem] bg-gradient-to-br from-purple-600/10 to-blue-600/10 border border-purple-500/20 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-8">
                                                <TrendingUp className="w-24 h-24 text-purple-500/10" />
                                            </div>
                                            <div className="relative z-10">
                                                <h4 className="text-xl font-black text-white mb-2">Estimated Opportunity</h4>
                                                <p className="text-gray-400 text-sm font-medium mb-6 max-w-lg">
                                                    By addressing the top 3 priorities, your business could see an estimated
                                                    <span className="text-white font-bold"> +24% increase </span>
                                                    in inbound lead conversion over the next quarter.
                                                </p>
                                                <div className="flex space-x-4">
                                                    <button
                                                        onClick={handleExportPDF}
                                                        className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center"
                                                    >
                                                        <Download className="w-4 h-4 mr-2" />
                                                        Export PDF
                                                    </button>
                                                    <button
                                                        onClick={handleShareAudit}
                                                        className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 transition-all text-sm flex items-center"
                                                    >
                                                        {isCopied ? (
                                                            <>
                                                                <Check className="w-4 h-4 mr-2 text-emerald-400" />
                                                                Copied!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="w-4 h-4 mr-2" />
                                                                Share Audit
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
