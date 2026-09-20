import { useContext } from 'react';
import { WishlistContext } from './wishlistContextValue';

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
    return context;
};