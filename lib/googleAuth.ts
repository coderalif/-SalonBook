// ========================================================
// Official Google Identity Services (GIS) OAuth Helper
// ========================================================

export interface GoogleUserProfile {
    accessToken: string;
    name: string;
    email: string;
    picture?: string;
}

interface GoogleTokenResponse {
    access_token?: string;
    error?: string;
    error_description?: string;
}

interface GoogleWindow extends Window {
    google?: {
        accounts?: {
            oauth2?: {
                initTokenClient: (config: {
                    client_id: string;
                    scope: string;
                    prompt?: string;
                    callback: (response: GoogleTokenResponse) => void;
                    error_callback?: (err: { message?: string }) => void;
                }) => { requestAccessToken: () => void };
            };
        };
    };
}

/**
 * Ensures Google Identity Services script (gsi/client) is loaded
 */
export const loadGoogleScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined') {
            return resolve();
        }

        const win = window as GoogleWindow;
        if (win.google?.accounts?.oauth2) {
            return resolve();
        }

        const existingScript = document.getElementById('google-gsi-client');
        if (existingScript) {
            if (win.google?.accounts?.oauth2) {
                return resolve();
            }
            existingScript.addEventListener('load', () => resolve());
            existingScript.addEventListener('error', () => reject(new Error('Failed to load Google SDK')));
            return;
        }

        const script = document.createElement('script');
        script.id = 'google-gsi-client';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Could not connect to Google services. Please check your internet connection.'));
        document.body.appendChild(script);
    });
};

/**
 * Triggers official Google OAuth 2.0 popup and returns verified access token
 */
export const requestGoogleLogin = async (): Promise<GoogleUserProfile> => {
    await loadGoogleScript();

    return new Promise((resolve, reject) => {
        const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
        if (!clientId) {
            return reject(new Error('Google Sign-In is not configured (NEXT_PUBLIC_GOOGLE_CLIENT_ID missing).'));
        }

        const win = window as GoogleWindow;
        const oauth2 = win.google?.accounts?.oauth2;

        if (!oauth2) {
            return reject(new Error('Google Identity Services could not be loaded. Please refresh the page.'));
        }

        try {
            const tokenClient = oauth2.initTokenClient({
                client_id: clientId,
                scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email openid',
                prompt: 'select_account',
                callback: async (tokenResponse: GoogleTokenResponse) => {
                    if (tokenResponse.error) {
                        return reject(new Error(tokenResponse.error_description || tokenResponse.error));
                    }

                    if (!tokenResponse.access_token) {
                        return reject(new Error('No access token received from Google.'));
                    }

                    try {
                        const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                            headers: {
                                Authorization: `Bearer ${tokenResponse.access_token}`,
                            },
                        });

                        if (!response.ok) {
                            throw new Error('Failed to fetch user details from Google.');
                        }

                        const profile = (await response.json()) as {
                            name?: string;
                            given_name?: string;
                            email?: string;
                            picture?: string;
                        };

                        resolve({
                            accessToken: tokenResponse.access_token,
                            name: profile.name || profile.given_name || (profile.email ? profile.email.split('@')[0] : 'Google User'),
                            email: profile.email || '',
                            picture: profile.picture,
                        });
                    } catch (fetchErr: unknown) {
                        reject(fetchErr instanceof Error ? fetchErr : new Error('Google userinfo error'));
                    }
                },
                error_callback: (err: { message?: string }) => {
                    reject(new Error(err?.message || 'Google Sign-In popup was closed.'));
                },
            });

            tokenClient.requestAccessToken();
        } catch (err: unknown) {
            reject(err instanceof Error ? err : new Error('Google Sign-In initialization failed.'));
        }
    });
};
