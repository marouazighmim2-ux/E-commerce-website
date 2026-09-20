import { useState, type FormEvent } from 'react';
import { CheckCircle, ShoppingCart } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';
import { formatPrice } from '../utils/formatPrice';
import { API_URL } from '../config/api';

const inputClass = 'mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-navy-900 outline-none transition-colors focus:border-primary-500 dark:border-navy-700 dark:bg-navy-800 dark:text-white';
const storeOptions = ['NoryFix El Eulma', 'NoryFix Setif Centre', 'NoryFix Bordj Bou Arreridj'];

const Checkout = () => {
    const { cartItems, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const [orderNumber, setOrderNumber] = useState<string | null>(null);
    const [form, setForm] = useState({
        fullName: user?.fullName ?? '',
        phone: user?.phone ?? '',
        wilaya: '',
        commune: '',
        address: '',
        storeName: storeOptions[0],
        notes: '',
        deliveryMethod: 'Delivery' as 'Delivery' | 'Store pickup',
    });
    const isDelivery = form.deliveryMethod === 'Delivery';
    const delivery = isDelivery && form.wilaya.trim() ? 600 : 0;
    const orderTotal = cartTotal + delivery;

    if (!user) return <Navigate to="/login?redirect=/checkout" replace />;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isDelivery) {
            if (!form.wilaya.trim()) {
                window.alert('Please enter your Wilaya.');
                return;
            }
            if (!form.commune.trim()) {
                window.alert('Please enter your Commune.');
                return;
            }
            if (!form.address.trim()) {
                window.alert('Please enter your delivery address.');
                return;
            }
        } else if (!form.storeName.trim()) {
            window.alert('Please choose a store for pickup.');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    items: cartItems.map(({ product, quantity }) => ({ productId: String(product.id), quantity })),
                    customerName: form.fullName,
                    phone: form.phone,
                    email: user.email,
                    deliveryMethod: form.deliveryMethod,
                    paymentMethod: 'Cash on Delivery',
                    wilaya: form.wilaya,
                    commune: form.commune,
                    address: form.address,
                    storeName: form.storeName,
                    notes: form.notes,
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                window.alert(result.message ?? 'Unable to create order.');
                return;
            }
            try {
                await clearCart();
            } catch {
                window.alert('Order created, but the cart could not be cleared. Please refresh your cart.');
            }
            setOrderNumber(result.data.orderNumber);
        } catch {
            window.alert('Unable to reach the order service. Please try again.');
        }
    };

    if (orderNumber) {
        return (
            <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950">
                <CheckCircle className="mx-auto h-16 w-16 text-emerald-500" />
                <h1 className="mt-6 text-3xl font-bold text-navy-900 dark:text-white">Order successfully created!</h1>
                <p className="mt-4 text-slate-500 dark:text-slate-400">Order Number:</p>
                <p className="mt-1 text-2xl font-bold text-primary-600">{orderNumber}</p>
                <p className="mx-auto mt-5 max-w-md text-sm text-amber-700 dark:text-amber-300">We will contact you on {form.phone} to arrange {form.deliveryMethod === 'Delivery' ? 'delivery to your address' : 'store pickup'}.</p>
                <Link to="/shop" className="mt-8 inline-block rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-500">Continue shopping</Link>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950">
                <ShoppingCart className="mx-auto h-12 w-12 text-slate-300" />
                <h1 className="mt-5 text-2xl font-bold text-navy-900 dark:text-white">Your cart is empty</h1>
                <Link to="/shop" className="mt-6 inline-block rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-500">Return to shop</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-12 dark:bg-navy-950">
            <div className="container mx-auto max-w-6xl px-4">
                <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Checkout</h1>
                <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
                    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900">
                        <h2 className="text-xl font-bold text-navy-900 dark:text-white">Cash on Delivery</h2>
                        <div className="mt-6 grid gap-5 sm:grid-cols-2">
                            <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Full Name *<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className={inputClass} /></label>
                            <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Phone Number *<input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} /></label>
                            {isDelivery ? (
                                <>
                                    <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Wilaya *<input required value={form.wilaya} onChange={(event) => setForm({ ...form, wilaya: event.target.value })} className={inputClass} /></label>
                                    <label className="text-sm font-medium text-navy-800 dark:text-slate-200">Commune *<input required value={form.commune} onChange={(event) => setForm({ ...form, commune: event.target.value })} className={inputClass} /></label>
                                    <label className="text-sm font-medium text-navy-800 dark:text-slate-200 sm:col-span-2">Address *<input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} className={inputClass} /></label>
                                </>
                            ) : (
                                <label className="text-sm font-medium text-navy-800 dark:text-slate-200 sm:col-span-2">Choose store *<select required value={form.storeName} onChange={(event) => setForm({ ...form, storeName: event.target.value })} className={inputClass}><option value="">Select a store</option>{storeOptions.map((store) => <option key={store} value={store}>{store}</option>)}</select></label>
                            )}
                            <label className="text-sm font-medium text-navy-800 dark:text-slate-200 sm:col-span-2">Notes<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows={3} className={inputClass} /></label>
                        </div>
                        <fieldset className="mt-6 rounded-lg bg-slate-50 p-4 dark:bg-navy-800"><legend className="font-medium text-navy-900 dark:text-white">Fulfilment</legend><div className="mt-2 flex gap-6 text-sm text-slate-600 dark:text-slate-300"><label><input type="radio" name="deliveryMethod" value="Delivery" checked={form.deliveryMethod === 'Delivery'} onChange={(event) => setForm({ ...form, deliveryMethod: event.target.value as 'Delivery' | 'Store pickup' })} className="mr-2" />Delivery</label><label><input type="radio" name="deliveryMethod" value="Store pickup" checked={form.deliveryMethod === 'Store pickup'} onChange={(event) => setForm({ ...form, deliveryMethod: event.target.value as 'Delivery' | 'Store pickup' })} className="mr-2" />Store pickup</label></div></fieldset><div className="mt-3 rounded-lg bg-slate-50 p-4 dark:bg-navy-800"><p className="font-medium text-navy-900 dark:text-white">Payment</p><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Cash on Delivery</p></div>
                        <button type="submit" className="mt-6 w-full rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-500">Confirm Order</button>
                    </form>

                    <aside className="h-fit rounded-2xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900">
                        <h2 className="text-xl font-bold text-navy-900 dark:text-white">Order Summary</h2>
                        <div className="mt-5 space-y-4">
                            {cartItems.map(({ product, quantity }) => <div key={product.id} className="flex justify-between gap-4 text-sm"><span className="text-slate-600 dark:text-slate-300">{product.name} x {quantity}</span><span className="font-medium text-navy-900 dark:text-white">{formatPrice(product.price * quantity)}</span></div>)}
                        </div>
                        <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-navy-700"><div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div><div className="flex justify-between"><span>Delivery</span><span>{formatPrice(delivery)}</span></div><div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold dark:border-navy-700"><span>Total</span><span className="text-primary-600">{formatPrice(orderTotal)}</span></div></div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
