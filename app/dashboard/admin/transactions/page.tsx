'use client';

// ========================================================
// Admin Transactions Page (Stripe পেমেন্ট হিস্ট্রি, ফিল্টার ও Safe CSV এক্সপোর্ট)
// ========================================================

import React, { useState, useEffect, useMemo } from 'react';
import { apiFetch } from '@/lib/api';
import {
    Receipt,
    CheckCircle,
    XCircle,
    DollarSign,
    Loader2,
    Lock,
    Search,
    Download
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TransactionItem {
    _id: string;
    appointmentId: {
        _id: string;
        appointmentDate: string;
        timeSlot: string;
        serviceId?: {
            serviceName: string;
            category: string;
        };
    } | null;
    customerId: {
        _id: string;
        name: string;
        email: string;
        image?: string;
    } | null;
    amount: number;
    currency: string;
    stripeSessionId: string;
    status: 'paid' | 'failed';
    createdAt: string;
}

// CSV Formula Injection প্রতিরোধী এস্কেপ হেল্পার
const escapeCsvCell = (value: unknown): string => {
    const raw = String(value ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${neutralized.replace(/"/g, '""')}"`;
};

export default function AdminTransactionsPage() {
    const [transactions, setTransactions] = useState<TransactionItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'failed'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        let active = true;
        apiFetch('/payments/transactions')
            .then((res) => {
                if (active && res.success && res.transactions) {
                    setTransactions(res.transactions as TransactionItem[]);
                }
            })
            .catch((error) => {
                console.error('Failed to load transactions:', error);
                if (active) toast.error('Failed to load transaction audit records');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const filteredTransactions = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return transactions.filter((tx) => {
            if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
            if (!q) return true;
            const text = `${tx.customerId?.name || ''} ${tx.customerId?.email || ''} ${tx.appointmentId?.serviceId?.serviceName || ''} ${tx.stripeSessionId || ''}`.toLowerCase();
            return text.includes(q);
        });
    }, [transactions, statusFilter, searchQuery]);

    const totalRevenue = useMemo(
        () => transactions.filter((t) => t.status === 'paid').reduce((sum, t) => sum + (t.amount || 0), 0),
        [transactions]
    );

    const handleExportCsv = () => {
        if (filteredTransactions.length === 0) {
            toast.error('No transactions to export.');
            return;
        }
        const headers = ['Customer Name', 'Customer Email', 'Service', 'Appointment Date', 'Amount', 'Currency', 'Status', 'Stripe Session ID', 'Timestamp'];
        const rows = filteredTransactions.map((tx) => [
            escapeCsvCell(tx.customerId?.name || 'Customer'),
            escapeCsvCell(tx.customerId?.email || ''),
            escapeCsvCell(tx.appointmentId?.serviceId?.serviceName || 'Salon Service'),
            escapeCsvCell(tx.appointmentId?.appointmentDate || 'N/A'),
            escapeCsvCell(tx.amount),
            escapeCsvCell(tx.currency),
            escapeCsvCell(tx.status),
            escapeCsvCell(tx.stripeSessionId),
            escapeCsvCell(new Date(tx.createdAt).toISOString()),
        ].join(','));

        const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `salonbook-transactions-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('CSV ledger exported.');
    };

    return (
        <div className="space-y-6">

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                        Payment Transactions Audit
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Verified Stripe checkout transactions logged via automated webhooks.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="bg-emerald-50 border border-emerald-200 px-5 py-2.5 rounded-2xl flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                            <DollarSign className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[11px] text-emerald-800 font-semibold uppercase">Total Settled Revenue</p>
                            <p className="text-lg font-extrabold text-emerald-900">${totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={filteredTransactions.length === 0}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors disabled:opacity-50 min-h-[44px] cursor-pointer"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-center gap-3 text-xs text-amber-800">
                <Lock className="w-4 h-4 shrink-0 text-amber-700" />
                <span>
                    <strong>Audit-Safe Security Notice:</strong> Transaction records are permanently generated by verified Stripe webhooks. Administrators cannot manually alter transaction statuses.
                </span>
            </div>

            {/* সার্চ ও স্ট্যাটাস ফিল্টার */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        aria-label="Search transactions by customer, service, or session ID"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search customer, service, or Stripe session..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                </div>
                <div className="flex items-center gap-2">
                    {(['all', 'paid', 'failed'] as const).map((st) => (
                        <button
                            key={st}
                            type="button"
                            onClick={() => setStatusFilter(st)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition-colors min-h-[38px] cursor-pointer ${
                                statusFilter === st
                                    ? 'bg-gray-900 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {st}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
                    <Loader2 className="w-8 h-8 text-rose-600 animate-spin mx-auto mb-3" />
                    <p className="text-sm text-gray-500">Loading verified transaction ledger...</p>
                </div>
            ) : filteredTransactions.length > 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50/70 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Related Service</th>
                                    <th className="px-6 py-4">Session Date</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Stripe Reference</th>
                                    <th className="px-6 py-4">Payment Status</th>
                                    <th className="px-6 py-4 text-right">Transaction Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredTransactions.map((tx) => (
                                    <tr key={tx._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={tx.customerId?.image || 'https://i.ibb.co.com/4pDNDk1/avatar-placeholder.png'}
                                                    alt="User"
                                                    className="w-9 h-9 rounded-full object-cover border shrink-0"
                                                />
                                                <div>
                                                    <p className="font-bold text-gray-900">{tx.customerId?.name || 'Customer'}</p>
                                                    <p className="text-xs text-gray-400">{tx.customerId?.email}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-gray-900">
                                                {tx.appointmentId?.serviceId?.serviceName || 'Salon Service'}
                                            </p>
                                            <span className="text-[11px] text-rose-600">
                                                {tx.appointmentId?.serviceId?.category}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-gray-600">
                                            {tx.appointmentId?.appointmentDate || 'N/A'}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`font-extrabold text-base ${tx.status === 'paid' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                ${tx.amount}
                                            </span>
                                            <span className="text-xs text-gray-400 uppercase ml-1">
                                                {tx.currency}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-700">
                                                {tx.stripeSessionId ? `${tx.stripeSessionId.slice(0, 14)}...` : 'N/A'}
                                            </code>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                                                    tx.status === 'paid'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                }`}
                                            >
                                                {tx.status === 'paid' ? (
                                                    <>
                                                        <CheckCircle className="w-3.5 h-3.5" /> Successful
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="w-3.5 h-3.5" /> Failed
                                                    </>
                                                )}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-right text-xs text-gray-500 font-medium">
                                            {new Date(tx.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 space-y-4">
                    <Receipt className="w-12 h-12 text-gray-400 mx-auto" />
                    <h3 className="text-xl font-bold text-gray-900">No Matching Transactions</h3>
                    <p className="text-sm text-gray-500">
                        {transactions.length === 0
                            ? 'When customers complete payments for confirmed appointments via Stripe, records will appear here automatically.'
                            : 'No transaction records match your current search or status filter.'}
                    </p>
                </div>
            )}

        </div>
    );
}
