import { useState } from 'react';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Image from '../components/ui/Image';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { formatPrice } from '../utils/formatPrice';

const Wishlist = () => {
    const { wishlistItems, removeFromWishlist, loading, error } = useWishlist();
    const { addToCart } = useCart();
    const [addedProductId, setAddedProductId] = useState<string | number | null>(null);
    return <div className="min-h-screen bg-white py-16 dark:bg-navy-950"><div className="container mx-auto px-4"><h1 className="flex items-center gap-3 text-3xl font-bold text-navy-900 dark:text-white"><Heart className="h-8 w-8 text-red-500" /> Wishlist</h1>{loading && <p className="mt-6 text-sm text-slate-500">Loading wishlist...</p>}{error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}{!loading && wishlistItems.length === 0 ? <p className="py-20 text-center text-slate-500 dark:text-slate-400">Your wishlist is empty.</p> : <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{wishlistItems.map((product) => <div key={product.id} className="rounded-xl border border-slate-200 p-4 dark:border-navy-700 dark:bg-navy-900"><Link to={`/shop/product/${product.id}`}><div className="aspect-square overflow-hidden rounded-lg bg-slate-100 dark:bg-navy-800"><Image src={product.image} alt={product.name} className="h-full w-full object-cover" /></div><h2 className="mt-4 line-clamp-2 font-semibold text-navy-900 dark:text-white">{product.name}</h2></Link><p className="mt-2 font-bold text-primary-600">{formatPrice(product.price)}</p><div className="mt-4 flex gap-2"><button type="button" disabled={product.stock === 0} onClick={() => { void addToCart(product); setAddedProductId(product.id); }} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"><ShoppingCart className="h-4 w-4" /> {addedProductId === product.id ? 'Added' : 'Add'}</button><button type="button" onClick={() => void removeFromWishlist(product.id)} className="rounded-lg border border-slate-200 p-2 text-red-500 dark:border-navy-700" aria-label={`Remove ${product.name}`}><Trash2 className="h-4 w-4" /></button></div></div>)}</div>}</div></div>;
};

export default Wishlist;
