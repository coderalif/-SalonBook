// ========================================================
// Developer Showcase Section (Portfolio & Fiverr Case Study)
// ========================================================

import React from 'react';
import { ExternalLink, Code2, Globe, Briefcase, Sparkles, CheckCircle2 } from 'lucide-react';

const TECH_HIGHLIGHTS = [
    'Next.js 16 (App Router)',
    'TypeScript',
    'Express.js & Node.js',
    'MongoDB & Mongoose',
    'Stripe Checkout & Webhooks',
    'Google Gemini AI',
];

export default function DeveloperShowcase() {
    return (
        <section
            aria-labelledby="developer-showcase-heading"
            className="py-16 bg-gradient-to-b from-white to-slate-50 border-t border-gray-100"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-gray-950 text-white p-8 sm:p-12 shadow-2xl border border-gray-800">
                    {/* সফট অ্যাম্বিয়েন্ট গ্লো */}
                    <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-rose-600/20 blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        {/* বাম অংশ: ডেভেলপার পরিচিতি ও প্রজেক্ট হাইলাইট */}
                        <div className="lg:col-span-7 space-y-5">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-wider">
                                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                Full-Stack Production Case Study
                            </div>

                            <div className="space-y-2">
                                <h2
                                    id="developer-showcase-heading"
                                    className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
                                >
                                    Engineered by{' '}
                                    <span className="bg-gradient-to-r from-rose-400 to-amber-400 bg-clip-text text-transparent">
                                        Alif (coderalif)
                                    </span>
                                </h2>
                                <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                                    Full-Stack Web &amp; AI Developer specializing in production-grade SaaS platforms, secure role-based architectures, Stripe payment pipelines, and Gemini AI integrations.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                                {TECH_HIGHLIGHTS.map((tech) => (
                                    <span
                                        key={tech}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-gray-200"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* ডান অংশ: পোর্টফোলিও, গিটহাব ও লিংকডইন লিংক */}
                        <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white font-extrabold text-lg shadow-md shrink-0">
                                    A
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">Alif &middot; Full-Stack Developer</p>
                                    <p className="text-xs text-gray-400">Available for custom SaaS &amp; AI builds</p>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <a
                                    href="https://alif-portfolio-two.vercel.app/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs sm:text-sm font-semibold shadow-md transition-all min-h-[44px]"
                                >
                                    <span className="inline-flex items-center gap-2">
                                        <Globe className="w-4 h-4" /> Visit Developer Portfolio
                                    </span>
                                    <ExternalLink className="w-4 h-4 opacity-80" />
                                </a>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <a
                                        href="https://github.com/coderalif"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-gray-100 text-xs font-semibold transition-colors min-h-[44px]"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <Code2 className="w-4 h-4 text-amber-400" /> GitHub
                                        </span>
                                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                                    </a>

                                    <a
                                        href="https://www.linkedin.com/in/alif26/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-gray-100 text-xs font-semibold transition-colors min-h-[44px]"
                                    >
                                        <span className="inline-flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-sky-400" /> LinkedIn
                                        </span>
                                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
