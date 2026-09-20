import { createContext } from 'react';
import type { Product } from '../data/products';

export interface WishlistContextValue {
    wishlistItems: Product[];
    loading: boolean;
    error: string;
    addToWishlist: (product: Product) => Promise<void>;
    removeFromWishlist: (productId: string | number) => Promise<void>;
    isInWishlist: (productId: string | number) => boolean;
}

export const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);
