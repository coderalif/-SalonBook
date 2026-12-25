// ========================================================
// API Service Helper & Fetch Client
// ========================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://salon-book-server-swart.vercel.app/api';

export interface ApiResponse<T = unknown> {
    success: boolean;
    status?: number;
    data?: T;
    message?: string;
    token?: string;
    url?: string;
    sessionId?: string;
    user?: any; // eslint-disable-line @typescript-eslint/no-explicit-any -- dynamic entity shapes per endpoint
    services?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
    service?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    categories?: string[];
    appointments?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
    appointment?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    users?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
    transactions?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
    stats?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    count?: number;
    [key: string]: unknown;
}

/**
 * লোকাল স্টোরেজ থেকে লগইন টোকেন রিড করার ফাংশন
 */
export const getToken = (): string | null => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('salonbook_token');
    }
    return null;
};

/**
 * সেন্ট্রাল ফেচ রিকোয়েস্ট ফাংশন (টোকেন হেডার সহ)
 */
export async function apiFetch<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const token = getToken();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
        const response = await fetch(url, {
            ...options,
            headers,
        });

        let parsed: Record<string, unknown> = {};
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            parsed = (await response.json()) as Record<string, unknown>;
        } else {
            const text = await response.text();
            parsed = { message: text || response.statusText || 'Unexpected server response' };
        }

        if (!response.ok) {
            return {
                ...parsed,
                success: false,
                status: response.status,
                message: typeof parsed.message === 'string' ? parsed.message : 'রিকোয়েস্ট ব্যর্থ হয়েছে!',
            };
        }

        return {
            ...parsed,
            success: Boolean(parsed.success ?? true),
            status: response.status,
        };
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি!';
        console.error(`API Error on [${endpoint}]:`, error);
        return {
            success: false,
            message,
        };
    }
}

/**
 * ImgBB এ সরাসরি ছবি আপলোড করার হেল্পার ফাংশন
 * ফাইল সাইজ ও ফরম্যাট ভ্যালিডেশনসহ
 */
export async function uploadImageToImgBB(file: File): Promise<string> {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
        throw new Error('শুধুমাত্র JPG, PNG, WebP বা GIF ছবি আপলোড করা যাবে।');
    }
    if (file.size > 5 * 1024 * 1024) {
        throw new Error('ছবির সাইজ ৫ এমবি-এর বেশি হতে পারবে না।');
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
        throw new Error('ImgBB API key (NEXT_PUBLIC_IMGBB_API_KEY) কনফিগার করা হয়নি।');
    }

    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        body: formData,
    });

    const data = (await res.json()) as {
        success?: boolean;
        data?: { display_url?: string; url?: string };
        error?: { message?: string };
    };

    if (data.success && data.data?.display_url) {
        return data.data.display_url;
    }
    if (data.success && data.data?.url) {
        return data.data.url;
    }

    throw new Error(data.error?.message || 'ImgBB upload failed');
}
