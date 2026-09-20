import { API_URL } from '../config/api';

export type AdminMessageStatus = 'NEW' | 'IN_PROGRESS' | 'RESOLVED';

export interface AdminMessage {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    message: string;
    status: AdminMessageStatus;
    createdAt: string;
}

type RequestError = Error & { status?: number };

const request = async <T>(path: string): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
    });
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to load message data.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const getAdminMessages = () => request<AdminMessage[]>('/admin/messages');

export const getAdminMessage = (id: string) => request<AdminMessage>(`/admin/messages/${encodeURIComponent(id)}`);

export const messageRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Your admin session has expired.';
    if (requestError.status === 403) return 'Admin access is required.';
    return requestError.message || fallback;
};
