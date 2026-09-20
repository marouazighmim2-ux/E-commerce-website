import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import Image from '../ui/Image';
import { dealProducts } from '../../data/products';
import { useCart } from '../../context/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { useWishlist } from '../../context/useWishlist';
import { getInventoryStock } from '../../utils/inventory';

const pad = (n: number) => n.toString().padStart(2, '0');

// Counts down to midnight — purely visual, matches the reference "Deal of the Day" timer.
const useCountdown = () => {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const tick = () => {
            const now = new Date();
            const midnight = new Date(now);
            midnight.setHours(24, 0, 0, 0);
            const diff = Math.max(0, midnight.getTime() - now.getTime());

            setTimeLeft({
                hours: Math.floor(diff / (1000 * 60 * 60)),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
                seconds: Math.floor((diff / 1000) % 60),
            });
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    return timeLeft;
};

const DealOfDay = () => {
    const { hours, minutes, seconds } = useCountdown();
    const { addToCart } = useCart();
    const [addedProductId, setAddedProductId] = useState<string | number | null>(null);
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    return (
        <section className="py-10 bg-white dark:bg-navy-950 transition-colors">
            <div className="container mx-auto px-4 grid lg:grid-cols-5 gap-6">
                {/* Countdown card */}
                <div className="lg:col-span-1 flex flex-col rounded-xl overflow-hidden border-4 border-yellow-400">
                    <div className="flex-1 bg-gradient-to-br from-cyan-400 to-cyan-600 p-5 flex flex-col justify-center items-center text-center">
                        <p className="text-white font-extrabold text-2xl leading-tight uppercase">
                            DEAL <br /> OF THE DAY
                        </p>
                        <div className="flex items-center gap-1.5 mt-4 text-navy-900 font-mono font-bold text-lg">
                            <span className="bg-white/90 rounded px-2 py-1">{pad(hours)}</span>
                            <span className="text-white">:</span>
                            <span className="bg-white/90 rounded px-2 py-1">{pad(minutes)}</span>
                            <span className="text-white">:</span>
                            <span className="bg-white/90 rounded px-2 py-1">{pad(seconds)}</span>
                        </div>
                        <p className="text-white/80 text-[10px] mt-1">ساعة : دقيقة : ثانية</p>
                    </div>
                    <Link
                        to="/shop"
                        className="bg-white dark:bg-navy-800 text-center text-sm font-medium text-navy-800 dark:text-slate-200 py-3 hover:bg-slate-50 dark:hover:bg-navy-700 transition-colors"
                    >
                        View all deals
                    </Link>
                </div>

                {/* Product strip */}
                <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {dealProducts.map((product, idx) => {
                        const save = product.originalPrice ? Math.round(product.originalPrice - product.price) : 0;
                        const stock = getInventoryStock(product.id, product.stock);
                        return (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.05 }}
                                className="relative bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-lg p-3 flex flex-col hover:shadow-lg transition-shadow group"
                            >
                                {save > 0 && (
                                    <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded z-10">
                                        Save {formatPrice(save)}
                                    </span>
                                )}
                                <button type="button" onClick={() => isInWishlist(product.id) ? removeFromWishlist(product.id) : addToWishlist(product)} className={`absolute top-2 left-2 transition-colors z-10 ${isInWishlist(product.id) ? 'text-red-500' : 'text-slate-300 hover:text-red-500'}`} aria-label={`${isInWishlist(product.id) ? 'Remove' : 'Add'} ${product.name} ${isInWishlist(product.id) ? 'from' : 'to'} wishlist`}>
                                    <Heart className="w-4 h-4" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
                                </button>

                                <Link to={`/shop/product/${product.id}`} className="aspect-square bg-slate-50 dark:bg-navy-800 rounded-md overflow-hidden mb-3">
                                    <Image src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" fallbackText={product.name} />
                                </Link>

                                {product.badge && (
                                    <span className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold mb-1">{product.badge}</span>
                                )}
                                <Link to={`/shop/product/${product.id}`} className="text-xs text-navy-800 dark:text-slate-200 line-clamp-2 leading-snug mb-2 flex-1 text-right hover:text-primary-600">{product.name}</Link>
                                <div className="flex items-center justify-between mt-auto">
                                    <div className="text-right">
                                        <p className="font-bold text-navy-900 dark:text-white text-sm">{formatPrice(product.price)}</p>
                                        {product.originalPrice && (
                                            <p className="text-[11px] text-slate-400 line-through">{formatPrice(product.originalPrice)}</p>
                                        )}
                                    </div>
                                    <button type="button" disabled={stock === 0} onClick={() => { addToCart(product); setAddedProductId(product.id); }} className="flex min-w-8 items-center justify-center gap-1 rounded-md bg-navy-800 p-1.5 text-white transition-colors hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-500 shrink-0 disabled:opacity-50" aria-label={`Add ${product.name} to cart`}>
                                        <ShoppingCart className="w-3.5 h-3.5" />
                                        {addedProductId === product.id && <span className="text-[10px]">Added</span>}
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default DealOfDay;
