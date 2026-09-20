import type { Product } from '../data/products';
import { toCustomerProduct, type CustomerProductPayload } from './customerProduct';
import { API_URL } from '../config/api';

export interface BackendCartItem { product: CustomerProductPayload; quantity: number; }
export interface BackendCart { items: BackendCartItem[]; }
type RequestError = Error & { status?: number };

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) } });
    const result = await response.json() as { message?: string; data?: T };
    if (!response.ok) { const error = new Error(result.message ?? 'Unable to update cart.') as RequestError; error.status = response.status; throw error; }
    return result.data as T;
};

const mapCart = (cart: BackendCart) => cart.items.map(({ product, quantity }) => ({ product: toCustomerProduct(product), quantity }));
export const getCart = async () => mapCart(await request<BackendCart>('/cart'));
export const addCartItem = async (productId: string, quantity: number) => mapCart(await request<BackendCart>('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }));
export const updateCartItem = async (productId: string, quantity: number) => mapCart(await request<BackendCart>(`/cart/items/${encodeURIComponent(productId)}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }));
export const removeCartItem = async (productId: string) => mapCart(await request<BackendCart>(`/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }));
export const clearCart = async () => mapCart(await request<BackendCart>('/cart', { method: 'DELETE' }));
export const cartRequestError = (error: unknown, fallback: string) => { const requestError = error as RequestError; if (requestError.status === 401) return 'Your session has expired. Please sign in again.'; return requestError.message || fallback; };
export type CustomerCartItem = { product: Product; quantity: number };
