import { API_URL } from '../config/api';

export type RepairStatus = 'PENDING' | 'CONFIRMED' | 'DEVICE_RECEIVED' | 'DIAGNOSING' | 'WAITING_APPROVAL' | 'IN_REPAIR' | 'READY' | 'DELIVERED' | 'CANCELLED';

export interface RepairStatusHistoryEntry {
    id: string;
    oldStatus: RepairStatus | null;
    newStatus: RepairStatus;
    changedBy: string;
    createdAt: string;
    note: string | null;
}

export interface RepairCustomer {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
}

export interface RepairRecord {
    id: string;
    repairNumber: string;
    repairId?: string;
    userId: string | null;
    service: string;
    deviceType: string;
    deviceBrand: string;
    deviceModel: string;
    brand?: string;
    model?: string;
    problem: string;
    description: string | null;
    condition: string | null;
    preferredDate: string | null;
    preferredTime: string | null;
    pickupMethod: string | null;
    contactMethod: string | null;
    contactPhone: string | null;
    status: RepairStatus;
    estimatedPrice: number | string | null;
    finalPrice: number | string | null;
    createdAt: string;
    updatedAt: string;
    customer: RepairCustomer | null;
    statusHistory: RepairStatusHistoryEntry[];
}

export interface CreateRepairInput {
    deviceType: string;
    deviceBrand: string;
    deviceModel: string;
    problem: string;
    service: string;
    description: string;
    condition: string;
    preferredDate: string;
    preferredTime: string;
    pickupMethod: string;
    contact: string;
    phone: string;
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
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) {
        const error = new Error(result.message ?? 'Unable to complete the repair request.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const createRepair = (data: CreateRepairInput) => request<RepairRecord>('/repairs', { method: 'POST', body: JSON.stringify(data) });
export const getMyRepairs = () => request<RepairRecord[]>('/repairs');
export const getMyRepair = (repairNumber: string) => request<RepairRecord>(`/repairs/${encodeURIComponent(repairNumber)}`);
export const trackRepair = (repairNumber: string, phone: string) => request<RepairRecord>(`/repairs/track?repairNumber=${encodeURIComponent(repairNumber)}&phone=${encodeURIComponent(phone)}`, { headers: {} });

export const repairRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Please sign in to manage your repairs.';
    if (requestError.status === 403) return 'Access to this repair is not allowed.';
    if (requestError.status === 404) return 'No repair request found for those details.';
    return requestError.message || fallback;
};
