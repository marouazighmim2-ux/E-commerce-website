export type InventoryMovementType = 'ORDER_CANCELLED' | 'RESTOCK' | 'ADJUSTMENT';

export interface AdminInventoryMovement {
    id: string;
    productId: string;
    orderId?: string | null;
    type: InventoryMovementType;
    reason?: string | null;
    quantity: number;
    previousStock: number;
    newStock: number;
    actorUserId?: string | null;
    createdAt: string;
    product?: {
        id: string;
        name: string;
        sku?: string | null;
        stock: number;
    } | null;
    order?: {
        id: string;
        orderNumber: string;
        status: string;
    } | null;
    actor?: {
        id: string;
        fullName: string;
        email: string;
        role: 'CUSTOMER' | 'ADMIN';
    } | null;
}

export interface AdminInventoryProduct {
    id: string;
    name: string;
    sku?: string | null;
    brand?: string | null;
    stock: number;
    price: number | string;
    category: {
        id: string;
        name: string;
        slug: string;
    };
    inventoryMovements: AdminInventoryMovement[];
}

export interface StockAdjustmentPayload {
    quantity: number;
    type: 'RESTOCK' | 'ADJUSTMENT';
    reason: string;
}
