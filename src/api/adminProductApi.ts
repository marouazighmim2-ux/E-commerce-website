import { API_URL } from '../config/api';

export interface AdminProductCategory {
    id: string;
    name: string;
    slug: string;
}

export interface AdminProductImage {
    id?: string;
    url: string;
    sortOrder: number;
}

export interface AdminProduct {
    id: string;
    name: string;
    slug: string;
    sku: string | null;
    brand: string | null;
    model: string | null;
    categoryId: string;
    category: AdminProductCategory | null;
    price: number | string;
    originalPrice: number | string | null;
    stock: number;
    description: string | null;
    specifications: string | null;
    rating: number;
    reviewCount: number;
    condition: string | null;
    warranty: string | null;
    shipping: string | null;
    returnPolicy: string | null;
    isDeal: boolean;
    isFeatured: boolean;
    images: AdminProductImage[];
}

export interface AdminProductInput {
    name: string;
    slug?: string;
    sku?: string;
    brand?: string;
    model?: string;
    categoryId: string;
    price: number;
    originalPrice?: number | null;
    stock: number;
    description?: string;
    specifications?: string;
    warranty?: string;
    shipping?: string;
    returnPolicy?: string;
    isDeal: boolean;
    isFeatured: boolean;
    images?: AdminProductImage[];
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
        const error = new Error(result.message ?? 'Unable to complete the product request.') as RequestError;
        error.status = response.status;
        throw error;
    }
    return result.data as T;
};

export const getAdminProducts = () => request<AdminProduct[]>('/products');

export const getAdminProduct = (id: string) => request<AdminProduct>(`/products/${encodeURIComponent(id)}`);

export const getProductCategories = () => request<AdminProductCategory[]>('/categories');

export const createAdminProduct = (data: AdminProductInput) => request<AdminProduct>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(data),
});

export const updateAdminProduct = (id: string, data: Partial<AdminProductInput>) => request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
});

export const deleteAdminProduct = (id: string) => request<null>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
});

export const productRequestError = (error: unknown, fallback: string) => {
    const requestError = error as RequestError;
    if (requestError.status === 401) return 'Your admin session has expired.';
    if (requestError.status === 403) return 'Admin access is required.';
    return requestError.message || fallback;
};
