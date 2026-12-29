'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, Printer, X, ShieldCheck, Calendar, Clock, Receipt } from 'lucide-react';

export interface ReceiptData {
    serviceName: string;
    category?: string;
    appointmentDate: string;
    timeSlot: string;
    amount: number;
    currency?: string;
    stripeSessionId?: string;
    paidAt?: string;
}

interface PaymentReceiptModalProps {
    receipt: ReceiptData | null;
    onClose: () => void;
}

export default function PaymentReceiptModal({ receipt, onClose }: PaymentReceiptModalProps) {
    useEffect(() => {
        if (!receipt) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [receipt, onClose]);

    if (!receipt) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-dialog-title"
        >
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl border border-gray-100">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Receipt className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 id="receipt-dialog-title" className="text-lg font-bold text-gray-900">
                                Official Payment Receipt
                            </h3>
                            <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" /> Stripe Verified
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close receipt"
                        className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="bg-slate-50/80 rounded-2xl p-5 border border-gray-100 space-y-3 text-sm">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/70">
                        <span className="font-bold text-gray-900">{receipt.serviceName}</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> PAID
                        </span>
                    </div>

                    {receipt.category && (
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Category</span>
                            <span className="font-medium text-gray-800">{receipt.category}</span>
                        </div>
                    )}

                    <div className="flex justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Appointment Date</span>
                        <span className="font-semibold text-gray-800">{receipt.appointmentDate}</span>
                    </div>

                    <div className="flex justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Time Slot</span>
                        <span className="font-semibold text-gray-800">{receipt.timeSlot}</span>
                    </div>

                    {receipt.stripeSessionId && (
                        <div className="flex justify-between items-center text-xs text-gray-500 gap-2">
                            <span>Stripe Reference</span>
                            <code className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border text-gray-700 truncate max-w-[190px]">
                                {receipt.stripeSessionId}
                            </code>
                        </div>
                    )}

                    {receipt.paidAt && (
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Settled At</span>
                            <span className="font-medium text-gray-700">
                                {new Date(receipt.paidAt).toLocaleString()}
                            </span>
                        </div>
                    )}

                    <div className="flex justify-between items-center pt-3 border-t border-gray-200/80 text-base font-extrabold text-gray-900">
                        <span>Total Paid</span>
                        <span className="text-emerald-600">
                            ${receipt.amount} {(receipt.currency || 'USD').toUpperCase()}
                        </span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition-colors min-h-[44px]"
                    >
                        <Printer className="w-4 h-4" /> Print Receipt
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 min-h-[44px]"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
