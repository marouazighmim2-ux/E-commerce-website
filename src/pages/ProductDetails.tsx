import { useEffect, useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Image from '../components/ui/Image';
import type { Product } from '../data/products';
import { fetchProduct } from '../data/productApi';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { formatPrice } from '../utils/formatPrice';
import { getInventoryStock } from '../utils/inventory';

const ProductDetails = () => {
    const { id } = useParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        fetchProduct(id).then(setProduct).catch(() => setProduct(null)).finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return <div className="min-h-screen bg-white px-4 py-24 text-center text-slate-500 dark:bg-navy-950 dark:text-slate-400">Loading product...</div>;
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-white dark:bg-navy-950 px-4 py-24 text-center transition-colors">
                <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Product not found</h1>
                <Link to="/shop" className="mt-6 inline-flex items-center gap-2 text-primary-600 hover:text-primary-500">
                    <ArrowLeft className="h-4 w-4" /> Back to shop
                </Link>
            </div>
        );
    }

    return <ProductDetailsView key={product.id} product={product} />;
};

const ProductDetailsView = ({ product }: { product: Product }) => {
    const { addToCart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(product.image);
    const [added, setAdded] = useState(false);
    const images = [product.image, ...(product.images ?? [])];
    const rating = product.rating ?? 0;
    const stock = getInventoryStock(product.id, product.stock);
    const isAvailable = stock > 0;

    return (
        <div className="min-h-screen bg-white dark:bg-navy-950 py-12 transition-colors">
            <div className="container mx-auto px-4">
                <Link to="/shop" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 dark:text-slate-400">
                    <ArrowLeft className="h-4 w-4" /> Back to shop
                </Link>

                <section className="grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-700 dark:bg-navy-900 lg:grid-cols-2 lg:p-10">
                    <div className="flex flex-col gap-4">
                        <div className="aspect-square overflow-hidden rounded-xl bg-slate-100 dark:bg-navy-800">
                            <Image src={selectedImage} alt={product.name} className="h-full w-full object-cover" fallbackText={product.name} />
                        </div>
                        {images.length > 1 && (
                            <div className="flex gap-3">
                                {images.map((image) => (
                                    <button
                                        key={image}
                                        type="button"
                                        onClick={() => setSelectedImage(image)}
                                        className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${selectedImage === image ? 'border-primary-500' : 'border-transparent'}`}
                                        aria-label={`View ${product.name} image`}
                                    >
                                        <Image src={image} alt="" className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-center">
                        <p className="mb-2 text-sm font-medium text-primary-600 dark:text-primary-400">{product.brand}</p>
                        <h1 className="text-3xl font-bold text-navy-900 dark:text-white">{product.name}</h1>
                        <div className="mt-4 flex items-center gap-2">
                            <div className="flex text-amber-400" aria-label={`${rating} out of 5 stars`}>
                                {Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-5 w-5 ${index < Math.round(rating) ? 'fill-current' : ''}`} />)}
                            </div>
                            <span className="text-sm text-slate-500 dark:text-slate-400">({product.reviewCount ?? 0} reviews)</span>
                        </div>
                        <div className="mt-6 flex items-baseline gap-3">
                            <span className="text-3xl font-bold text-navy-900 dark:text-white">{formatPrice(product.price)}</span>
                            {product.originalPrice && <span className="text-lg text-slate-400 line-through">{formatPrice(product.originalPrice)}</span>}
                        </div>

                        <dl className="mt-8 grid gap-3 border-y border-slate-200 py-6 text-sm dark:border-navy-700 sm:grid-cols-2">
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Brand: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.brand}</dd></div>
                            {product.specifications && Object.entries(product.specifications).slice(0, 2).map(([key, value]) => (
                                <div key={key}><dt className="inline capitalize text-slate-500 dark:text-slate-400">{key}: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{value}</dd></div>
                            ))}
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Stock: </dt><dd className={`inline font-medium ${isAvailable ? 'text-emerald-600' : 'text-red-600'}`}>{isAvailable ? `Available (${stock})` : 'Out of stock'}</dd></div>
                            <div><dt className="inline text-slate-500 dark:text-slate-400">SKU: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.sku}</dd></div>
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Condition: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.condition ?? 'New'}</dd></div>
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Warranty: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.warranty ?? 'Where applicable'}</dd></div>
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Shipping: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.shipping ?? 'Calculated at checkout'}</dd></div>
                            <div><dt className="inline text-slate-500 dark:text-slate-400">Returns: </dt><dd className="inline font-medium text-navy-900 dark:text-white">{product.returnPolicy ?? 'See store return policy'}</dd></div>
                        </dl>

                        <div className="mt-6 flex items-center gap-3">
                            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Quantity</span>
                            <div className="flex items-center rounded-lg border border-slate-200 dark:border-navy-700">
                                <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="p-2 text-navy-700 hover:text-primary-600 dark:text-slate-200" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                                <span className="min-w-10 text-center font-medium text-navy-900 dark:text-white">{quantity}</span>
                                <button type="button" onClick={() => setQuantity((current) => Math.min(stock, current + 1))} className="p-2 text-navy-700 hover:text-primary-600 dark:text-slate-200" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <button type="button" disabled={!isAvailable} onClick={() => { addToCart(product, quantity); setAdded(true); }} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50">
                                <ShoppingCart className="h-5 w-5" /> {added ? 'Added to Cart' : 'Add to Cart'}
                            </button>
                            <button type="button" onClick={() => isInWishlist(product.id) ? removeFromWishlist(product.id) : addToWishlist(product)} className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-3 font-semibold text-navy-800 transition-colors hover:border-red-300 hover:text-red-500 dark:border-navy-700 dark:text-slate-200">
                                <Heart className="h-5 w-5" fill={isInWishlist(product.id) ? 'currentColor' : 'none'} /> {isInWishlist(product.id) ? 'Saved' : 'Wishlist'}
                            </button>
                        </div>
                    </div>
                </section>

                <section className="mt-10 grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <h2 className="text-xl font-bold text-navy-900 dark:text-white">Description</h2>
                        <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{product.description}</p>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-navy-900 dark:text-white">Specifications</h2>
                        <dl className="mt-3 divide-y divide-slate-200 dark:divide-navy-700">
                            {product.specifications && Object.entries(product.specifications).map(([key, value]) => (
                                <div key={key} className="flex justify-between gap-4 py-2 text-sm"><dt className="capitalize text-slate-500 dark:text-slate-400">{key}</dt><dd className="text-right font-medium text-navy-900 dark:text-white">{value}</dd></div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section className="mt-10 border-t border-slate-200 pt-8 dark:border-navy-700">
                    <h2 className="text-xl font-bold text-navy-900 dark:text-white">Reviews</h2>
                    <p className="mt-3 text-slate-600 dark:text-slate-300">This product has {product.reviewCount ?? 0} customer reviews with an average rating of {rating.toFixed(1)} out of 5.</p>
                </section>
            </div>
        </div>
    );
};

export default ProductDetails;
