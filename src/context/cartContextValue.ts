import { createContext } from 'react';
import type { Product } from '../data/products';

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface CartContextValue {
    cartItems: CartItem[];
    cartCount: number;
    cartTotal: number;
    loading: boolean;
    error: string;
    addToCart: (product: Product, quantity?: number) => Promise<void>;
    removeFromCart: (productId: string | number) => Promise<void>;
    updateQuantity: (productId: string | number, quantity: number) => Promise<void>;
    clearCart: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);
