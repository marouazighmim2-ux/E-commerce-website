import { useEffect, useState, type ReactNode } from 'react';
import type { Product } from '../data/products';
import { CartContext, type CartItem } from './cartContextValue';
import { useAuth } from './useAuth';
import { cartRequestError, getCart, addCartItem, updateCartItem, removeCartItem, clearCart as clearBackendCart } from '../api/cartApi';
import { getInventoryStock } from '../utils/inventory';

const CART_STORAGE_KEY = 'noryfix-cart';
const readGuestCart = (): CartItem[] => {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return [];
        const guest = (parsed as Record<string, unknown>).guest;
        return Array.isArray(guest) ? guest as CartItem[] : [];
    } catch { return []; }
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();
    const [guestItems, setGuestItems] = useState<CartItem[]>(readGuestCart);
    const [customerItems, setCustomerItems] = useState<CartItem[]>([]);
    const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const authenticated = Boolean(user);
    const loading = authenticated && loadedUserId !== user?.id;
    const cartItems = authenticated && loadedUserId === user?.id ? customerItems : authenticated ? [] : guestItems;

    useEffect(() => {
        if (!user) return;
        getCart().then((items) => { setCustomerItems(items); setLoadedUserId(user.id); }).catch((requestError) => setError(cartRequestError(requestError, 'Unable to load your cart.'))).finally(() => setLoadedUserId(user.id));
    }, [user]);

    useEffect(() => {
        if (!authenticated) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ guest: guestItems }));
    }, [guestItems, authenticated]);

    const runCustomerMutation = async (operation: () => Promise<CartItem[]>, propagateError = false) => {
        setError('');
        try { setCustomerItems(await operation()); } catch (requestError) { const message = cartRequestError(requestError, 'Unable to update your cart.'); setError(message); if (propagateError) throw new Error(message); }
    };

    const addToCart = async (product: Product, quantity = 1) => {
        if (authenticated) { await runCustomerMutation(() => addCartItem(String(product.id), quantity)); return; }
        setGuestItems((items) => {
            const existing = items.find((item) => String(item.product.id) === String(product.id));
            const stock = getInventoryStock(product.id, product.stock);
            const next = Math.min((existing?.quantity ?? 0) + quantity, stock);
            if (next <= 0) return items;
            return existing ? items.map((item) => String(item.product.id) === String(product.id) ? { ...item, quantity: next } : item) : [...items, { product, quantity: Math.min(quantity, stock) }];
        });
    };

    const removeFromCart = async (productId: string | number) => {
        if (authenticated) { await runCustomerMutation(() => removeCartItem(String(productId))); return; }
        setGuestItems((items) => items.filter((item) => String(item.product.id) !== String(productId)));
    };

    const updateQuantity = async (productId: string | number, quantity: number) => {
        if (quantity <= 0) { await removeFromCart(productId); return; }
        if (authenticated) { await runCustomerMutation(() => updateCartItem(String(productId), quantity)); return; }
        setGuestItems((items) => items.map((item) => String(item.product.id) === String(productId) ? { ...item, quantity: Math.min(quantity, getInventoryStock(item.product.id, item.product.stock)) } : item));
    };

    const clearCart = async () => {
        if (authenticated) { await runCustomerMutation(() => clearBackendCart(), true); return; }
        setGuestItems([]);
    };

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);
    return <CartContext.Provider value={{ cartItems, cartCount, cartTotal, loading, error, addToCart, removeFromCart, updateQuantity, clearCart }}>{children}</CartContext.Provider>;
};
