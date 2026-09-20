import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { OrderStatus } from '../types/order';
import type { AdminOrder } from '../types/adminOrder';
import type { AdminInventoryMovement, AdminInventoryProduct } from '../types/adminInventory';
import { getAdminCustomer, getAdminCustomers, customerRequestError, type AdminCustomer } from '../api/adminCustomerApi';
import { getAdminRepair, getAdminRepairs, repairRequestError, updateAdminRepairStatus, type AdminRepair, type AdminRepairStatus } from '../api/adminRepairApi';
import { getAdminMessage, getAdminMessages, messageRequestError, type AdminMessage } from '../api/adminMessageApi';
import { getAdminOrder, getAdminOrders, updateAdminOrderStatus } from '../services/adminOrderApi';
import { getAdminInventory, getInventoryMovements, updateProductStock } from '../services/adminInventoryApi';
import { createAdminProduct, deleteAdminProduct, getAdminProducts, getProductCategories, productRequestError, updateAdminProduct, type AdminProduct, type AdminProductCategory, type AdminProductInput } from '../api/adminProductApi';
import { formatPrice } from '../utils/formatPrice';

type ProductFormState = {
    name: string;
    slug: string;
    sku: string;
    brand: string;
    model: string;
    categoryId: string;
    price: string;
    originalPrice: string;
    stock: string;
    description: string;
    specifications: string;
    warranty: string;
    shipping: string;
    returnPolicy: string;
    imageUrls: string;
    isDeal: boolean;
    isFeatured: boolean;
};

const emptyProductForm: ProductFormState = {
    name: '', slug: '', sku: '', brand: '', model: '', categoryId: '', price: '', originalPrice: '', stock: '0',
    description: '', specifications: '', warranty: '', shipping: '', returnPolicy: '', imageUrls: '', isDeal: false, isFeatured: false,
};

const productFormFrom = (product: AdminProduct): ProductFormState => ({
    name: product.name,
    slug: product.slug,
    sku: product.sku ?? '',
    brand: product.brand ?? '',
    model: product.model ?? '',
    categoryId: product.categoryId,
    price: String(product.price),
    originalPrice: product.originalPrice === null ? '' : String(product.originalPrice),
    stock: String(product.stock),
    description: product.description ?? '',
    specifications: product.specifications ?? '',
    warranty: product.warranty ?? '',
    shipping: product.shipping ?? '',
    returnPolicy: product.returnPolicy ?? '',
    imageUrls: product.images.map((image) => image.url).join('\n'),
    isDeal: product.isDeal,
    isFeatured: product.isFeatured,
});

const toProductInput = (form: ProductFormState): AdminProductInput => ({
    name: form.name.trim(),
    slug: form.slug.trim() || undefined,
    sku: form.sku.trim() || undefined,
    brand: form.brand.trim() || undefined,
    model: form.model.trim() || undefined,
    categoryId: form.categoryId,
    price: Number(form.price),
    originalPrice: form.originalPrice.trim() ? Number(form.originalPrice) : null,
    stock: Number(form.stock),
    description: form.description.trim() || undefined,
    specifications: form.specifications.trim() || undefined,
    warranty: form.warranty.trim() || undefined,
    shipping: form.shipping.trim() || undefined,
    returnPolicy: form.returnPolicy.trim() || undefined,
    isDeal: form.isDeal,
    isFeatured: form.isFeatured,
    images: form.imageUrls.split('\n').map((url) => url.trim()).filter(Boolean).map((url, index) => ({ url, sortOrder: index })),
});

const nextOrderStatuses = (current: OrderStatus): OrderStatus[] => {
    const next: Record<OrderStatus, OrderStatus[]> = {
        PENDING: ['CONFIRMED', 'CANCELLED'],
        CONFIRMED: ['PREPARING', 'CANCELLED'],
        PREPARING: ['READY'],
        READY: ['OUT_FOR_DELIVERY'],
        OUT_FOR_DELIVERY: ['DELIVERED'],
        DELIVERED: [],
        CANCELLED: [],
    };
    return [current, ...next[current]];
};

const Admin = () => {
    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState('');
    const [orderActionError, setOrderActionError] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
    const [orderDetailLoading, setOrderDetailLoading] = useState(false);
    const [customers, setCustomers] = useState<AdminCustomer[]>([]);
    const [customersLoading, setCustomersLoading] = useState(true);
    const [customersError, setCustomersError] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
    const [customerDetailLoading, setCustomerDetailLoading] = useState(false);
    const [customerDetailError, setCustomerDetailError] = useState('');
    const [repairs, setRepairs] = useState<AdminRepair[]>([]);
    const [repairsLoading, setRepairsLoading] = useState(true);
    const [repairsError, setRepairsError] = useState('');
    const [repairSearch, setRepairSearch] = useState('');
    const [selectedRepair, setSelectedRepair] = useState<AdminRepair | null>(null);
    const [repairDetailLoading, setRepairDetailLoading] = useState(false);
    const [repairDetailError, setRepairDetailError] = useState('');
    const [updatingRepairId, setUpdatingRepairId] = useState<string | null>(null);
    const [messages, setMessages] = useState<AdminMessage[]>([]);
    const [messagesLoading, setMessagesLoading] = useState(true);
    const [messagesError, setMessagesError] = useState('');
    const [messageSearch, setMessageSearch] = useState('');
    const [selectedMessage, setSelectedMessage] = useState<AdminMessage | null>(null);
    const [messageDetailLoading, setMessageDetailLoading] = useState(false);
    const [messageDetailError, setMessageDetailError] = useState('');
    const [inventoryProducts, setInventoryProducts] = useState<AdminInventoryProduct[]>([]);
    const [inventoryMovements, setInventoryMovements] = useState<AdminInventoryMovement[]>([]);
    const [inventoryLoading, setInventoryLoading] = useState(true);
    const [movementsLoading, setMovementsLoading] = useState(true);
    const [inventoryError, setInventoryError] = useState('');
    const [movementsError, setMovementsError] = useState('');
    const [inventoryActionError, setInventoryActionError] = useState('');
    const [inventorySearch, setInventorySearch] = useState('');
    const [inventoryCategory, setInventoryCategory] = useState('');
    const [lowStockOnly, setLowStockOnly] = useState(false);
    const [outOfStockOnly, setOutOfStockOnly] = useState(false);
    const [adjustmentType, setAdjustmentType] = useState<'RESTOCK' | 'ADJUSTMENT'>('RESTOCK');
    const [adjustmentQuantities, setAdjustmentQuantities] = useState<Record<string, string>>({});
    const [adjustmentReasons, setAdjustmentReasons] = useState<Record<string, string>>({});
    const [adjustingProductId, setAdjustingProductId] = useState<string | null>(null);
    const [products, setProducts] = useState<AdminProduct[]>([]);
    const [productCategories, setProductCategories] = useState<AdminProductCategory[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState('');
    const [productActionError, setProductActionError] = useState('');
    const [productSuccess, setProductSuccess] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [productCategory, setProductCategory] = useState('');
    const [productPage, setProductPage] = useState(1);
    const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products' | 'inventory' | 'customers' | 'repairs' | 'messages'>('overview');
    const [productForm, setProductForm] = useState<ProductFormState>(emptyProductForm);
    const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
    const [productFormOpen, setProductFormOpen] = useState(false);
    const [productSaving, setProductSaving] = useState(false);
    const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
    useEffect(() => {
        getAdminOrders()
            .then(setOrders)
            .catch((error: Error & { status?: number }) => {
                setOrdersError(error.status === 401 ? 'Your admin session has expired.' : error.status === 403 ? 'Admin access is required.' : error.message);
            })
            .finally(() => setOrdersLoading(false));
    }, []);

    const loadCustomers = async () => {
        setCustomersLoading(true);
        setCustomersError('');
        try {
            setCustomers(await getAdminCustomers());
        } catch (error) {
            setCustomersError(customerRequestError(error, 'Unable to load customers.'));
        } finally {
            setCustomersLoading(false);
        }
    };

    useEffect(() => {
        void loadCustomers();
    }, []);

    const loadRepairs = async () => {
        setRepairsLoading(true);
        setRepairsError('');
        try {
            setRepairs(await getAdminRepairs());
        } catch (error) {
            setRepairsError(repairRequestError(error, 'Unable to load repairs.'));
        } finally {
            setRepairsLoading(false);
        }
    };

    useEffect(() => {
        void loadRepairs();
    }, []);

    const loadMessages = async () => {
        setMessagesLoading(true);
        setMessagesError('');
        try {
            setMessages(await getAdminMessages());
        } catch (error) {
            setMessagesError(messageRequestError(error, 'Unable to load messages.'));
        } finally {
            setMessagesLoading(false);
        }
    };

    useEffect(() => {
        void loadMessages();
    }, []);

    useEffect(() => {
        setInventoryLoading(true);
        getAdminInventory({ search: inventorySearch, category: inventoryCategory, lowStock: lowStockOnly, outOfStock: outOfStockOnly })
            .then(setInventoryProducts)
            .catch((error: Error & { status?: number }) => setInventoryError(error.status === 401 ? 'Your admin session has expired.' : error.status === 403 ? 'Admin access is required.' : error.message))
            .finally(() => setInventoryLoading(false));
    }, [inventorySearch, inventoryCategory, lowStockOnly, outOfStockOnly]);

    useEffect(() => {
        getInventoryMovements()
            .then(setInventoryMovements)
            .catch((error: Error & { status?: number }) => setMovementsError(error.status === 401 ? 'Your admin session has expired.' : error.status === 403 ? 'Admin access is required.' : error.message))
            .finally(() => setMovementsLoading(false));
    }, []);

    const loadProducts = async () => {
        setProductsLoading(true);
        setProductsError('');
        try {
            const [loadedProducts, loadedCategories] = await Promise.all([getAdminProducts(), getProductCategories()]);
            setProducts(loadedProducts);
            setProductCategories(loadedCategories);
        } catch (error) {
            setProductsError(productRequestError(error, 'Unable to load products.'));
        } finally {
            setProductsLoading(false);
        }
    };

    useEffect(() => {
        void loadProducts();
    }, []);

    const adjustStock = async (product: AdminInventoryProduct) => {
        const quantity = Number(adjustmentQuantities[product.id]);
        const reason = adjustmentReasons[product.id]?.trim() ?? '';
        if (!Number.isInteger(quantity) || quantity === 0) {
            setInventoryActionError('Quantity must be a non-zero integer.');
            return;
        }
        if (adjustmentType === 'RESTOCK' && quantity < 0) {
            setInventoryActionError('RESTOCK quantity must be positive.');
            return;
        }
        if (!reason) {
            setInventoryActionError('A reason is required for stock adjustments.');
            return;
        }
        if (adjustmentType === 'ADJUSTMENT' && product.stock + quantity < 0) {
            setInventoryActionError('This adjustment would make stock negative.');
            return;
        }
        setInventoryActionError('');
        setAdjustingProductId(product.id);
        try {
            const movement = await updateProductStock(product.id, { quantity, type: adjustmentType, reason });
            setInventoryProducts((current) => current.map((item) => item.id === product.id ? { ...item, stock: movement.newStock } : item));
            setInventoryMovements((current) => [movement, ...current]);
            setAdjustmentQuantities((current) => ({ ...current, [product.id]: '' }));
            setAdjustmentReasons((current) => ({ ...current, [product.id]: '' }));
        } catch (error) {
            const requestError = error as Error & { status?: number };
            setInventoryActionError(requestError.status === 401 ? 'Your admin session has expired.' : requestError.status === 403 ? 'Admin access is required.' : requestError.message);
        } finally {
            setAdjustingProductId(null);
        }
    };

    const updateOrder = async (orderId: string, status: OrderStatus) => {
        setOrderActionError('');
        try {
            const updated = await updateAdminOrderStatus(orderId, status);
            setOrders((current) => current.map((order) => order.id === orderId ? updated : order));
            setSelectedOrder((current) => current?.id === orderId ? updated : current);
        } catch (error) {
            const requestError = error as Error & { status?: number };
            setOrderActionError(requestError.status === 401 ? 'Your admin session has expired.' : requestError.status === 403 ? 'Admin access is required.' : requestError.message);
        }
    };

    const openOrder = async (orderId: string) => {
        setOrderActionError('');
        setOrderDetailLoading(true);
        try {
            setSelectedOrder(await getAdminOrder(orderId));
        } catch (error) {
            const requestError = error as Error & { status?: number };
            setOrderActionError(requestError.status === 401 ? 'Your admin session has expired.' : requestError.status === 403 ? 'Admin access is required.' : requestError.message);
        } finally {
            setOrderDetailLoading(false);
        }
    };

    const openCustomer = async (customerId: string) => {
        setSelectedCustomer(null);
        setCustomerDetailError('');
        setCustomerDetailLoading(true);
        try {
            setSelectedCustomer(await getAdminCustomer(customerId));
        } catch (error) {
            setCustomerDetailError(customerRequestError(error, 'Unable to load customer details.'));
        } finally {
            setCustomerDetailLoading(false);
        }
    };

    const openProductForm = (product?: AdminProduct) => {
        setProductActionError('');
        setProductSuccess('');
        setEditingProduct(product ?? null);
        setProductForm(product ? productFormFrom(product) : { ...emptyProductForm, categoryId: productCategories[0]?.id ?? '' });
        setProductFormOpen(true);
    };

    const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (productSaving) return;
        const input = toProductInput(productForm);
        if (!input.name || !input.categoryId || !Number.isFinite(input.price) || input.price <= 0 || !Number.isInteger(input.stock) || input.stock < 0) {
            setProductActionError('Name, category, positive price, and a non-negative whole-number stock value are required.');
            return;
        }

        setProductSaving(true);
        setProductActionError('');
        setProductSuccess('');
        try {
            if (editingProduct) {
                const updateInput = { ...input };
                delete updateInput.images;
                await updateAdminProduct(editingProduct.id, updateInput);
                setProductSuccess('Product updated successfully.');
            } else {
                await createAdminProduct(input);
                setProductSuccess('Product created successfully.');
            }
            await loadProducts();
            setProductFormOpen(false);
            setEditingProduct(null);
        } catch (error) {
            setProductActionError(productRequestError(error, 'Unable to save product.'));
        } finally {
            setProductSaving(false);
        }
    };

    const deleteProduct = async (product: AdminProduct) => {
        if (deletingProductId) return;
        if (!window.confirm(`Delete ${product.name}?`)) return;
        setDeletingProductId(product.id);
        setProductActionError('');
        setProductSuccess('');
        try {
            await deleteAdminProduct(product.id);
            await loadProducts();
            setProductSuccess('Product deleted successfully.');
        } catch (error) {
            setProductActionError(productRequestError(error, 'Unable to delete product. Existing orders may prevent deletion.'));
        } finally {
            setDeletingProductId(null);
        }
    };

    const openRepair = async (repairId: string) => {
        setSelectedRepair(null);
        setRepairDetailError('');
        setRepairDetailLoading(true);
        try {
            setSelectedRepair(await getAdminRepair(repairId));
        } catch (error) {
            setRepairDetailError(repairRequestError(error, 'Unable to load repair details.'));
        } finally {
            setRepairDetailLoading(false);
        }
    };

    const updateRepairStatus = async (repair: AdminRepair, status: AdminRepairStatus) => {
        if (updatingRepairId || status === repair.status) return;
        setUpdatingRepairId(repair.id);
        setRepairsError('');
        try {
            const updated = await updateAdminRepairStatus(repair.id, status);
            setRepairs((current) => current.map((item) => item.id === updated.id ? updated : item));
            setSelectedRepair((current) => current?.id === updated.id ? updated : current);
        } catch (error) {
            setRepairsError(repairRequestError(error, 'Unable to update repair status.'));
        } finally {
            setUpdatingRepairId(null);
        }
    };

    const nextRepairStatuses = (status: AdminRepairStatus): AdminRepairStatus[] => {
        const next: Record<AdminRepairStatus, AdminRepairStatus[]> = {
            PENDING: ['CONFIRMED', 'CANCELLED'],
            CONFIRMED: ['DEVICE_RECEIVED', 'CANCELLED'],
            DEVICE_RECEIVED: ['DIAGNOSING', 'CANCELLED'],
            DIAGNOSING: ['WAITING_APPROVAL', 'CANCELLED'],
            WAITING_APPROVAL: ['IN_REPAIR', 'CANCELLED'],
            IN_REPAIR: ['READY', 'CANCELLED'],
            READY: ['DELIVERED', 'CANCELLED'],
            DELIVERED: [],
            CANCELLED: [],
        };
        return [status, ...next[status]];
    };

    const openMessage = async (messageId: string) => {
        setSelectedMessage(null);
        setMessageDetailError('');
        setMessageDetailLoading(true);
        try {
            setSelectedMessage(await getAdminMessage(messageId));
        } catch (error) {
            setMessageDetailError(messageRequestError(error, 'Unable to load message details.'));
        } finally {
            setMessageDetailLoading(false);
        }
    };

    const stats = [
        ['Pending Orders', orders.filter((order) => (order.status ?? 'PENDING') === 'PENDING').length],
        ['Active Repairs', repairs.filter((repair) => !['DELIVERED', 'CANCELLED'].includes(repair.status)).length],
        ['Low Stock', inventoryProducts.filter((product) => product.stock <= 2).length],
        ['Messages', messages.length],
    ] as const;

    const adminTabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'orders', label: 'Orders' },
        { id: 'products', label: 'Products' },
        { id: 'inventory', label: 'Inventory' },
        { id: 'customers', label: 'Customers' },
        { id: 'repairs', label: 'Repairs' },
        { id: 'messages', label: 'Messages' },
    ] as const;

    const visibleProducts = useMemo(() => products.filter((product) => {
        const query = productSearch.trim().toLowerCase();
        const matchesSearch = !query || [product.name, product.brand, product.sku, product.model].some((value) => value?.toLowerCase().includes(query));
        return matchesSearch && (!productCategory || product.category?.slug === productCategory);
    }), [productCategory, productSearch, products]);

    const productsPerPage = 20;
    const totalProductPages = Math.max(1, Math.ceil(visibleProducts.length / productsPerPage));
    const safeProductPage = Math.min(productPage, totalProductPages);
    const paginatedProducts = useMemo(() => {
        if (visibleProducts.length === 0) {
            return [];
        }
        const startIndex = (safeProductPage - 1) * productsPerPage;
        return visibleProducts.slice(startIndex, startIndex + productsPerPage);
    }, [safeProductPage, productsPerPage, visibleProducts]);

    useEffect(() => {
        setProductPage(1);
    }, [productCategory, productSearch]);

    useEffect(() => {
        if (productPage > totalProductPages) {
            setProductPage(totalProductPages);
        }
    }, [productPage, totalProductPages]);

    const visibleCustomers = customers.filter((customer) => {
        const query = customerSearch.trim().toLowerCase();
        return !query || [customer.fullName, customer.email, customer.phone].some((value) => value?.toLowerCase().includes(query));
    });

    const visibleRepairs = repairs.filter((repair) => {
        const query = repairSearch.trim().toLowerCase();
        return !query || [repair.repairNumber, repair.service, repair.deviceType, repair.deviceBrand, repair.deviceModel, repair.problem, repair.customer?.fullName, repair.customer?.email].some((value) => value?.toLowerCase().includes(query));
    });

    const visibleMessages = messages.filter((message) => {
        const query = messageSearch.trim().toLowerCase();
        return !query || [message.name, message.email, message.phone, message.message, message.status].some((value) => value?.toLowerCase().includes(query));
    });

    const tabContent = (() => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="space-y-10">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-navy-700 dark:bg-navy-900"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-primary-600">{value}</p></div>)}</div>
                        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900">
                            <h2 className="text-xl font-bold">Overview</h2>
                            <p className="mt-2 text-sm text-slate-500">Use the tabs to move between orders, inventory, products, customers, repairs, and messages without scrolling through the entire admin dashboard.</p>
                        </div>
                    </div>
                );
            case 'orders':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Orders</h2>{ordersLoading && <span className="text-sm text-slate-500">Loading orders...</span>}</div></div>{ordersError ? <p role="alert" className="mt-5 text-sm text-red-600">{ordersError}</p> : orderActionError ? <p role="alert" className="mt-5 text-sm text-red-600">{orderActionError}</p> : null}<div className="mt-5 space-y-3">{!ordersLoading && !ordersError && orders.length === 0 ? <p className="text-slate-500">No orders yet.</p> : orders.map((order) => <div key={order.id} className="flex flex-col justify-between gap-3 border-b border-slate-200 py-4 last:border-0 dark:border-navy-700 sm:flex-row sm:items-center"><div><button type="button" onClick={() => openOrder(order.id)} className="font-semibold text-left hover:text-primary-600">{order.orderNumber}</button><p className="text-sm text-slate-500">{order.customerName} · {formatPrice(Number(order.total))}</p></div><div className="flex items-center gap-3"><span className="text-xs text-slate-500">{order.status.replaceAll('_', ' ')}</span><select value={order.status} onChange={(event) => void updateOrder(order.id, event.target.value as OrderStatus)} disabled={nextOrderStatuses(order.status).length === 1} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800">{nextOrderStatuses(order.status).map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></div></div>)}</div>{orderDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading order details...</p>}{selectedOrder && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">Order {selectedOrder.orderNumber}</h3><p className="text-sm text-slate-600">{selectedOrder.customerName} · {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString('en-GB') : 'Date unavailable'}</p></div><button type="button" onClick={() => setSelectedOrder(null)} className="text-sm font-semibold text-slate-500">Close</button></div><div className="mt-4 space-y-2 text-sm"><p><span className="font-semibold">Email:</span> {selectedOrder.customerEmail}</p><p><span className="font-semibold">Address:</span> {selectedOrder.shippingAddress}</p><p><span className="font-semibold">Total:</span> {formatPrice(Number(selectedOrder.total))}</p></div>{selectedOrder.items.length > 0 && <div className="mt-4 space-y-2"><h4 className="font-semibold">Items</h4>{selectedOrder.items.map((item) => <div key={`${selectedOrder.id}-${item.productId}`} className="flex items-center justify-between gap-3 border-t border-slate-200 pt-2 dark:border-navy-700"><span>{item.name} × {item.quantity}</span><span>{formatPrice(Number(item.price) * item.quantity)}</span></div>)}</div>}</div>}</section>
                );
            case 'products':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900">
                        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Products</h2><p className="mt-1 text-sm text-slate-500">Products are managed in the PostgreSQL catalogue.</p></div><button type="button" onClick={() => openProductForm()} className="rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={productsLoading || productSaving}>Add product</button></div>
                        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]"><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search name, brand, model, or SKU" className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select value={productCategory} onChange={(event) => setProductCategory(event.target.value)} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">All categories</option>{productCategories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></div>
                        {productsLoading && <p className="mt-5 text-sm text-slate-500">Loading products...</p>}
                        {productsError && <p role="alert" className="mt-5 text-sm text-red-600">{productsError}</p>}
                        {productActionError && <p role="alert" className="mt-5 text-sm text-red-600">{productActionError}</p>}
                        {productSuccess && <p role="status" className="mt-5 text-sm text-green-600">{productSuccess}</p>}
                        {!productsLoading && !productsError && visibleProducts.length === 0 && <p className="mt-5 text-slate-500">{products.length === 0 ? 'No products found in PostgreSQL.' : 'No products match these filters.'}</p>}
                        {!productsLoading && !productsError && visibleProducts.length > 0 && (
                            <>
                                <div className="mt-5 text-sm text-slate-500">
                                    Showing {Math.min((safeProductPage - 1) * productsPerPage + 1, visibleProducts.length)}–{Math.min(safeProductPage * productsPerPage, visibleProducts.length)} of {visibleProducts.length} products
                                </div>
                                <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Actions</th></tr></thead><tbody>{paginatedProducts.map((product) => <tr key={product.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{product.name}</p><p className="text-xs text-slate-500">{product.brand ?? 'No brand'} · SKU: {product.sku ?? 'Not set'}</p></td><td className="px-3 py-4">{product.category?.name ?? product.category?.slug ?? 'Uncategorized'}</td><td className="px-3 py-4">{formatPrice(Number(product.price))}{product.originalPrice !== null && <span className="ml-2 text-xs text-slate-400 line-through">{formatPrice(Number(product.originalPrice))}</span>}</td><td className="px-3 py-4">{product.stock}</td><td className="px-3 py-4"><span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span><div className="mt-1 flex gap-2 text-xs text-slate-500">{product.isFeatured && <span>Featured</span>}{product.isDeal && <span>Deal</span>}</div></td><td className="px-3 py-4"><div className="flex gap-3"><button type="button" onClick={() => openProductForm(product)} className="font-semibold text-primary-600" disabled={deletingProductId !== null}>Edit</button><button type="button" onClick={() => void deleteProduct(product)} className="font-semibold text-red-600 disabled:opacity-50" disabled={deletingProductId !== null}>{deletingProductId === product.id ? 'Deleting...' : 'Delete'}</button></div></td></tr>)}</tbody></table></div>
                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                    <div className="text-sm text-slate-500">Page {safeProductPage} of {totalProductPages}</div>
                                    <div className="flex items-center gap-2">
                                        <button type="button" onClick={() => setProductPage((current) => Math.max(1, current - 1))} disabled={safeProductPage === 1} className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-50">Previous</button>
                                        <span className="text-sm font-medium">{safeProductPage}</span>
                                        <button type="button" onClick={() => setProductPage((current) => Math.min(totalProductPages, current + 1))} disabled={safeProductPage === totalProductPages} className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-50">Next</button>
                                    </div>
                                </div>
                            </>
                        )}
                        {productFormOpen && <form onSubmit={(event) => void saveProduct(event)} className="mt-8 border-t border-slate-200 pt-6 dark:border-navy-700"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">{editingProduct ? 'Edit product' : 'Add product'}</h3><button type="button" onClick={() => setProductFormOpen(false)} className="text-sm font-semibold text-slate-500" disabled={productSaving}>Cancel</button></div><div className="mt-4 grid gap-3 md:grid-cols-2"><input required name="name" value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} placeholder="Name" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select required value={productForm.categoryId} onChange={(event) => setProductForm((current) => ({ ...current, categoryId: event.target.value }))} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">Select category</option>{productCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><input name="slug" value={productForm.slug} onChange={(event) => setProductForm((current) => ({ ...current, slug: event.target.value }))} placeholder="Slug (optional)" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="sku" value={productForm.sku} onChange={(event) => setProductForm((current) => ({ ...current, sku: event.target.value }))} placeholder="SKU" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="brand" value={productForm.brand} onChange={(event) => setProductForm((current) => ({ ...current, brand: event.target.value }))} placeholder="Brand" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="model" value={productForm.model} onChange={(event) => setProductForm((current) => ({ ...current, model: event.target.value }))} placeholder="Model" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input required name="price" type="number" min="0" step="0.01" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value }))} placeholder="Price" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="originalPrice" type="number" min="0" step="0.01" value={productForm.originalPrice} onChange={(event) => setProductForm((current) => ({ ...current, originalPrice: event.target.value }))} placeholder="Original price" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input required name="stock" type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm((current) => ({ ...current, stock: event.target.value }))} placeholder="Stock" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><textarea name="description" value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><textarea name="specifications" value={productForm.specifications} onChange={(event) => setProductForm((current) => ({ ...current, specifications: event.target.value }))} placeholder="Specifications" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><textarea name="warranty" value={productForm.warranty} onChange={(event) => setProductForm((current) => ({ ...current, warranty: event.target.value }))} placeholder="Warranty" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><textarea name="shipping" value={productForm.shipping} onChange={(event) => setProductForm((current) => ({ ...current, shipping: event.target.value }))} placeholder="Shipping" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><textarea name="returnPolicy" value={productForm.returnPolicy} onChange={(event) => setProductForm((current) => ({ ...current, returnPolicy: event.target.value }))} placeholder="Return policy" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><textarea name="imageUrls" value={productForm.imageUrls} onChange={(event) => setProductForm((current) => ({ ...current, imageUrls: event.target.value }))} placeholder="Image URLs, one per line" className="min-h-[80px] rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={productForm.isDeal} onChange={(event) => setProductForm((current) => ({ ...current, isDeal: event.target.checked }))} /> Deal</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={productForm.isFeatured} onChange={(event) => setProductForm((current) => ({ ...current, isFeatured: event.target.checked }))} /> Featured</label></div><button type="submit" className="mt-5 rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={productSaving}>{productSaving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}</button></form> }
                    </section>
                );
            case 'inventory':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Inventory</h2>{inventoryLoading && <span className="text-sm text-slate-500">Loading inventory...</span>}</div><div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px_auto_auto]"><input value={inventorySearch} onChange={(event) => setInventorySearch(event.target.value)} placeholder="Search name or SKU" className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select value={inventoryCategory} onChange={(event) => setInventoryCategory(event.target.value)} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">All categories</option>{Array.from(new Map(inventoryProducts.map((product) => [product.category.slug, product.category.name]))).map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}</select><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lowStockOnly} onChange={(event) => setLowStockOnly(event.target.checked)} /> Low stock</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={outOfStockOnly} onChange={(event) => setOutOfStockOnly(event.target.checked)} /> Out of stock</label></div>{inventoryError ? <p role="alert" className="mt-5 text-sm text-red-600">{inventoryError}</p> : inventoryActionError ? <p role="alert" className="mt-5 text-sm text-red-600">{inventoryActionError}</p> : null}<div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">Adjustment mode</span><select value={adjustmentType} onChange={(event) => setAdjustmentType(event.target.value as 'RESTOCK' | 'ADJUSTMENT')} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="RESTOCK">Restock</option><option value="ADJUSTMENT">Adjustment</option></select></div>{inventoryLoading ? null : inventoryProducts.length === 0 ? <p className="mt-5 text-slate-500">No inventory items found.</p> : <div className="mt-5 space-y-3">{inventoryProducts.map((product) => <div key={product.id} className="rounded-lg border border-slate-200 p-4 dark:border-navy-700"><div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><p className="font-semibold">{product.name}</p><p className="text-sm text-slate-500">{product.category.name} · SKU: {product.sku ?? 'Not set'}</p></div><div className="text-right"><p className="font-bold">{product.stock} in stock</p><p className="text-xs text-slate-500">{product.stock <= 2 ? 'Low stock alert' : 'Healthy stock'}</p></div></div><div className="mt-4 grid gap-3 md:grid-cols-[120px_1fr_140px]"><input type="number" min="1" step="1" value={adjustmentQuantities[product.id] ?? ''} onChange={(event) => setAdjustmentQuantities((current) => ({ ...current, [product.id]: event.target.value }))} placeholder={adjustmentType === 'RESTOCK' ? 'Qty to add' : 'Qty to change'} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input value={adjustmentReasons[product.id] ?? ''} onChange={(event) => setAdjustmentReasons((current) => ({ ...current, [product.id]: event.target.value }))} placeholder="Reason" className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><button type="button" onClick={() => void adjustStock(product)} disabled={adjustingProductId === product.id} className="rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{adjustingProductId === product.id ? 'Updating...' : adjustmentType === 'RESTOCK' ? 'Add stock' : 'Adjust stock'}</button></div></div>)}</div>}{movementsLoading ? <p className="mt-6 text-sm text-slate-500">Loading inventory movements...</p> : movementsError ? <p role="alert" className="mt-6 text-sm text-red-600">{movementsError}</p> : inventoryMovements.length > 0 && <div className="mt-8"><h3 className="text-lg font-bold">Recent inventory movements</h3><div className="mt-4 space-y-3">{inventoryMovements.slice(0, 8).map((movement) => <div key={movement.id} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-navy-700"><div className="flex items-center justify-between gap-3"><span className="font-semibold">{movement.type}</span><span className="text-slate-500">{movement.reason}</span></div><div className="mt-1 text-slate-500">{movement.product.name} · {movement.previousStock} → {movement.newStock}</div></div>)}</div></div>}</section>
                );
            case 'customers':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Customers</h2><p className="mt-1 text-sm text-slate-500">Customers are loaded from PostgreSQL.</p></div>{customersLoading && <span className="text-sm text-slate-500">Loading customers...</span>}</div><input value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="Search name, email, or phone" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{customersError && <p role="alert" className="mt-5 text-sm text-red-600">{customersError}</p>}{!customersLoading && !customersError && visibleCustomers.length === 0 && <p className="mt-5 text-slate-500">{customers.length === 0 ? 'No customers found in PostgreSQL.' : 'No customers match this search.'}</p>}{!customersLoading && !customersError && visibleCustomers.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Registered</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Orders</th><th className="px-3 py-3">Repairs</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleCustomers.map((customer) => <tr key={customer.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{customer.fullName}</p><p className="text-xs text-slate-500">{customer.email}</p></td><td className="px-3 py-4">{customer.phone ?? 'Not provided'}</td><td className="px-3 py-4">{new Date(customer.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4">{customer.role}</td><td className="px-3 py-4">{customer.orderCount}</td><td className="px-3 py-4">{customer.repairCount}</td><td className="px-3 py-4"><button type="button" onClick={() => void openCustomer(customer.id)} className="font-semibold text-primary-600">Open</button></td></tr>)}</tbody></table></div>}{customerDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading customer details...</p>}{customerDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{customerDetailError}</p>}{selectedCustomer && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">{selectedCustomer.fullName}</h3><p className="text-sm text-slate-600">{selectedCustomer.email}</p></div><button type="button" onClick={() => setSelectedCustomer(null)} className="text-sm font-semibold text-slate-500">Close</button></div><div className="mt-4 space-y-2 text-sm"><p><span className="font-semibold">Phone:</span> {selectedCustomer.phone ?? 'Not provided'}</p><p><span className="font-semibold">Role:</span> {selectedCustomer.role}</p><p><span className="font-semibold">Orders:</span> {selectedCustomer.orderCount}</p><p><span className="font-semibold">Repairs:</span> {selectedCustomer.repairCount}</p></div></div>}</section>
                );
            case 'repairs':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Repair Requests</h2><p className="mt-1 text-sm text-slate-500">Repairs are loaded from PostgreSQL.</p></div>{repairsLoading && <span className="text-sm text-slate-500">Loading repairs...</span>}</div><input value={repairSearch} onChange={(event) => setRepairSearch(event.target.value)} placeholder="Search repair number, customer, device, or problem" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{repairsError && <p role="alert" className="mt-5 text-sm text-red-600">{repairsError}</p>}{!repairsLoading && !repairsError && visibleRepairs.length === 0 && <p className="mt-5 text-slate-500">{repairs.length === 0 ? 'No repairs found in PostgreSQL.' : 'No repairs match this search.'}</p>}{!repairsLoading && !repairsError && visibleRepairs.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Repair</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Device</th><th className="px-3 py-3">Problem</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleRepairs.map((repair) => <tr key={repair.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{repair.repairNumber}</p><p className="text-xs text-slate-500">{repair.service}</p></td><td className="px-3 py-4"><p>{repair.customer?.fullName ?? 'Guest'}</p><p className="text-xs text-slate-500">{repair.customer?.email ?? 'No email'}</p></td><td className="px-3 py-4">{repair.deviceBrand} {repair.deviceModel}</td><td className="px-3 py-4">{repair.problem}</td><td className="px-3 py-4">{repair.status.replaceAll('_', ' ')}</td><td className="px-3 py-4">{new Date(repair.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4"><button type="button" onClick={() => void openRepair(repair.id)} className="font-semibold text-primary-600">Open</button></td></tr>)}</tbody></table></div>}{repairDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading repair details...</p>}{repairDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{repairDetailError}</p>}{selectedRepair && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">{selectedRepair.repairNumber}</h3><p className="text-sm text-slate-600">{selectedRepair.service} · {selectedRepair.deviceBrand} {selectedRepair.deviceModel}</p></div><button type="button" onClick={() => setSelectedRepair(null)} className="text-sm font-semibold text-slate-500">Close</button></div><div className="mt-4 space-y-2 text-sm"><p><span className="font-semibold">Customer:</span> {selectedRepair.customer?.fullName ?? 'Guest'}</p><p><span className="font-semibold">Phone:</span> {selectedRepair.contactPhone ?? 'Not provided'}</p><p><span className="font-semibold">Issue:</span> {selectedRepair.problem}</p></div></div>}</section>
                );
            case 'messages':
                return (
                    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Messages</h2><p className="mt-1 text-sm text-slate-500">Messages are loaded from PostgreSQL.</p></div>{messagesLoading && <span className="text-sm text-slate-500">Loading messages...</span>}</div><input value={messageSearch} onChange={(event) => setMessageSearch(event.target.value)} placeholder="Search sender, email, phone, or message" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{messagesError && <p role="alert" className="mt-5 text-sm text-red-600">{messagesError}</p>}{!messagesLoading && !messagesError && visibleMessages.length === 0 && <p className="mt-5 text-slate-500">{messages.length === 0 ? 'No messages found in PostgreSQL.' : 'No messages match this search.'}</p>}{!messagesLoading && !messagesError && visibleMessages.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Sender</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Message</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleMessages.map((message) => <tr key={message.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{message.name}</p><p className="text-xs text-slate-500">{message.email}</p></td><td className="px-3 py-4">{message.phone ?? 'Not provided'}</td><td className="max-w-md px-3 py-4"><p className="truncate">{message.message}</p></td><td className="px-3 py-4">{message.status.replaceAll('_', ' ')}</td><td className="px-3 py-4">{new Date(message.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4"><button type="button" onClick={() => void openMessage(message.id)} className="font-semibold text-primary-600">Open</button></td></tr>)}</tbody></table></div>}{messageDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading message details...</p>}{messageDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{messageDetailError}</p>}{selectedMessage && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">{selectedMessage.name}</h3><p className="text-sm text-slate-600">{selectedMessage.email}</p></div><button type="button" onClick={() => setSelectedMessage(null)} className="text-sm font-semibold text-slate-500">Close</button></div><div className="mt-4 space-y-2 text-sm"><p><span className="font-semibold">Phone:</span> {selectedMessage.phone ?? 'Not provided'}</p><p><span className="font-semibold">Subject:</span> {selectedMessage.subject}</p><p><span className="font-semibold">Message:</span> {selectedMessage.message}</p></div></div>}</section>
                );
            default:
                return null;
        }
    })();

    return (
        <div className="min-h-screen bg-slate-50 py-12 dark:bg-navy-950"><div className="container mx-auto px-4">{selectedRepair && <div className="mb-6 rounded-xl border border-primary-200 bg-primary-50/40 p-4 dark:border-primary-900 dark:bg-navy-800"><div className="flex flex-wrap items-center gap-3"><span className="font-semibold">Selected repair status</span><select value={selectedRepair.status} onChange={(event) => void updateRepairStatus(selectedRepair, event.target.value as AdminRepairStatus)} disabled={updatingRepairId !== null || nextRepairStatuses(selectedRepair.status).length === 1} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800">{nextRepairStatuses(selectedRepair.status).map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select>{updatingRepairId === selectedRepair.id && <span className="text-xs text-slate-500">Saving...</span>}</div></div>}
            <div className="flex items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">Admin Dashboard</h1></div><Link to="/" className="font-semibold text-primary-600">Back to store</Link></div>
            <div className="mt-6 overflow-x-auto"><div className="flex min-w-max gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-navy-700 dark:bg-navy-900">{adminTabs.map((tab) => <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${activeTab === tab.id ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-800'}`}>{tab.label}</button>)}</div></div>
            {tabContent}
        </div></div>
    );

    /*
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Products</h2><p className="mt-1 text-sm text-slate-500">Products are managed in the PostgreSQL catalogue.</p></div><button type="button" onClick={() => openProductForm()} className="rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={productsLoading || productSaving}>Add product</button></div>
                <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]"><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search name, brand, model, or SKU" className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select value={productCategory} onChange={(event) => setProductCategory(event.target.value)} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">All categories</option>{productCategories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></div>
                {productsLoading && <p className="mt-5 text-sm text-slate-500">Loading products...</p>}
                {productsError && <p role="alert" className="mt-5 text-sm text-red-600">{productsError}</p>}
                {productActionError && <p role="alert" className="mt-5 text-sm text-red-600">{productActionError}</p>}
                {productSuccess && <p role="status" className="mt-5 text-sm text-green-600">{productSuccess}</p>}
                {!productsLoading && !productsError && visibleProducts.length === 0 && <p className="mt-5 text-slate-500">{products.length === 0 ? 'No products found in PostgreSQL.' : 'No products match these filters.'}</p>}
                {!productsLoading && !productsError && visibleProducts.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Actions</th></tr></thead><tbody>{visibleProducts.map((product) => <tr key={product.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{product.name}</p><p className="text-xs text-slate-500">{product.brand ?? 'No brand'} · SKU: {product.sku ?? 'Not set'}</p></td><td className="px-3 py-4">{product.category?.name ?? product.category?.slug ?? 'Uncategorized'}</td><td className="px-3 py-4">{formatPrice(Number(product.price))}{product.originalPrice !== null && <span className="ml-2 text-xs text-slate-400 line-through">{formatPrice(Number(product.originalPrice))}</span>}</td><td className="px-3 py-4">{product.stock}</td><td className="px-3 py-4"><span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span><div className="mt-1 flex gap-2 text-xs text-slate-500">{product.isFeatured && <span>Featured</span>}{product.isDeal && <span>Deal</span>}</div></td><td className="px-3 py-4"><div className="flex gap-3"><button type="button" onClick={() => openProductForm(product)} className="font-semibold text-primary-600" disabled={deletingProductId !== null}>Edit</button><button type="button" onClick={() => void deleteProduct(product)} className="font-semibold text-red-600 disabled:opacity-50" disabled={deletingProductId !== null}>{deletingProductId === product.id ? 'Deleting...' : 'Delete'}</button></div></td></tr>)}</tbody></table></div>}
                {productFormOpen && <form onSubmit={(event) => void saveProduct(event)} className="mt-8 border-t border-slate-200 pt-6 dark:border-navy-700"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">{editingProduct ? 'Edit product' : 'Add product'}</h3><button type="button" onClick={() => setProductFormOpen(false)} className="text-sm font-semibold text-slate-500" disabled={productSaving}>Cancel</button></div><div className="mt-4 grid gap-3 md:grid-cols-2"><input required name="name" value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} placeholder="Name" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select required value={productForm.categoryId} onChange={(event) => setProductForm((current) => ({ ...current, categoryId: event.target.value }))} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">Select category</option>{productCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><input name="slug" value={productForm.slug} onChange={(event) => setProductForm((current) => ({ ...current, slug: event.target.value }))} placeholder="Slug (optional)" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="sku" value={productForm.sku} onChange={(event) => setProductForm((current) => ({ ...current, sku: event.target.value }))} placeholder="SKU" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="brand" value={productForm.brand} onChange={(event) => setProductForm((current) => ({ ...current, brand: event.target.value }))} placeholder="Brand" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input name="model" value={productForm.model} onChange={(event) => setProductForm((current) => ({ ...current, model: event.target.value }))} placeholder="Model" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input required type="number" min="0.01" step="0.01" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value }))} placeholder="Price" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input type="number" min="0" step="0.01" value={productForm.originalPrice} onChange={(event) => setProductForm((current) => ({ ...current, originalPrice: event.target.value }))} placeholder="Original price" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm((current) => ({ ...current, stock: event.target.value }))} placeholder="Stock" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><textarea value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800 md:col-span-2" rows={2} /><textarea value={productForm.specifications} onChange={(event) => setProductForm((current) => ({ ...current, specifications: event.target.value }))} placeholder="Specifications (JSON or text)" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" rows={2} /><textarea value={productForm.imageUrls} onChange={(event) => setProductForm((current) => ({ ...current, imageUrls: event.target.value }))} placeholder="Image URLs, one per line" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" rows={2} /><input value={productForm.warranty} onChange={(event) => setProductForm((current) => ({ ...current, warranty: event.target.value }))} placeholder="Warranty" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input value={productForm.shipping} onChange={(event) => setProductForm((current) => ({ ...current, shipping: event.target.value }))} placeholder="Shipping" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input value={productForm.returnPolicy} onChange={(event) => setProductForm((current) => ({ ...current, returnPolicy: event.target.value }))} placeholder="Return policy" className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /></div><div className="mt-4 flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={productForm.isDeal} onChange={(event) => setProductForm((current) => ({ ...current, isDeal: event.target.checked }))} /> Deal</label><label className="flex items-center gap-2"><input type="checkbox" checked={productForm.isFeatured} onChange={(event) => setProductForm((current) => ({ ...current, isFeatured: event.target.checked }))} /> Featured</label></div><button type="submit" className="mt-5 rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white disabled:opacity-60" disabled={productSaving}>{productSaving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}</button></form>}
            </section>

            <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Customers</h2><p className="mt-1 text-sm text-slate-500">Customers are loaded from PostgreSQL.</p></div>{customersLoading && <span className="text-sm text-slate-500">Loading customers...</span>}</div><input value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="Search name, email, or phone" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{customersError && <p role="alert" className="mt-5 text-sm text-red-600">{customersError}</p>}{!customersLoading && !customersError && visibleCustomers.length === 0 && <p className="mt-5 text-slate-500">{customers.length === 0 ? 'No customers found in PostgreSQL.' : 'No customers match this search.'}</p>}{!customersLoading && !customersError && visibleCustomers.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Registered</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Orders</th><th className="px-3 py-3">Repairs</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleCustomers.map((customer) => <tr key={customer.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{customer.fullName}</p><p className="text-xs text-slate-500">{customer.email}</p></td><td className="px-3 py-4">{customer.phone ?? 'Not provided'}</td><td className="px-3 py-4">{new Date(customer.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4">{customer.role}</td><td className="px-3 py-4">{customer.orderCount}</td><td className="px-3 py-4">{customer.repairCount}</td><td className="px-3 py-4"><button type="button" onClick={() => void openCustomer(customer.id)} className="font-semibold text-primary-600">View</button></td></tr>)}</tbody></table></div>}{customerDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading customer details...</p>}{customerDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{customerDetailError}</p>}{selectedCustomer && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><h3 className="font-bold">Customer details</h3><div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p><span className="font-semibold">Name:</span> {selectedCustomer.fullName}</p><p><span className="font-semibold">Email:</span> {selectedCustomer.email}</p><p><span className="font-semibold">Phone:</span> {selectedCustomer.phone ?? 'Not provided'}</p><p><span className="font-semibold">Role:</span> {selectedCustomer.role}</p><p><span className="font-semibold">Orders:</span> {selectedCustomer.orderCount}</p><p><span className="font-semibold">Repairs:</span> {selectedCustomer.repairCount}</p><p><span className="font-semibold">Registered:</span> {new Date(selectedCustomer.createdAt).toLocaleDateString('en-GB')}</p></div></div>}</section>

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">Orders</h2>{ordersLoading && <span className="text-sm text-slate-500">Loading orders...</span>}</div>{ordersError ? <p role="alert" className="mt-5 text-sm text-red-600">{ordersError}</p> : orderActionError ? <p role="alert" className="mt-5 text-sm text-red-600">{orderActionError}</p> : null}<div className="mt-5 space-y-3">{!ordersLoading && !ordersError && orders.length === 0 ? <p className="text-slate-500">No orders yet.</p> : orders.map((order) => <div key={order.id} className="flex flex-col justify-between gap-3 border-b border-slate-200 py-4 last:border-0 dark:border-navy-700 sm:flex-row sm:items-center"><div><button type="button" onClick={() => openOrder(order.id)} className="font-semibold text-left hover:text-primary-600">{order.orderNumber}</button><p className="text-sm text-slate-500">{order.customerName} · {formatPrice(Number(order.total))}</p></div><div className="flex items-center gap-3"><span className="text-xs text-slate-500">{order.status.replaceAll('_', ' ')}</span><select value={order.status} onChange={(event) => void updateOrder(order.id, event.target.value as OrderStatus)} disabled={nextOrderStatuses(order.status).length === 1} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800">{nextOrderStatuses(order.status).map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></div></div>)}</div>{orderDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading order details...</p>}{selectedOrder && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><div className="flex items-start justify-between gap-4"><div><h3 className="font-bold">Order {selectedOrder.orderNumber}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selectedOrder.customerName} · {selectedOrder.email} · {selectedOrder.phone}</p><p className="text-sm text-slate-600 dark:text-slate-300">{selectedOrder.deliveryAddress || selectedOrder.storeName || 'No delivery address'}</p></div><button type="button" onClick={() => setSelectedOrder(null)} className="text-sm font-semibold text-slate-500">Close</button></div><div className="mt-4 grid gap-3 text-sm sm:grid-cols-4"><span>Status: <strong>{selectedOrder.status.replaceAll('_', ' ')}</strong></span><span>Subtotal: <strong>{formatPrice(Number(selectedOrder.subtotal))}</strong></span><span>Shipping: <strong>{formatPrice(Number(selectedOrder.shippingCost))}</strong></span><span>Total: <strong>{formatPrice(Number(selectedOrder.total))}</strong></span></div><div className="mt-4"><h4 className="font-semibold">Items</h4><div className="mt-2 space-y-2">{selectedOrder.items.map((item) => <div key={item.id} className="flex justify-between gap-3 text-sm"><span>{item.productName} × {item.quantity}</span><span>{formatPrice(Number(item.subtotal))}</span></div>)}</div></div><div className="mt-4"><h4 className="font-semibold">Status history</h4><div className="mt-2 space-y-1 text-sm">{selectedOrder.statusHistory.map((entry) => <p key={entry.id}>{entry.status.replaceAll('_', ' ')} · {new Date(entry.createdAt).toLocaleString('en-GB')}</p>)}</div></div><p className="mt-4 text-xs text-slate-500">Created {new Date(selectedOrder.createdAt).toLocaleString('en-GB')}</p></div>}</section>
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Repair Requests</h2><p className="mt-1 text-sm text-slate-500">Repairs are loaded from PostgreSQL.</p></div>{repairsLoading && <span className="text-sm text-slate-500">Loading repairs...</span>}</div><input value={repairSearch} onChange={(event) => setRepairSearch(event.target.value)} placeholder="Search repair number, customer, device, or problem" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{repairsError && <p role="alert" className="mt-5 text-sm text-red-600">{repairsError}</p>}{!repairsLoading && !repairsError && visibleRepairs.length === 0 && <p className="mt-5 text-slate-500">{repairs.length === 0 ? 'No repairs found in PostgreSQL.' : 'No repairs match this search.'}</p>}{!repairsLoading && !repairsError && visibleRepairs.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Repair</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Device</th><th className="px-3 py-3">Problem</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleRepairs.map((repair) => <tr key={repair.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{repair.repairNumber}</p><p className="text-xs text-slate-500">{repair.service}</p></td><td className="px-3 py-4"><p>{repair.customer?.fullName ?? 'Guest'}</p><p className="text-xs text-slate-500">{repair.customer?.email ?? 'No email'}</p></td><td className="px-3 py-4">{repair.deviceBrand} {repair.deviceModel}<p className="text-xs text-slate-500">{repair.deviceType}</p></td><td className="max-w-xs px-3 py-4">{repair.problem}</td><td className="px-3 py-4">{repair.status.replaceAll('_', ' ')}</td><td className="px-3 py-4">{new Date(repair.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4"><button type="button" onClick={() => void openRepair(repair.id)} className="font-semibold text-primary-600">View</button></td></tr>)}</tbody></table></div>}{repairDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading repair details...</p>}{repairDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{repairDetailError}</p>}{selectedRepair && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><h3 className="font-bold">Repair details</h3><div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p><span className="font-semibold">Repair:</span> {selectedRepair.repairNumber}</p><p><span className="font-semibold">Service:</span> {selectedRepair.service}</p><p><span className="font-semibold">Customer:</span> {selectedRepair.customer?.fullName ?? 'Guest'}</p><p><span className="font-semibold">Contact:</span> {selectedRepair.customer?.phone ?? selectedRepair.customer?.email ?? 'Not provided'}</p><p><span className="font-semibold">Device:</span> {selectedRepair.deviceBrand} {selectedRepair.deviceModel} ({selectedRepair.deviceType})</p><p><span className="font-semibold">Status:</span> {selectedRepair.status.replaceAll('_', ' ')}</p><p><span className="font-semibold">Estimated price:</span> {selectedRepair.estimatedPrice === null ? 'Not set' : formatPrice(Number(selectedRepair.estimatedPrice))}</p><p><span className="font-semibold">Created:</span> {new Date(selectedRepair.createdAt).toLocaleDateString('en-GB')}</p><p className="sm:col-span-2"><span className="font-semibold">Problem:</span> {selectedRepair.problem}</p>{selectedRepair.description && <p className="sm:col-span-2"><span className="font-semibold">Description:</span> {selectedRepair.description}</p>}</div></div>}</section>
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Messages</h2><p className="mt-1 text-sm text-slate-500">Messages are loaded from PostgreSQL.</p></div>{messagesLoading && <span className="text-sm text-slate-500">Loading messages...</span>}</div><input value={messageSearch} onChange={(event) => setMessageSearch(event.target.value)} placeholder="Search sender, email, phone, or message" className="mt-5 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" />{messagesError && <p role="alert" className="mt-5 text-sm text-red-600">{messagesError}</p>}{!messagesLoading && !messagesError && visibleMessages.length === 0 && <p className="mt-5 text-slate-500">{messages.length === 0 ? 'No messages found in PostgreSQL.' : 'No messages match this search.'}</p>}{!messagesLoading && !messagesError && visibleMessages.length > 0 && <div className="mt-5 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-slate-200 text-slate-500 dark:border-navy-700"><th className="px-3 py-3">Sender</th><th className="px-3 py-3">Phone</th><th className="px-3 py-3">Message</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Details</th></tr></thead><tbody>{visibleMessages.map((message) => <tr key={message.id} className="border-b border-slate-100 dark:border-navy-800"><td className="px-3 py-4"><p className="font-semibold">{message.name}</p><p className="text-xs text-slate-500">{message.email}</p></td><td className="px-3 py-4">{message.phone ?? 'Not provided'}</td><td className="max-w-md px-3 py-4"><p className="truncate">{message.message}</p></td><td className="px-3 py-4">{message.status.replaceAll('_', ' ')}</td><td className="px-3 py-4">{new Date(message.createdAt).toLocaleDateString('en-GB')}</td><td className="px-3 py-4"><button type="button" onClick={() => void openMessage(message.id)} className="font-semibold text-primary-600">View</button></td></tr>)}</tbody></table></div>}{messageDetailLoading && <p className="mt-5 text-sm text-slate-500">Loading message details...</p>}{messageDetailError && <p role="alert" className="mt-5 text-sm text-red-600">{messageDetailError}</p>}{selectedMessage && <div className="mt-6 rounded-lg border border-primary-200 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-navy-800"><h3 className="font-bold">Message details</h3><div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><p><span className="font-semibold">Name:</span> {selectedMessage.name}</p><p><span className="font-semibold">Email:</span> {selectedMessage.email}</p><p><span className="font-semibold">Phone:</span> {selectedMessage.phone ?? 'Not provided'}</p><p><span className="font-semibold">Status:</span> {selectedMessage.status.replaceAll('_', ' ')}</p><p><span className="font-semibold">Date:</span> {new Date(selectedMessage.createdAt).toLocaleString('en-GB')}</p><p className="sm:col-span-2"><span className="font-semibold">Message:</span> {selectedMessage.message}</p></div></div>}</section>
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-navy-700 dark:bg-navy-900"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Inventory</h2>{inventoryLoading && <span className="text-sm text-slate-500">Loading inventory...</span>}</div><div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px_auto_auto]"><input value={inventorySearch} onChange={(event) => setInventorySearch(event.target.value)} placeholder="Search name or SKU" className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><select value={inventoryCategory} onChange={(event) => setInventoryCategory(event.target.value)} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="">All categories</option>{Array.from(new Map(inventoryProducts.map((product) => [product.category.slug, product.category.name]))).map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}</select><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lowStockOnly} onChange={(event) => setLowStockOnly(event.target.checked)} /> Low stock</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={outOfStockOnly} onChange={(event) => setOutOfStockOnly(event.target.checked)} /> Out of stock</label></div>{inventoryError ? <p role="alert" className="mt-5 text-sm text-red-600">{inventoryError}</p> : inventoryActionError ? <p role="alert" className="mt-5 text-sm text-red-600">{inventoryActionError}</p> : null}<div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">Adjustment mode</span><select value={adjustmentType} onChange={(event) => setAdjustmentType(event.target.value as 'RESTOCK' | 'ADJUSTMENT')} className="rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-navy-700 dark:bg-navy-800"><option value="RESTOCK">RESTOCK (+)</option><option value="ADJUSTMENT">ADJUSTMENT (+/-)</option></select></div><div className="mt-5 space-y-3">{!inventoryLoading && !inventoryError && inventoryProducts.length === 0 ? <p className="text-slate-500">No inventory items found.</p> : inventoryProducts.map((product) => <div key={product.id} className="rounded-lg border border-slate-200 p-4 dark:border-navy-700"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div><p className="font-semibold">{product.name}</p><p className="text-sm text-slate-500">{product.sku || 'No SKU'} · {product.category.name}{product.brand ? ` · ${product.brand}` : ''}</p></div><div className="flex items-center gap-3"><span className={`font-bold ${product.stock === 0 ? 'text-red-600' : product.stock <= 2 ? 'text-amber-600' : 'text-emerald-600'}`}>Stock: {product.stock}</span><span className="text-sm text-slate-500">{formatPrice(Number(product.price))}</span></div></div><div className="mt-3 grid gap-2 sm:grid-cols-[120px_1fr_auto]"><input type="number" step="1" value={adjustmentQuantities[product.id] ?? ''} onChange={(event) => setAdjustmentQuantities((current) => ({ ...current, [product.id]: event.target.value }))} placeholder="Quantity" disabled={adjustingProductId === product.id} className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><input value={adjustmentReasons[product.id] ?? ''} onChange={(event) => setAdjustmentReasons((current) => ({ ...current, [product.id]: event.target.value }))} placeholder="Reason" disabled={adjustingProductId === product.id} className="rounded-lg border border-slate-200 p-2 text-sm dark:border-navy-700 dark:bg-navy-800" /><button type="button" onClick={() => void adjustStock(product)} disabled={adjustingProductId === product.id} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{adjustingProductId === product.id ? 'Updating...' : 'Apply'}</button></div></div>)}</div><div className="mt-8 border-t border-slate-200 pt-6 dark:border-navy-700"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">Inventory Movement History</h3>{movementsLoading && <span className="text-sm text-slate-500">Loading history...</span>}</div>{movementsError ? <p role="alert" className="mt-4 text-sm text-red-600">{movementsError}</p> : !movementsLoading && inventoryMovements.length === 0 ? <p className="mt-4 text-sm text-slate-500">No inventory movements yet.</p> : <div className="mt-4 space-y-2">{inventoryMovements.map((movement) => <div key={movement.id} className="flex flex-col gap-1 border-b border-slate-200 py-3 text-sm last:border-0 dark:border-navy-700 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{movement.product?.name || 'Product'} · {movement.type.replaceAll('_', ' ')}</p><p className="text-slate-500">{movement.product?.sku || 'No SKU'} · {movement.reason || (movement.order ? `Order ${movement.order.orderNumber}` : 'No reason')}</p></div><div className="text-left text-slate-500 sm:text-right"><p className={movement.quantity > 0 ? 'text-emerald-600' : 'text-red-600'}>{movement.quantity > 0 ? '+' : ''}{movement.quantity} · {movement.previousStock} → {movement.newStock}</p><p>{movement.actor?.fullName || 'System'} · {new Date(movement.createdAt).toLocaleString('en-GB')}</p></div></div>)}</div>}</div></section>
        </div></div>
    );
    */
};

export default Admin;
