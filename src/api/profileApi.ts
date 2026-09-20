import { API_URL } from '../config/api';

export interface ProfileUser {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: 'CUSTOMER' | 'ADMIN';
}

type RequestError = Error & { status?: number };

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers ?? {}),
        },
    });
    const result = await response.json() as { message?: string; user?: T };
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to load your profile.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.user as T;
};

export const getCurrentUser = () => request<ProfileUser>('/auth/me');

export const updateProfile = (data: { fullName: string; phone: string | null }) => request<ProfileUser>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
});

export const profileRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Your session has expired. Please sign in again.';
    return requestError.message || fallback;
};
