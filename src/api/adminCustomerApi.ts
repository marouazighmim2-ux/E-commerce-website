import { API_URL } from '../config/api';

export interface AdminCustomer {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    role: 'CUSTOMER' | 'ADMIN';
    createdAt: string;
    updatedAt: string;
    orderCount: number;
    repairCount: number;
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
        const error = new Error(result.message ?? 'Unable to load customer data.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const getAdminCustomers = () => request<AdminCustomer[]>('/admin/customers');

export const getAdminCustomer = (id: string) => request<AdminCustomer>(`/admin/customers/${encodeURIComponent(id)}`);

export const customerRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Your admin session has expired.';
    if (requestError.status === 403) return 'Admin access is required.';
    return requestError.message || fallback;
};
