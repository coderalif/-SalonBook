'use client';

// ========================================================
// Authentication Context & Provider
// ========================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/api';

export interface User {
    id: string;
    _id?: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
    role: 'customer' | 'admin';
    isBlocked: boolean;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    isAdmin: boolean;
    isCustomer: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string, image?: string) => Promise<boolean>;
    googleLogin: (accessToken: string) => Promise<boolean>;
    logout: () => void;
    updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const router = useRouter();

    const clearSession = useCallback(() => {
        setUser(null);
        setToken(null);
        if (typeof window !== 'undefined') {
            localStorage.removeItem('salonbook_token');
            localStorage.removeItem('salonbook_user');
        }
    }, []);

    // লগআউট ফাংশন
    const logout = useCallback(() => {
        clearSession();
        toast.success('আপনি সফলভাবে লগআউট করেছেন।');
        router.push('/signin');
    }, [clearSession, router]);

    // পেজ রিলোড করার পরও লগইন স্টেট ধরে রাখা (Persist Auth)
    useEffect(() => {
        let active = true;
        const initAuth = async () => {
            const storedToken = localStorage.getItem('salonbook_token');
            const storedUser = localStorage.getItem('salonbook_user');

            if (storedToken && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser) as User;
                    if (active) {
                        setToken(storedToken);
                        setUser(parsedUser);
                    }

                    const res = await apiFetch<User>('/auth/me');
                    if (!active) return;

                    if (res.success && res.user) {
                        setUser(res.user as User);
                        localStorage.setItem('salonbook_user', JSON.stringify(res.user));
                        if ((res.user as User).isBlocked) {
                            clearSession();
                            toast.error('আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে!');
                            router.push('/signin');
                        }
                    } else if (res.status === 401 || (res.message && res.message.includes('স্থগিত'))) {
                        clearSession();
                        if (res.message && res.message.includes('স্থগিত')) {
                            toast.error('আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে!');
                        }
                    }
                } catch (err) {
                    console.error('Failed to parse stored user:', err);
                    clearSession();
                }
            }

            if (active) {
                setLoading(false);
            }
        };

        void initAuth();
        return () => {
            active = false;
        };
    }, [clearSession, router]);

    // ১. সাধারণ ইমেইল ও পাসওয়ার্ড দিয়ে লগইন
    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            setLoading(true);
            const res = await apiFetch('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            if (res.success && res.token && res.user) {
                const loggedInUser = res.user as User;
                setToken(res.token);
                setUser(loggedInUser);
                localStorage.setItem('salonbook_token', res.token);
                localStorage.setItem('salonbook_user', JSON.stringify(loggedInUser));

                toast.success('স্বাগতম! আপনি সফলভাবে লগইন করেছেন।');

                const redirectParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
                const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;

                if (safeRedirect && loggedInUser.role === 'customer') {
                    router.push(safeRedirect);
                } else if (loggedInUser.role === 'admin') {
                    router.push('/dashboard/admin');
                } else {
                    router.push('/dashboard/customer');
                }
                return true;
            }
            toast.error(res.message || 'ভুল ইমেইল বা পাসওয়ার্ড!');
            return false;
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'লগইন করতে ব্যর্থ হয়েছে!');
            return false;
        } finally {
            setLoading(false);
        }
    };

    // ২. নতুন কাস্টমার রেজিস্ট্রেশন (সাইনআপ)
    const register = async (name: string, email: string, password: string, image?: string): Promise<boolean> => {
        try {
            setLoading(true);
            const res = await apiFetch('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, image }),
            });

            if (res.success && res.token && res.user) {
                const registeredUser = res.user as User;
                setToken(res.token);
                setUser(registeredUser);
                localStorage.setItem('salonbook_token', res.token);
                localStorage.setItem('salonbook_user', JSON.stringify(registeredUser));

                toast.success('রেজিস্ট্রেশন সফল হয়েছে!');
                const redirectParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
                const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;
                router.push(safeRedirect || '/dashboard/customer');
                return true;
            }
            toast.error(res.message || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে!');
            return false;
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'সার্ভারে সমস্যা হয়েছে!');
            return false;
        } finally {
            setLoading(false);
        }
    };

    // ৩. গুগল লগইন / সাইনআপ (সার্ভার-সাইড টোকেন ভেরিফিকেশনসহ)
    const googleLogin = async (accessToken: string): Promise<boolean> => {
        try {
            setLoading(true);
            const res = await apiFetch('/auth/google', {
                method: 'POST',
                body: JSON.stringify({ accessToken }),
            });

            if (res.success && res.token && res.user) {
                const googleUser = res.user as User;
                setToken(res.token);
                setUser(googleUser);
                localStorage.setItem('salonbook_token', res.token);
                localStorage.setItem('salonbook_user', JSON.stringify(googleUser));

                toast.success('গুগল লগইন সফল হয়েছে!');
                const redirectParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('redirect') : null;
                const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;

                if (safeRedirect && googleUser.role === 'customer') {
                    router.push(safeRedirect);
                } else if (googleUser.role === 'admin') {
                    router.push('/dashboard/admin');
                } else {
                    router.push('/dashboard/customer');
                }
                return true;
            }
            toast.error(res.message || 'গুগল লগইন ব্যর্থ হয়েছে!');
            return false;
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'গুগল লগইন করতে সমস্যা হয়েছে!');
            return false;
        } finally {
            setLoading(false);
        }
    };

    // ৪. ইউজারের তথ্য আপডেট
    const updateUser = (updatedUser: Partial<User>) => {
        if (user) {
            const newUser = { ...user, ...updatedUser };
            setUser(newUser);
            localStorage.setItem('salonbook_user', JSON.stringify(newUser));
        }
    };

    const isAdmin = user?.role === 'admin';
    const isCustomer = user?.role === 'customer';

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAdmin,
                isCustomer,
                login,
                register,
                googleLogin,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
