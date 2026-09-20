import type { CategoryKey, Product } from '../data/products';

export interface CustomerProductPayload {
    id: string;
    name: string;
    slug: string;
    brand: string | null;
    model: string | null;
    sku: string | null;
    price: number | string;
    originalPrice: number | string | null;
    stock: number;
    description: string | null;
    rating: number;
    reviewCount: number;
    category: { slug: string } | null;
    images: { url: string; sortOrder: number }[];
}

export const toCustomerProduct = (product: CustomerProductPayload): Product => ({
    id: product.id,
    source: 'api',
    name: product.name,
    slug: product.slug,
    price: Number(product.price),
    originalPrice: product.originalPrice === null ? undefined : Number(product.originalPrice),
    image: [...(product.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)[0]?.url ?? '',
    images: [...(product.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).slice(1).map((image) => image.url),
    category: (product.category?.slug ?? 'spare-parts') as CategoryKey,
    brand: product.brand ?? 'NoryFix',
    model: product.model ?? undefined,
    sku: product.sku ?? product.id,
    stock: product.stock,
    description: product.description ?? '',
    rating: product.rating,
    reviewCount: product.reviewCount,
});
