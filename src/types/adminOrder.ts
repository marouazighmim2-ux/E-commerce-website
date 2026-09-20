import type { OrderStatus } from './order';

export interface AdminOrderHistoryEntry {
    id: string;
    status: OrderStatus;
    createdAt: string;
}

export interface AdminOrderItem {
    id: string;
    productId: string;
    productName: string;
    sku?: string | null;
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
}

export interface AdminOrder {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    total: number | string;
    subtotal: number | string;
    shippingCost: number | string;
    customerName: string;
    email: string;
    deliveryAddress?: string | null;
    phone: string;
    paymentMethod: string;
    paymentStatus?: string | null;
    deliveryMethod: string;
    wilaya?: string | null;
    commune?: string | null;
    address?: string | null;
    storeName?: string | null;
    notes?: string | null;
    inventoryReserved: boolean;
    createdAt: string;
    updatedAt: string;
    items: AdminOrderItem[];
    statusHistory: AdminOrderHistoryEntry[];
    customer?: {
        id: string;
        fullName: string;
        email: string;
        phone?: string | null;
        role: 'CUSTOMER' | 'ADMIN';
    } | null;
}
