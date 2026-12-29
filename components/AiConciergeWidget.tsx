'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Sparkles, X, Send, Loader2, ArrowRight, Bot, Clock } from 'lucide-react';

interface RecommendedService {
    _id: string;
    serviceName: string;
    category: string;
    price: number;
    duration: number;
    image?: string;
}

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    services?: RecommendedService[];
    poweredBy?: string;
}

const STARTER_PROMPTS = [
    'Relaxing spa under $85',
    'Frizzy hair repair treatment',
    'Quick haircut or grooming',
    'How does booking & payment work?',
];

let msgCounter = 0;
const nextMessageId = (prefix: string): string => {
    msgCounter += 1;
    return `${prefix}_${msgCounter}`;
};

export default function AiConciergeWidget() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            text: 'Hi! I am SalonBook AI Concierge. Tell me your hair, skin, or relaxation goal and budget, and I will match you with the best active salon treatments.',
        },
    ]);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open]);

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages, open]);

    const sendMessage = async (text: string) => {
        const clean = text.trim();
        if (!clean || sending) return;

        const userMsg: ChatMessage = {
            id: nextMessageId('u'),
            role: 'user',
            text: clean,
        };

        const history = messages.slice(-4).map((m) => ({ role: m.role, text: m.text }));
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setSending(true);

        try {
            const res = await apiFetch('/ai/concierge', {
                method: 'POST',
                body: JSON.stringify({ message: clean, history }),
            });

            if (res.success && typeof res.reply === 'string') {
                const assistantMsg: ChatMessage = {
                    id: nextMessageId('a'),
                    role: 'assistant',
                    text: res.reply,
                    services: Array.isArray(res.recommendedServices)
                        ? (res.recommendedServices as RecommendedService[])
                        : [],
                    poweredBy: typeof res.poweredBy === 'string' ? res.poweredBy : undefined,
                };
                setMessages((prev) => [...prev, assistantMsg]);
            } else {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: nextMessageId('err'),
                        role: 'assistant',
                        text: res.message || 'Sorry, I could not reach the salon assistant right now. Please try again.',
                    },
                ]);
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    id: nextMessageId('err'),
                    role: 'assistant',
                    text: 'Network error while reaching SalonBook AI. Please try again shortly.',
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    return (
        <>
            {!open && (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Open SalonBook AI Concierge"
                    className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold text-sm shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer min-h-[48px]"
                >
                    <Sparkles className="w-5 h-5" />
                    <span className="hidden sm:inline">AI Beauty Concierge</span>
                </button>
            )}

            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="ai-concierge-title"
                    className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-50 bg-white rounded-3xl shadow-2xl border border-rose-100 flex flex-col max-h-[82vh] overflow-hidden"
                >
                    {/* হেডার */}
                    <div className="px-5 py-4 bg-gradient-to-r from-rose-600 to-amber-600 text-white flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 id="ai-concierge-title" className="text-sm font-bold leading-tight">
                                    SalonBook AI Concierge
                                </h3>
                                <p className="text-[11px] text-rose-100">
                                    Smart service matching & booking help
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close AI Concierge"
                            className="p-2 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* মেসেজ তালিকা */}
                    <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                            >
                                <div
                                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                                        msg.role === 'user'
                                            ? 'bg-rose-600 text-white rounded-br-sm'
                                            : 'bg-white text-gray-800 border border-gray-100 shadow-xs rounded-bl-sm'
                                    }`}
                                >
                                    {msg.text}
                                    {msg.poweredBy && (
                                        <span className="block mt-1.5 text-[10px] font-medium text-gray-400">
                                            {msg.poweredBy === 'gemini' ? 'Powered by Gemini AI' : 'Matched from live catalog'}
                                        </span>
                                    )}
                                </div>

                                {msg.services && msg.services.length > 0 && (
                                    <div className="mt-2 space-y-1.5 w-full max-w-[92%]">
                                        {msg.services.map((svc) => (
                                            <Link
                                                key={svc._id}
                                                href={`/services/${svc._id}`}
                                                onClick={() => setOpen(false)}
                                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-rose-100 hover:border-rose-300 hover:shadow-sm transition-all"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-gray-900 truncate">
                                                        {svc.serviceName}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 flex items-center gap-2">
                                                        <span>${svc.price}</span>
                                                        <span className="flex items-center gap-0.5">
                                                            <Clock className="w-3 h-3" /> {svc.duration}m
                                                        </span>
                                                    </p>
                                                </div>
                                                <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-0.5 shrink-0">
                                                    Book <ArrowRight className="w-3 h-3" />
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        {sending && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 px-2">
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                                <span>Finding best treatments...</span>
                            </div>
                        )}
                    </div>

                    {/* দ্রুত প্রম্পট চিপ */}
                    {messages.length <= 2 && (
                        <div className="px-4 py-2 bg-white border-t border-gray-100 flex flex-wrap gap-1.5">
                            {STARTER_PROMPTS.map((prompt) => (
                                <button
                                    key={prompt}
                                    type="button"
                                    onClick={() => void sendMessage(prompt)}
                                    disabled={sending}
                                    className="text-[11px] px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* ইনপুট ফর্ম */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void sendMessage(input);
                        }}
                        className="p-3 bg-white border-t border-gray-100 flex items-center gap-2"
                    >
                        <input
                            type="text"
                            aria-label="Ask SalonBook AI Concierge"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask for a service or budget..."
                            maxLength={400}
                            className="flex-1 px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 min-h-[42px]"
                        />
                        <button
                            type="submit"
                            disabled={sending || !input.trim()}
                            aria-label="Send message"
                            className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition-colors cursor-pointer min-w-[42px] min-h-[42px] flex items-center justify-center"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}
