import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Heart } from 'lucide-react';
import Image from '../components/ui/Image';
import { categories, type CategoryKey, type Product } from '../data/products';
import { fetchProducts } from '../data/productApi';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { formatPrice } from '../utils/formatPrice';
import { getInventoryStock } from '../utils/inventory';

type FilterKey = 'all' | CategoryKey;
type SortKey = 'featured' | 'price-low' | 'price-high' | 'rating' | 'name';

const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const urlCategory = searchParams.get('category') as FilterKey | null;
    const urlSearch = searchParams.get('search') ?? '';

    const activeCategory: FilterKey = urlCategory && categories.some((c) => c.key === urlCategory) ? urlCategory : 'all';
    const [sort, setSort] = useState<SortKey>('featured');
    const [brand, setBrand] = useState('all');
    const [availability, setAvailability] = useState('all');
    const [rating, setRating] = useState('all');
    const [visibleCount, setVisibleCount] = useState(12);
    const [addedProductId, setAddedProductId] = useState<string | number | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const { addToCart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    useEffect(() => {
        fetchProducts()
            .then(setProducts)
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    }, []);

    const handleSelectCategory = (key: FilterKey) => {
        if (key === 'all') {
            searchParams.delete('category');
        } else {
            searchParams.set('category', key);
        }
        setSearchParams(searchParams, { replace: true });
    };

    const brands = useMemo(() => ['all', ...new Set(products.map((product) => product.brand))], [products]);
    const filteredProducts = useMemo(() => {
        const matching = products.filter((p) => {
            const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
            const searchText = `${p.name} ${p.brand} ${p.model ?? ''} ${p.category}`.toLowerCase();
            const matchesQuery = searchText.includes(urlSearch.trim().toLowerCase());
            const stock = getInventoryStock(p.id, p.stock);
            const matchesBrand = brand === 'all' || p.brand === brand;
            const matchesAvailability = availability === 'all' || (availability === 'in-stock' ? stock > 0 : stock === 0);
            const matchesRating = rating === 'all' || (p.rating ?? 0) >= Number(rating);
            return matchesCategory && matchesQuery && matchesBrand && matchesAvailability && matchesRating;
        });
        return matching.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'rating' ? (b.rating ?? 0) - (a.rating ?? 0) : sort === 'name' ? a.name.localeCompare(b.name) : Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || (b.rating ?? 0) - (a.rating ?? 0));
    }, [activeCategory, availability, brand, products, rating, sort, urlSearch]);

    const visibleProducts = filteredProducts.slice(0, visibleCount);

    const activeCategoryLabel = activeCategory === 'all'
        ? null
        : categories.find((c) => c.key === activeCategory)?.name;

    return (
        <div className="bg-white dark:bg-navy-950 min-h-screen py-16 transition-colors">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Shop Quality Parts & Gear</h1>
                        {activeCategoryLabel && (
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                عرض تصنيف: <span className="text-primary-600 dark:text-primary-400 font-medium">{activeCategoryLabel}</span>
                            </p>
                        )}
                    </div>

                    <div className="relative w-full md:w-64">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            value={urlSearch}
                            onChange={(event) => { const nextParams = new URLSearchParams(searchParams); if (event.target.value) nextParams.set('search', event.target.value); else nextParams.delete('search'); setSearchParams(nextParams, { replace: true }); setVisibleCount(12); }}
                            placeholder="Search products..."
                            className="w-full bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-xl py-2.5 pr-10 pl-4 text-navy-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-primary-500 transition-colors"
                        />
                    </div>
                </div>

                <div className="mb-8 flex flex-wrap items-center gap-3 border-y border-slate-200 py-4 text-sm dark:border-navy-700">
                    <span className="font-semibold text-navy-900 dark:text-white">{filteredProducts.length} products</span>
                    <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-navy-700 dark:bg-navy-800 dark:text-white"><option value="featured">Sort: Featured</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="rating">Rating</option><option value="name">Name</option></select>
                    <select value={brand} onChange={(event) => setBrand(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-navy-700 dark:bg-navy-800 dark:text-white">{brands.map((item) => <option key={item} value={item}>{item === 'all' ? 'All brands' : item}</option>)}</select>
                    <select value={availability} onChange={(event) => setAvailability(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-navy-700 dark:bg-navy-800 dark:text-white"><option value="all">All availability</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select>
                    <select value={rating} onChange={(event) => setRating(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-navy-700 dark:bg-navy-800 dark:text-white"><option value="all">All ratings</option><option value="4">4+ stars</option><option value="3">3+ stars</option></select>
                </div>

                {/* Categories */}
                <div className="flex overflow-x-auto pb-4 mb-8 gap-3 scrollbar-hide">
                    <button
                        onClick={() => handleSelectCategory('all')}
                        className={`px-6 py-2 rounded-full font-medium transition-all whitespace-nowrap ${activeCategory === 'all'
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                            : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                            }`}
                    >
                        All
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.key}
                            onClick={() => handleSelectCategory(cat.key)}
                            className={`px-6 py-2 rounded-full font-medium transition-all whitespace-nowrap ${activeCategory === cat.key
                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                                : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Product Grid */}
                {loading ? (
                    <p className="py-20 text-center text-slate-500 dark:text-slate-400">Loading products...</p>
                ) : loadError ? (
                    <p className="py-20 text-center text-red-600 dark:text-red-400">Unable to load products.</p>
                ) : filteredProducts.length === 0 ? (
                    <p className="text-center text-slate-500 dark:text-slate-400 py-20">
                        No products found in this category.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {visibleProducts.map((product) => {
                            const categoryLabel = categories.find((c) => c.key === product.category)?.name;
                            const stock = getInventoryStock(product.id, product.stock);
                            return (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    key={product.id}
                                    className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-700 overflow-hidden group hover:border-primary-400/50 dark:hover:border-primary-500/40 transition-all"
                                >
                                    <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-navy-800">
                                        <Link to={`/shop/product/${product.id}`} className="block h-full">
                                            <Image
                                                src={product.image}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                fallbackText={categoryLabel}
                                            />
                                        </Link>
                                        <button type="button" onClick={() => isInWishlist(product.id) ? removeFromWishlist(product.id) : addToWishlist(product)} className={`absolute top-3 right-3 p-2 bg-white/70 dark:bg-navy-950/60 backdrop-blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary-600 hover:text-white ${isInWishlist(product.id) ? 'text-red-500' : 'text-navy-700 dark:text-white'}`} aria-label={`${isInWishlist(product.id) ? 'Remove' : 'Add'} ${product.name} ${isInWishlist(product.id) ? 'from' : 'to'} wishlist`}>
                                            <Heart className="w-4 h-4" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
                                        </button>
                                    </div>

                                    <div className="p-5">
                                        <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mb-1">{categoryLabel}</p>
                                        <Link to={`/shop/product/${product.id}`} className="block text-navy-900 dark:text-white font-semibold mb-2 line-clamp-1 hover:text-primary-600 dark:hover:text-primary-400">{product.name}</Link>
                                        <div className="flex items-center justify-between mt-4">
                                            <div>
                                                <span className="text-lg font-bold text-navy-900 dark:text-white">{formatPrice(product.price)}</span>
                                                {product.originalPrice && (
                                                    <span className="text-xs text-slate-400 line-through ml-2">{formatPrice(product.originalPrice)}</span>
                                                )}
                                            </div>
                                            <button type="button" disabled={stock === 0} onClick={() => { addToCart(product); setAddedProductId(product.id); }} className="flex min-w-10 items-center justify-center gap-1 rounded-lg bg-navy-900 p-2 text-white transition-colors hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50" aria-label={`Add ${product.name} to cart`}>
                                                <ShoppingCart className="h-5 w-5" />
                                                {addedProductId === product.id && <span className="text-xs">Added</span>}
                                            </button>
                                        </div>
                                        <p className={`mt-3 text-xs font-medium ${stock === 0 ? 'text-red-600' : stock <= 2 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {stock === 0 ? '✕ Out of Stock' : stock <= 2 ? `⚠ Only ${stock} left` : `✓ In Stock (${stock})`}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
                {visibleCount < filteredProducts.length && <button type="button" onClick={() => setVisibleCount((count) => count + 12)} className="mx-auto mt-10 block rounded-lg border border-primary-600 px-5 py-3 font-semibold text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950">Load more</button>}
            </div>
        </div>
    );
};

export default Shop;
