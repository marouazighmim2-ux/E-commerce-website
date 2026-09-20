import { categories, type CategoryKey, type Product } from './products';
import { API_URL } from '../config/api';


type ApiProduct = {
    id: string;
    name: string;
    slug: string;
    categoryId: string;
    price: number | string;
    originalPrice: number | string | null;
    stock: number;
    description: string | null;
    specifications: string | null;
    rating: number;
    reviewCount: number;
    brand: string | null;
    model: string | null;
    sku: string | null;
    condition: string | null;
    warranty: string | null;
    shipping: string | null;
    returnPolicy: string | null;
    isDeal: boolean;
    isFeatured: boolean;
    category?: { slug: string } | null;
    images?: { url: string; sortOrder: number }[];
};

type ProductsResponse = { success: boolean; data: ApiProduct[] };
type ProductResponse = { success: boolean; data: ApiProduct };

const categoryKeys = new Set<CategoryKey>([
    'phones', 'laptops', 'tablets', 'audio', 'monitors', 'chargers', 'cables',
    'cases', 'smartwatches', 'gaming', 'spare-parts',
]);

const parseSpecifications = (value: string | null): Record<string, string> | undefined => {
    if (!value) return undefined;
    try {
        const parsed: unknown = JSON.parse(value);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return Object.fromEntries(Object.entries(parsed).map(([key, item]) => [key, String(item)]));
        }
    } catch {
        return { details: value };
    }
    return { details: value };
};

const toProduct = (product: ApiProduct): Product => {
    const images = [...(product.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((image) => image.url);
    const category = product.category?.slug;
    return {
        id: product.id,
        source: 'api',
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        originalPrice: product.originalPrice === null ? undefined : Number(product.originalPrice),
        image: images[0] ?? categories.find((item) => item.key === (categoryKeys.has(category as CategoryKey) ? category : 'spare-parts'))?.image ?? '',
        images: images.slice(1),
        category: categoryKeys.has(category as CategoryKey) ? category as CategoryKey : 'spare-parts',
        brand: product.brand ?? 'NoryFix',
        model: product.model ?? undefined,
        sku: product.sku ?? product.id,
        stock: product.stock,
        description: product.description ?? '',
        specifications: parseSpecifications(product.specifications),
        rating: product.rating,
        reviewCount: product.reviewCount,
        condition: product.condition ?? undefined,
        warranty: product.warranty ?? undefined,
        shipping: product.shipping ?? undefined,
        returnPolicy: product.returnPolicy ?? undefined,
        isDeal: product.isDeal,
        isFeatured: product.isFeatured,
        badge: product.isDeal ? 'Deal' : undefined,
    };
};

const request = async <T>(path: string): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`);
    if (!response.ok) throw new Error(`Product request failed: ${response.status}`);
    return response.json() as Promise<T>;
};

export const fetchProducts = async (): Promise<Product[]> => {
    const response = await request<ProductsResponse>('/products');
    return response.data.map(toProduct);
};

export const fetchProduct = async (id: string): Promise<Product> => {
    const response = await request<ProductResponse>(`/products/${encodeURIComponent(id)}`);
    return toProduct(response.data);
};
