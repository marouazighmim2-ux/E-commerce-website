import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Image from '../components/ui/Image';
import { useCart } from '../context/useCart';
import { formatPrice } from '../utils/formatPrice';

const Cart = () => {
    const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart, loading, error } = useCart();
    const delivery = cartItems.length > 0 ? 600 : 0;
    const discount = cartTotal >= 50000 ? 2000 : 0;
    const total = cartTotal + delivery - discount;

    return (
        <div className="min-h-screen bg-white dark:bg-navy-950 py-12 transition-colors">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Your Cart</h1>
                    {cartItems.length > 0 && <button type="button" onClick={clearCart} className="text-sm font-medium text-red-600 hover:text-red-500">Clear cart</button>}
                </div>
                {loading && <p className="mt-5 text-sm text-slate-500">Loading cart...</p>}{error && <p role="alert" className="mt-5 text-sm text-red-600">{error}</p>}

                {loading ? null : cartItems.length === 0 ? (
                    <div className="py-24 text-center">
                        <ShoppingCart className="mx-auto h-12 w-12 text-slate-300" />
                        <p className="mt-4 text-slate-500 dark:text-slate-400">Your cart is empty.</p>
                        <Link to="/shop" className="mt-6 inline-block rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Continue shopping</Link>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
                        <div className="space-y-4">
                            {cartItems.map(({ product, quantity }) => (
                                <div key={product.id} className="flex gap-4 rounded-xl border border-slate-200 p-4 dark:border-navy-700 dark:bg-navy-900">
                                    <Link to={`/shop/product/${product.id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-navy-800">
                                        <Image src={product.image} alt={product.name} className="h-full w-full object-cover" />
                                    </Link>
                                    <div className="min-w-0 flex-1">
                                        <Link to={`/shop/product/${product.id}`} className="font-semibold text-navy-900 hover:text-primary-600 dark:text-white">{product.name}</Link>
                                        <p className="mt-1 font-bold text-navy-900 dark:text-white">{formatPrice(product.price)}</p>
                                        <div className="mt-3 flex items-center justify-between gap-3">
                                            <div className="flex items-center rounded-lg border border-slate-200 dark:border-navy-700">
                                                <button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} className="p-1.5 text-navy-700 hover:text-primary-600 dark:text-slate-200" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
                                                <span className="min-w-8 text-center text-sm text-navy-900 dark:text-white">{quantity}</span>
                                                <button type="button" onClick={() => updateQuantity(product.id, quantity + 1)} className="p-1.5 text-navy-700 hover:text-primary-600 dark:text-slate-200" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
                                            </div>
                                            <button type="button" onClick={() => removeFromCart(product.id)} className="text-slate-400 hover:text-red-500" aria-label={`Remove ${product.name}`}><Trash2 className="h-4 w-4" /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <aside className="h-fit rounded-xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900">
                            <h2 className="text-lg font-bold text-navy-900 dark:text-white">Order Summary</h2>
                            <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-navy-700"><div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Subtotal</span><span>{formatPrice(cartTotal)}</span></div><div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Delivery</span><span>{formatPrice(delivery)}</span></div><div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div><div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold dark:border-navy-700"><span>Total</span><span>{formatPrice(total)}</span></div></div>
                            <Link to="/checkout" className="mt-6 block w-full rounded-lg bg-primary-600 px-5 py-3 text-center font-semibold text-white hover:bg-primary-500">Checkout</Link>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
