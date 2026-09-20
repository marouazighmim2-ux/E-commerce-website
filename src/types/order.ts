export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface OrderStatusHistoryEntry {
    id?: string;
    status?: OrderStatus;
    createdAt?: string;
    oldStatus?: OrderStatus;
    newStatus?: OrderStatus;
    changedBy?: 'customer' | 'admin' | 'technician';
    changedAt?: string;
    note?: string;
}

export interface OrderRecord {
    id: string;
    orderNumber: string;
    userId: string;
    userEmail?: string;
    customerName: string;
    email: string;
    phone: string;
    deliveryMethod: string;
    wilaya?: string | null;
    commune?: string | null;
    address?: string | null;
    storeName?: string | null;
    notes?: string | null;
    paymentMethod: string;
    subtotal: number | string;
    shippingCost: number | string;
    total: number;
    status: OrderStatus;
    inventoryReserved: boolean;
    createdAt: string;
    updatedAt?: string;
    items: Array<{
        id: string;
        productId: string;
        productName: string;
        sku?: string | null;
        quantity: number;
        unitPrice: number | string;
        subtotal: number | string;
        product: {
            id: string;
            name: string;
            price: number | string;
            stock: number;
            image?: string;
            images: Array<{ url: string }>;
        };
    }>;
    statusHistory?: OrderStatusHistoryEntry[];
    customer: {
        fullName: string;
        phone: string;
        wilaya?: string;
        commune?: string;
        address?: string;
        storeName?: string;
        notes?: string;
        deliveryMethod: string;
    };
    payment?: string;
}
