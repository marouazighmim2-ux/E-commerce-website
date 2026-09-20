import type { OrderStatus } from '../types/order';
import type { AdminOrder } from '../types/adminOrder';

import { API_URL } from '../config/api';

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers ?? {}),
        },
    });
    const result = await response.json();
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to complete the request.') as Error & { status?: number };
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const getAdminOrders = () => request<AdminOrder[]>('/admin/orders');

export const getAdminOrder = (id: string) => request<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}`);

export const updateAdminOrderStatus = (id: string, status: OrderStatus) => request<AdminOrder>(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
});
