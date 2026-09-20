import type { AdminInventoryProduct, AdminInventoryMovement, StockAdjustmentPayload } from '../types/adminInventory';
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
        const error = new Error(result.message ?? 'Unable to complete the inventory request.') as Error & { status?: number };
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export interface InventoryFilters {
    search?: string;
    category?: string;
    lowStock?: boolean;
    outOfStock?: boolean;
}

export const getAdminInventory = (filters: InventoryFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.category) params.set('category', filters.category);
    if (filters.lowStock) params.set('lowStock', 'true');
    if (filters.outOfStock) params.set('outOfStock', 'true');
    const query = params.toString();
    return request<AdminInventoryProduct[]>(`/admin/inventory${query ? `?${query}` : ''}`);
};

export const getInventoryMovements = () => request<AdminInventoryMovement[]>('/admin/inventory/movements');

export const updateProductStock = (productId: string, payload: StockAdjustmentPayload) => request<AdminInventoryMovement>(`/admin/inventory/${encodeURIComponent(productId)}/stock`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
});
