import type { Product } from '../data/products';
import { toCustomerProduct, type CustomerProductPayload } from './customerProduct';
import { API_URL } from '../config/api';

type RequestError = Error & { status?: number };
const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) } });
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) { const error = new Error(result.message ?? 'Unable to update wishlist.') as RequestError; error.status = response.status; throw error; }
    return result.data as T;
};
const mapWishlist = (items: { product: CustomerProductPayload }[]) => items.map((item) => toCustomerProduct(item.product));
export const getWishlist = async () => mapWishlist(await request<{ product: CustomerProductPayload }[]>('/wishlist'));
export const addToWishlist = async (productId: string) => mapWishlist(await request<{ product: CustomerProductPayload }[]>(`/wishlist/items/${encodeURIComponent(productId)}`, { method: 'POST' }));
export const removeFromWishlist = async (productId: string) => mapWishlist(await request<{ product: CustomerProductPayload }[]>(`/wishlist/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }));
export const clearWishlist = async () => mapWishlist(await request<{ product: CustomerProductPayload }[]>('/wishlist', { method: 'DELETE' }));
export const wishlistRequestError = (error: unknown, fallback: string) => { const requestError = error as RequestError; if (requestError.status === 401) return 'Your session has expired. Please sign in again.'; return requestError.message || fallback; };
export type CustomerWishlistItem = Product;
