import { API_URL } from '../config/api';

export type AdminRepairStatus = 'PENDING' | 'CONFIRMED' | 'DEVICE_RECEIVED' | 'DIAGNOSING' | 'WAITING_APPROVAL' | 'IN_REPAIR' | 'READY' | 'DELIVERED' | 'CANCELLED';

export interface AdminRepairStatusHistory {
    id: string;
    oldStatus: AdminRepairStatus | null;
    newStatus: AdminRepairStatus;
    changedBy: string;
    note: string | null;
    createdAt: string;
}

export interface AdminRepairCustomer {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
}

export interface AdminRepair {
    id: string;
    repairNumber: string;
    userId: string | null;
    service: string;
    deviceType: string;
    deviceBrand: string;
    deviceModel: string;
    problem: string;
    description: string | null;
    condition: string | null;
    preferredDate: string | null;
    preferredTime: string | null;
    pickupMethod: string | null;
    contactMethod: string | null;
    status: AdminRepairStatus;
    estimatedPrice: number | string | null;
    finalPrice: number | string | null;
    createdAt: string;
    updatedAt: string;
    customer: AdminRepairCustomer | null;
    statusHistory: AdminRepairStatusHistory[];
}

type RequestError = Error & { status?: number };

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            ...(options.headers ?? {}),
        },
    });
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to load repair data.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const getAdminRepairs = () => request<AdminRepair[]>('/admin/repairs');

export const getAdminRepair = (id: string) => request<AdminRepair>(`/admin/repairs/${encodeURIComponent(id)}`);

export const updateAdminRepairStatus = (id: string, status: AdminRepairStatus, note?: string) => request<AdminRepair>(`/admin/repairs/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
});

export const repairRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Your admin session has expired.';
    if (requestError.status === 403) return 'Admin access is required.';
    return requestError.message || fallback;
};
