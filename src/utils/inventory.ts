import { dealProducts, shopProducts } from '../data/products';

const INVENTORY_STORAGE_KEY = 'noryfix-inventory';

type Inventory = Record<string, number>;

const initialInventory = (): Inventory => Object.fromEntries(
    [...shopProducts, ...dealProducts].map((product) => [String(product.id), product.stock])
);

const readInventory = (): Inventory => {
    try {
        const stored = localStorage.getItem(INVENTORY_STORAGE_KEY);
        const parsed: unknown = stored ? JSON.parse(stored) : null;
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Inventory : initialInventory();
    } catch {
        return initialInventory();
    }
};

const saveInventory = (inventory: Inventory) => {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
};

export const getInventoryStock = (productId: string | number, fallback: number) => {
    if (typeof productId === 'string') return fallback;
    const inventory = readInventory();
    return typeof inventory[String(productId)] === 'number' ? inventory[String(productId)] : fallback;
};

export const setInventoryStock = (productId: string | number, quantity: number) => {
    const inventory = readInventory();
    inventory[String(productId)] = Math.max(0, quantity);
    saveInventory(inventory);
};

export const reserveInventory = (items: { product: { id: string | number; stock: number }; quantity: number }[]) => {
    const inventory = readInventory();
    for (const item of items) {
        const available = typeof inventory[String(item.product.id)] === 'number'
            ? inventory[String(item.product.id)]
            : item.product.stock;
        if (item.quantity > available) return false;
    }

    for (const item of items) {
        const id = String(item.product.id);
        const available = typeof inventory[id] === 'number' ? inventory[id] : item.product.stock;
        inventory[id] = available - item.quantity;
    }
    saveInventory(inventory);
    return true;
};

export const restoreInventory = (items: { product: { id: string | number; stock: number }; quantity: number }[]) => {
    const inventory = readInventory();
    for (const item of items) {
        const current = typeof inventory[String(item.product.id)] === 'number'
            ? inventory[String(item.product.id)]
            : item.product.stock;
        inventory[String(item.product.id)] = current + item.quantity;
    }
    saveInventory(inventory);
};
