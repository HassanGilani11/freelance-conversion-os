"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, TrendingUp, ShieldAlert, BarChart3, Star, Zap, HelpCircle, Minus, Plus, ChevronRight, MessageSquare, Quote } from "lucide-react";
import { getCurrentUser } from "@/app/actions/auth";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FAQ_ITEMS = [
  {
    question: "How long does the audit take?",
    answer: "The initial assessment takes less than 2 minutes. You'll answer 15 targeted questions about your current business operations."
  },
  {
    question: "What metrics do you analyze?",
    answer: "We analyze 15 crucial metrics across three main categories: Outreach, Pricing Strategy, and Client Onboarding."
  },
  {
    question: "Is the initial audit really free?",
    answer: "Yes, the initial audit and your base conversion score are 100% free. Detailed action plans and historical tracking require a Pro account."
  },
  {
    question: "How often should I retake the audit?",
    answer: "We recommend retaking the audit monthly or after implementing a major change in your process to track your performance improvements."
  }
];

const TESTIMONIALS = [
  {
    name: "Alex Rivera",
    role: "Full-stack Developer",
    content: "Freelance OS helped me identify a massive leak in my onboarding process. My close rate jumped by 40% in just two weeks.",
    avatar: "AR"
  },
  {
    name: "Sarah Chen",
    role: "UI/UX Designer",
    content: "The action plans are incredibly specific. No vague advice—just clear steps to improve my pricing strategy.",
    avatar: "SC"
  },
  {
    name: "Marcus Thorne",
    role: "Marketing Consultant",
    content: "I finally have a predictable way to track my business growth. The Pro dashboard is worth every penny.",
    avatar: "MT"
  }
];

export default function Home() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    async function loadAuth() {
      const userData = await getCurrentUser();
      setUser(userData);
    }
    loadAuth();
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#0A0A0B] text-white font-sans selection:bg-blue-500/30">

      {/* Navigation */}
      <motion.header
        initial={{
          backgroundColor: "rgba(10, 10, 11, 0)",
          borderColor: "rgba(255, 255, 255, 0)",
          backdropFilter: "blur(0px)",
          width: "100%",
          maxWidth: "100%",
          top: "0px",
          borderRadius: "0px",
          height: "80px"
        }}
        animate={{
          backgroundColor: isScrolled ? "rgba(30, 30, 35, 0.7)" : "rgba(10, 10, 11, 0)",
          borderColor: isScrolled ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0)",
          backdropFilter: isScrolled ? "blur(16px)" : "blur(0px)",
          width: isScrolled ? "calc(100% - 2rem)" : "100%",
          maxWidth: isScrolled ? "1100px" : "100%",
          top: isScrolled ? "1rem" : "0px",
          borderRadius: isScrolled ? "100px" : "0px",
          height: isScrolled ? "64px" : "80px"
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between border z-50 fixed left-0 right-0 mx-auto px-6 lg:px-10"
        style={{ borderWidth: "1px" }}
      >
        <Link className="flex items-center justify-center font-bold text-xl tracking-tight text-white group" href="/">
          <div className="bg-blue-600 p-1.5 rounded-lg mr-3 group-hover:bg-blue-500 transition-colors">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="hidden sm:inline-block">Freelance</span>
          <span className="sm:hidden">FL</span>
          <span className="text-gray-400 font-medium">OS</span>
        </Link>
        <nav className="flex gap-4 sm:gap-8 items-center">
          <Link className="text-sm font-medium text-gray-300 hover:text-white transition-colors" href="#features">
            Features
          </Link>
          <Link className="text-sm font-medium text-gray-300 hover:text-white transition-colors" href="#pricing">
            Pricing
          </Link>
          <div className="h-5 w-px bg-white/10 hidden sm:block"></div>
          {user ? (
            <Link className="hidden sm:inline-block text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors pb-0.5 border-b border-transparent hover:border-blue-400" href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <Link className="hidden sm:inline-block text-sm font-medium text-gray-300 hover:text-white transition-colors pb-0.5 border-b border-transparent hover:border-white" href="/login">
              Sign In
            </Link>
          )}
          <Link href={user ? "/dashboard" : "/assessment"} className="flex items-center text-sm font-semibold bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors shadow-sm">
            {user ? "View Stats" : "Get Audit"} <ArrowRight className="w-4 h-4 ml-1 hidden sm:block" />
          </Link>
        </nav>
      </motion.header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full pt-32 pb-20 md:pt-40 md:pb-32 lg:pt-48 lg:pb-40 overflow-hidden relative">

          {/* Ambient Glow Effects */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
            <div className="absolute top-[-20%] left-[20%] w-[500px] h-[500px] rounded-full blur-[120px] bg-blue-600/20 mix-blend-screen"></div>
            <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[150px] bg-purple-600/20 mix-blend-screen"></div>

            {/* Grid Pattern overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          </div>

          <div className="container relative z-10 px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-10 text-center">

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium backdrop-blur-sm text-gray-300"
              >
                <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                Stop guessing. Start converting.
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
                className="space-y-6 max-w-4xl"
              >
                <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl leading-[1.1]">
                  Audit your freelance business in <br className="hidden md:block" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
                    2 minutes.
                  </span>
                </h1>

                <p className="mx-auto max-w-[700px] text-gray-400 md:text-xl leading-relaxed mt-6">
                  Answer 15 targeted questions and instantly discover exactly why you're losing high-ticket clients
                  and the precise steps to double your conversion rate.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="w-full max-w-md space-y-4 pt-4"
              >
                <Link
                  href="/assessment"
                  className="w-full group flex items-center justify-center bg-white hover:bg-gray-100 text-black font-semibold py-4 px-8 rounded-full transition-all text-lg shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-15px_rgba(255,255,255,0.5)]"
                >
                  Start Free Assessment
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center z-10">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      </div>
                    ))}
                  </div>
                  <span>Trusted by 2,000+ freelancers</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-24 md:py-32 bg-[#050505] border-t border-white/5 relative">
          <div className="container px-4 md:px-6 mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-20"
            >
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl text-white">The blueprint for predictable income</h2>
              <p className="max-w-[800px] text-gray-400 text-lg md:text-xl leading-relaxed">
                A simple, three-step framework to transition from erratic freelance stress to closing confident, high-ticket retainers.
              </p>
            </motion.div>

            <div className="mx-auto grid max-w-6xl items-stretch gap-8 lg:grid-cols-3">

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="group flex flex-col space-y-5 p-8 bg-white/[0.02] border border-white/5 hover:border-blue-500/30 rounded-3xl transition-colors duration-300 relative overflow-hidden h-full"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400 shrink-0">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div className="flex flex-col flex-1 pb-4">
                  <h3 className="text-2xl font-semibold text-white mb-3">1. Take the Audit</h3>
                  <p className="text-gray-400 leading-relaxed text-base">
                    Rate your current operations across 15 crucial metrics spanning outreach, pricing strategy, and client onboarding flows.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="group flex flex-col space-y-5 p-8 bg-white/[0.02] border border-white/5 hover:border-orange-500/30 rounded-3xl transition-colors duration-300 relative overflow-hidden h-full"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 text-orange-400 shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="flex flex-col flex-1 pb-4">
                  <h3 className="text-2xl font-semibold text-white mb-3">2. Identify the Leaks</h3>
                  <p className="text-gray-400 leading-relaxed text-base">
                    Our proprietary algorithm instantly highlights the hidden bottlenecks killing your close rates and driving clients away.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="group flex flex-col space-y-5 p-8 bg-white/[0.02] border border-white/5 hover:border-green-500/30 rounded-3xl transition-colors duration-300 relative overflow-hidden h-full"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 text-green-400 shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="flex flex-col flex-1 pb-4">
                  <h3 className="text-2xl font-semibold text-white mb-3">3. Implement Fixes</h3>
                  <p className="text-gray-400 leading-relaxed text-base">
                    Get a prioritized, step-by-step action plan to patch the leaks and start closing better clients this week.
                  </p>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="w-full py-24 bg-[#0A0A0B] relative">
          <div className="container px-4 md:px-6 mx-auto relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl text-white mb-4">Loved by top freelancers</h2>
              <p className="text-gray-400 text-lg">See how OS. is transforming businesses globally.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 border border-white/10 p-8 rounded-[2rem] backdrop-blur-md relative group"
                >
                  <Quote className="absolute top-6 right-8 w-10 h-10 text-white/5 group-hover:text-blue-500/10 transition-colors" />
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-white">{t.name}</div>
                      <div className="text-sm text-gray-500">{t.role}</div>
                    </div>
                  </div>
                  <p className="text-gray-300 italic leading-relaxed">"{t.content}"</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="w-full py-24 md:py-32 bg-[#050505] relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>

          <div className="container px-4 md:px-6 mx-auto relative z-10">
            <div className="text-center mb-20">
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl text-white mb-4">Simple, transparent pricing</h2>
              <p className="text-gray-400 text-lg">Everything you need to scale your freelance income.</p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Free Plan */}
              <div className="bg-white/5 border border-white/10 p-10 rounded-[2.5rem] backdrop-blur-md">
                <h3 className="text-2xl font-bold mb-2">Free</h3>
                <p className="text-gray-500 mb-6">Basic conversion audit</p>
                <div className="text-4xl font-black mb-8">$0<span className="text-lg text-gray-500 font-medium ml-2">/mo</span></div>
                <ul className="space-y-4 mb-10">
                  <li className="flex items-center text-gray-300 text-sm"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-3" /> Initial 15-Metric Audit</li>
                  <li className="flex items-center text-gray-300 text-sm"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-3" /> Base Conversion Score</li>
                  <li className="flex items-center text-gray-300 text-sm"><CheckCircle2 className="w-4 h-4 text-emerald-500 mr-3" /> General Recommendations</li>
                </ul>
                <Link href="/assessment" className="block w-full text-center py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all">
                  Get Started
                </Link>
              </div>

              {/* Pro Plan */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-10 rounded-[2.5rem] shadow-2xl shadow-blue-500/20 relative">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-white text-blue-600 text-xs font-bold rounded-full uppercase tracking-widest">Recommended</div>
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <p className="text-white/60 mb-6">Full optimization engine</p>
                <div className="text-4xl font-black mb-8">$49<span className="text-lg text-white/50 font-medium ml-2">/mo</span></div>
                <ul className="space-y-4 mb-10">
                  <li className="flex items-center text-white text-sm"><CheckCircle2 className="w-4 h-4 text-white mr-3" /> Detailed Metric Breakdown</li>
                  <li className="flex items-center text-white text-sm"><CheckCircle2 className="w-4 h-4 text-white mr-3" /> Personalized Action Plans</li>
                  <li className="flex items-center text-white text-sm"><CheckCircle2 className="w-4 h-4 text-white mr-3" /> Historical Data Tracking</li>
                  <li className="flex items-center text-white text-sm"><CheckCircle2 className="w-4 h-4 text-white mr-3" /> Direct Benchmarking</li>
                </ul>
                <Link href="/register" className="block w-full text-center py-4 rounded-2xl bg-white text-blue-600 hover:bg-gray-100 font-bold transition-all active:scale-[0.98]">
                  Start Pro Trial
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="w-full py-24 bg-[#0A0A0B]">
          <div className="container px-4 md:px-6 mx-auto max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl text-white mb-4">Frequently Asked Questions</h2>
              <p className="text-gray-400 text-lg">Clear answers to your common queries.</p>
            </div>
            <div className="space-y-4">
              {FAQ_ITEMS.map((item, i) => (
                <div key={i} className="border border-white/10 rounded-3xl overflow-hidden bg-white/5">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors"
                  >
                    <span className="font-bold text-lg">{item.question}</span>
                    {openFaq === i ? <Minus className="w-5 h-5 text-blue-500" /> : <Plus className="w-5 h-5 text-gray-500" />}
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-6 pt-6 text-gray-400 border-t border-white/5 leading-relaxed">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="w-full py-24 md:py-32 bg-blue-600 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] border-[40px] border-white rounded-full"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] border-[20px] border-white rounded-full"></div>
          </div>
          <div className="container px-4 md:px-6 mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8">Stop leaving money<br />on the table.</h2>
            <p className="text-blue-100 text-xl md:text-2xl mb-12 max-w-2xl mx-auto">Join 2,000+ freelancers reaching predictable income with Freelance Conversion OS.</p>
            <Link href="/assessment" className="inline-flex items-center justify-center px-10 py-5 bg-white text-blue-600 font-black text-xl rounded-full hover:bg-gray-100 transition-all shadow-2xl active:scale-[0.98]">
              Take Free Audit <ArrowRight className="ml-3 w-6 h-6" />
            </Link>
          </div>
        </section>

      </main>

      <footer className="w-full py-12 border-t border-white/10 bg-[#0A0A0B]">
        <div className="container flex flex-col md:flex-row justify-between items-center px-6 mx-auto">
          <Link href="/" className="flex items-center justify-center font-bold text-lg tracking-tight text-white mb-4 md:mb-0 group">
            <div className="bg-blue-600 p-1 rounded-md mr-2 group-hover:bg-blue-500 transition-colors">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            Freelance<span className="text-gray-400 font-medium">OS</span>
          </Link>

          <p className="text-sm text-gray-500">
            © 2026 Freelance Conversion OS. All rights reserved.
          </p>

          <nav className="flex gap-6 mt-4 md:mt-0">
            <Link className="text-sm hover:text-white text-gray-500 transition-colors" href="#">
              Terms
            </Link>
            <Link className="text-sm hover:text-white text-gray-500 transition-colors" href="#">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
