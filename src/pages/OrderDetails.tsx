import { useEffect, useState } from 'react';
import { ArrowLeft, Ban, Package } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import type { OrderRecord } from '../types/order';
import { formatPrice } from '../utils/formatPrice';
import Image from '../components/ui/Image';
import { API_URL } from '../config/api';

const OrderDetails = () => {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const { user } = useAuth();
    const [error, setError] = useState('');
    const [order, setOrder] = useState<OrderRecord | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (!user || !orderNumber) return;
        fetch(`${API_URL}/orders/${encodeURIComponent(orderNumber)}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' } })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.message ?? 'Order not found.');
                setOrder(result.data as OrderRecord);
            })
            .catch((requestError: Error) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, [orderNumber, user]);

    if (!user) return <Navigate to={`/login?redirect=/orders/${orderNumber ?? ''}`} replace />;
    if (loading) return <div className="min-h-screen px-4 py-24 text-center">Loading order...</div>;
    if (!order) return <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950"><Package className="mx-auto h-12 w-12 text-slate-300" /><h1 className="mt-5 text-2xl font-bold">{error || 'Order not found'}</h1><Link to="/orders" className="mt-6 inline-flex items-center gap-2 text-primary-600"><ArrowLeft className="h-4 w-4" /> Back to orders</Link></div>;

    const status = order.status ?? 'PENDING';
    const canCancel = status === 'PENDING' || status === 'CONFIRMED';
    const cancelOrder = async () => {
        if (!canCancel) return;
        const response = await fetch(`${API_URL}/orders/${encodeURIComponent(order.orderNumber)}/cancel`, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' } });
        const result = await response.json();
        if (!response.ok) { setError(result.message ?? 'Unable to cancel order.'); return; }
        setOrder(result.data as OrderRecord);
        setError('');
    };

    return (
        <div className="min-h-screen bg-white py-16 dark:bg-navy-950"><div className="container mx-auto max-w-3xl px-4">
            <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600"><ArrowLeft className="h-4 w-4" /> Back to orders</Link>
            <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-3xl font-bold">Order {order.orderNumber}</h1><p className="mt-2 text-sm text-slate-500">Placed {new Date(order.createdAt).toLocaleDateString('en-GB')}</p></div><span className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{status}</span></div>
            <div className="mt-8 space-y-4">{order.items?.map((item) => <div key={item.id} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-navy-700 dark:bg-navy-900"><div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg"><Image src={item.product?.images[0]?.url} alt={item.productName} className="h-full w-full object-cover" /></div><div className="min-w-0 flex-1"><p className="font-semibold">{item.productName}</p><p className="mt-1 text-sm text-slate-500">Quantity: {item.quantity}</p></div><p className="font-semibold">{formatPrice(Number(item.subtotal))}</p></div>)}</div>
            <div className="mt-8 rounded-xl border border-slate-200 p-6 dark:border-navy-700 dark:bg-navy-900"><h2 className="text-lg font-bold">Delivery Information</h2><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-slate-500">Customer</dt><dd>{order.customerName}</dd></div><div><dt className="text-slate-500">Phone</dt><dd>{order.phone}</dd></div><div><dt className="text-slate-500">Wilaya</dt><dd>{order.wilaya || '-'}</dd></div><div><dt className="text-slate-500">Commune</dt><dd>{order.commune || '-'}</dd></div><div className="sm:col-span-2"><dt className="text-slate-500">Address</dt><dd>{order.address || order.storeName || '-'}</dd></div><div><dt className="text-slate-500">Fulfilment</dt><dd>{order.deliveryMethod}</dd></div><div><dt className="text-slate-500">Payment</dt><dd>{order.paymentMethod}</dd></div></dl></div>
            <div className="mt-6 flex justify-between border-t border-slate-200 pt-5 text-lg font-bold"><span>Total</span><span className="text-primary-600">{formatPrice(Number(order.total))}</span></div>

            {canCancel && <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-800"><p className="font-semibold">Delivery notice</p><p className="mt-1 text-sm">We will contact you to arrange delivery or store pickup.</p><button type="button" onClick={cancelOrder} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700"><Ban className="h-4 w-4" /> Cancel order</button>{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}</div>}
        </div></div>
    );
};

export default OrderDetails;
