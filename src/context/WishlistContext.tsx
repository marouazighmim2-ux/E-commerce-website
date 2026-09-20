import { useEffect, useState, type ReactNode } from 'react';
import type { Product } from '../data/products';
import { WishlistContext } from './wishlistContextValue';
import { useAuth } from './useAuth';
import { addToWishlist as addBackendWishlist, getWishlist, removeFromWishlist as removeBackendWishlist, wishlistRequestError } from '../api/wishlistApi';

const WISHLIST_STORAGE_KEY = 'noryfix-wishlist';
const readGuestWishlist = (): Product[] => {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) ?? '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return [];
        const guest = (parsed as Record<string, unknown>).guest;
        return Array.isArray(guest) ? guest as Product[] : [];
    } catch { return []; }
};

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();
    const [guestItems, setGuestItems] = useState<Product[]>(readGuestWishlist);
    const [customerItems, setCustomerItems] = useState<Product[]>([]);
    const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const authenticated = Boolean(user);
    const loading = authenticated && loadedUserId !== user?.id;
    const wishlistItems = authenticated && loadedUserId === user?.id ? customerItems : authenticated ? [] : guestItems;

    useEffect(() => {
        if (!user) return;
        getWishlist().then((items) => { setCustomerItems(items); setLoadedUserId(user.id); }).catch((requestError) => setError(wishlistRequestError(requestError, 'Unable to load your wishlist.'))).finally(() => setLoadedUserId(user.id));
    }, [user]);

    useEffect(() => {
        if (!authenticated) localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify({ guest: guestItems }));
    }, [guestItems, authenticated]);

    const addToWishlist = async (product: Product) => {
        if (authenticated) {
            setError('');
            try { setCustomerItems(await addBackendWishlist(String(product.id))); } catch (requestError) { setError(wishlistRequestError(requestError, 'Unable to update your wishlist.')); }
            return;
        }
        setGuestItems((items) => items.some((item) => String(item.id) === String(product.id)) ? items : [...items, product]);
    };

    const removeFromWishlist = async (productId: string | number) => {
        if (authenticated) {
            setError('');
            try { setCustomerItems(await removeBackendWishlist(String(productId))); } catch (requestError) { setError(wishlistRequestError(requestError, 'Unable to update your wishlist.')); }
            return;
        }
        setGuestItems((items) => items.filter((item) => String(item.id) !== String(productId)));
    };

    const isInWishlist = (productId: string | number) => wishlistItems.some((item) => String(item.id) === String(productId));
    return <WishlistContext.Provider value={{ wishlistItems, loading, error, addToWishlist, removeFromWishlist, isInWishlist }}>{children}</WishlistContext.Provider>;
};
