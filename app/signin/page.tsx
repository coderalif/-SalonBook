'use client';

// ========================================================
// Sign In Page (লগইন পেইজ)
// ========================================================

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import { requestGoogleLogin } from '@/lib/googleAuth';
import toast from 'react-hot-toast';

export default function SignInPage() {
    const { login, googleLogin, loading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    // ফর্ম সাবমিট হ্যান্ডলার
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        await login(email, password);
        setIsSubmitting(false);
    };

    // সরাসরি অফিশিয়াল গুগল পপআপ দিয়ে লগইন
    const handleGoogleSignInClick = async () => {
        try {
            setIsGoogleLoading(true);
            const profile = await requestGoogleLogin();
            await googleLogin(profile.accessToken);
        } catch (error: unknown) {
            console.error('Google Sign-In Error:', error);
            const message = error instanceof Error ? error.message : '';
            if (message && !message.includes('closed') && !message.includes('cancelled')) {
                toast.error(message || 'গুগল দিয়ে লগইন করা সম্ভব হয়নি।');
            }
        } finally {
            setIsGoogleLoading(false);
        }
    };

    // ডেমো ক্রেডেনশিয়াল ফিল করার হেল্পার
    const fillDemoCredentials = (role: 'admin' | 'customer') => {
        if (role === 'admin') {
            setEmail('admin@salonbook.com');
            setPassword('Admin@123');
        } else {
            setEmail('customer@example.com');
            setPassword('Customer@123');
        }
    };

    return (
        <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl shadow-rose-100/50 border border-rose-100">
                
                {/* হেডার */}
                <div className="text-center space-y-2">
                    <div className="inline-flex p-3 rounded-2xl bg-rose-50 text-rose-600 mb-1">
                        <Sparkles className="w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        Welcome Back
                    </h2>
                    <p className="text-sm text-gray-500">
                        Sign in to manage your appointments and beauty treatments
                    </p>
                </div>

                {/* ফর্ম */}
                <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                            Email Address
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                <Mail className="w-5 h-5" />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all bg-gray-50/50 hover:bg-white"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                Password
                            </label>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                                <Lock className="w-5 h-5" />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="block w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all bg-gray-50/50 hover:bg-white"
                            />
                        </div>
                    </div>

                    {/* সাবমিট বাটন */}
                    <button
                        type="submit"
                        disabled={isSubmitting || loading || isGoogleLoading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 shadow-md hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" /> Signing In...
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4" /> Sign In
                            </>
                        )}
                    </button>

                    {/* সোশ্যাল লগইন ডিভাইডার */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-3 text-gray-400 font-medium">Or continue with</span>
                        </div>
                    </div>

                    {/* অফিশিয়াল গুগল লগইন বাটন */}
                    <button
                        type="button"
                        onClick={handleGoogleSignInClick}
                        disabled={isSubmitting || isGoogleLoading}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isGoogleLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin text-rose-600" />
                                Connecting to Google...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                    />
                                </svg>
                                Sign In with Google
                            </>
                        )}
                    </button>
                </form>

                {/* ডেমো ক্রেডেনশিয়াল ফিল হেল্পার */}
                <div className="pt-4 border-t border-gray-100 text-center">
                    <p className="text-xs text-gray-500 mb-2">Quick Evaluation Demo Credentials:</p>
                    <div className="flex justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => fillDemoCredentials('admin')}
                            className="px-3 py-1.5 rounded-lg text-xs bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                        >
                            Fill Admin
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemoCredentials('customer')}
                            className="px-3 py-1.5 rounded-lg text-xs bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                            Fill Customer
                        </button>
                    </div>
                </div>

                {/* সাইনআপ লিঙ্ক */}
                <div className="text-center text-sm text-gray-600">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup" className="font-semibold text-rose-600 hover:text-rose-700 hover:underline">
                        Sign up for free
                    </Link>
                </div>
            </div>
        </div>
    );
}
