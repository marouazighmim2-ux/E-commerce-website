import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { formatPrice } from '../utils/formatPrice';
import { useAuth } from '../context/useAuth';
import type { OrderRecord } from '../types/order';
import { API_URL } from '../config/api';

const MyOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user) return;
        fetch(`${API_URL}/orders`, { credentials: 'include', headers: { 'Content-Type': 'application/json' } })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.message ?? 'Unable to load orders.');
                setOrders(result.data as OrderRecord[]);
            })
            .catch((requestError: Error) => setError(requestError.message));
    }, [user]);

    if (!user) return <Navigate to="/login?redirect=/orders" replace />;
    return <div className="min-h-screen bg-white py-16 dark:bg-navy-950"><div className="container mx-auto max-w-4xl px-4"><h1 className="text-3xl font-bold text-navy-900 dark:text-white">My Orders</h1>{error ? <p role="alert" className="mt-8 text-red-600">{error}</p> : orders.length === 0 ? <div className="py-20 text-center"><Package className="mx-auto h-12 w-12 text-slate-300" /><p className="mt-4 text-slate-500 dark:text-slate-400">No orders yet.</p><Link to="/shop" className="mt-6 inline-block rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white">Shop now</Link></div> : <div className="mt-8 space-y-4">{orders.map((order) => <div key={order.orderNumber} className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 dark:border-navy-700 dark:bg-navy-900 sm:flex-row sm:items-center"><div><p className="font-bold text-navy-900 dark:text-white">{order.orderNumber}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><div><p className="font-bold text-primary-600">{formatPrice(Number(order.total))}</p><p className={order.status === 'CANCELLED' ? 'text-red-600' : 'text-amber-600'}>Status: {order.status}</p></div><Link to={`/orders/${order.orderNumber}`} className="rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-medium text-navy-800 dark:border-navy-700 dark:text-slate-200">View Order</Link></div>)}</div>}</div></div>;
};

export default MyOrders;
