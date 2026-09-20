import type { Request, Response } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import type { AuthRequest } from '../middleware/auth.js';

const productSelect = {
  id: true,
  name: true,
  slug: true,
  sku: true,
  brand: true,
  model: true,
  categoryId: true,
  price: true,
  originalPrice: true,
  stock: true,
  description: true,
  specifications: true,
  rating: true,
  reviewCount: true,
  condition: true,
  warranty: true,
  shipping: true,
  returnPolicy: true,
  isDeal: true,
  isFeatured: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    select: {
      id: true,
      url: true,
      sortOrder: true,
    },
    orderBy: {
      sortOrder: 'asc',
    },
  },
} satisfies Prisma.ProductSelect;

type ProductImageInput = {
  url?: unknown;
  sortOrder?: unknown;
};

const parseNonNegativeNumber = (value: unknown) => {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

const parseNonNegativeInteger = (value: unknown) => {
  const parsed = parseNonNegativeNumber(value);
  return parsed !== null && Number.isInteger(parsed) ? parsed : null;
};

export const getCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load categories.' });
  }
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category, brand, search, minPrice, maxPrice } = req.query;
    const filters: Prisma.ProductWhereInput = {};

    if (typeof category === 'string' && category.trim()) {
      filters.category = {
        slug: category.trim(),
      };
    }

    if (typeof brand === 'string' && brand.trim()) {
      filters.brand = brand.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      filters.OR = [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
        { brand: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    const min = typeof minPrice === 'string' ? Number(minPrice) : undefined;
    const max = typeof maxPrice === 'string' ? Number(maxPrice) : undefined;
    const priceFilter: Prisma.DecimalFilter = {};

    if (Number.isFinite(min)) {
      priceFilter.gte = min;
    }
    if (Number.isFinite(max)) {
      priceFilter.lte = max;
    }
    if (Object.keys(priceFilter).length > 0) {
      filters.price = priceFilter;
    }

    const products = await prisma.product.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
      select: productSelect,
    });

    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load products.' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: productSelect,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.error('Get product by id error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load product.' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const {
      name,
      slug,
      sku,
      brand,
      model,
      categoryId,
      price,
      originalPrice,
      stock,
      description,
      specifications,
      warranty,
      shipping,
      returnPolicy,
      isDeal,
      isFeatured,
      images,
    } = body;

    if (!name || !categoryId || price === undefined || price === null) {
      return res.status(400).json({ success: false, message: 'name, categoryId and price are required.' });
    }

    const parsedPrice = parseNonNegativeNumber(price);
    if (parsedPrice === null) {
      return res.status(400).json({ success: false, message: 'price must be a finite non-negative number.' });
    }

    const parsedOriginalPrice = originalPrice === undefined || originalPrice === null
      ? null
      : parseNonNegativeNumber(originalPrice);
    if (originalPrice !== undefined && originalPrice !== null && parsedOriginalPrice === null) {
      return res.status(400).json({ success: false, message: 'originalPrice must be a finite non-negative number.' });
    }

    const parsedStock = stock === undefined ? 0 : parseNonNegativeInteger(stock);
    if (parsedStock === null) {
      return res.status(400).json({ success: false, message: 'stock must be a finite non-negative integer.' });
    }

    const productSlug = String(slug || name).trim().toLowerCase().replace(/\s+/g, '-');

    const category = await prisma.category.findUnique({ where: { id: String(categoryId) } });
    if (!category) {
      return res.status(400).json({ success: false, message: 'Category not found.' });
    }

    const product = await prisma.product.create({
      data: {
        name: String(name),
        slug: productSlug,
        sku: sku ? String(sku) : undefined,
        brand: brand ? String(brand) : null,
        model: model ? String(model) : null,
        categoryId: String(categoryId),
        price: parsedPrice,
        originalPrice: parsedOriginalPrice,
        stock: parsedStock,
        description: description ? String(description) : null,
        specifications: specifications ? String(specifications) : null,
        warranty: warranty ? String(warranty) : null,
        shipping: shipping ? String(shipping) : null,
        returnPolicy: returnPolicy ? String(returnPolicy) : null,
        isDeal: Boolean(isDeal),
        isFeatured: Boolean(isFeatured),
        images: images && Array.isArray(images)
          ? {
              create: images.map((image: ProductImageInput, index: number) => ({
                url: String(image.url),
                sortOrder: Number(image.sortOrder ?? index),
              })),
            }
          : undefined,
      },
      select: productSelect,
    });

    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('Create product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create product.' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;
    const body = req.body ?? {};

    const existing = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, stock: true } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (body.price !== undefined) {
      if (parseNonNegativeNumber(body.price) === null) {
        return res.status(400).json({ success: false, message: 'price must be a finite non-negative number.' });
      }
    }
    if (body.originalPrice !== undefined && body.originalPrice !== null) {
      if (parseNonNegativeNumber(body.originalPrice) === null) {
        return res.status(400).json({ success: false, message: 'originalPrice must be a finite non-negative number.' });
      }
    }
    if (body.categoryId !== undefined) {
      const category = await prisma.category.findUnique({ where: { id: String(body.categoryId) }, select: { id: true } });
      if (!category) {
        return res.status(400).json({ success: false, message: 'Category not found.' });
      }
    }

    const productUpdateData = {
      ...(body.name !== undefined ? { name: String(body.name) } : {}),
      ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
      ...(body.sku !== undefined ? { sku: String(body.sku) } : {}),
      ...(body.brand !== undefined ? { brand: body.brand ? String(body.brand) : null } : {}),
      ...(body.model !== undefined ? { model: body.model ? String(body.model) : null } : {}),
      ...(body.categoryId !== undefined ? { categoryId: String(body.categoryId) } : {}),
      ...(body.price !== undefined ? { price: Number(body.price) } : {}),
      ...(body.originalPrice !== undefined ? { originalPrice: body.originalPrice !== null ? Number(body.originalPrice) : null } : {}),
      ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
      ...(body.specifications !== undefined ? { specifications: body.specifications ? String(body.specifications) : null } : {}),
      ...(body.warranty !== undefined ? { warranty: body.warranty ? String(body.warranty) : null } : {}),
      ...(body.shipping !== undefined ? { shipping: body.shipping ? String(body.shipping) : null } : {}),
      ...(body.returnPolicy !== undefined ? { returnPolicy: body.returnPolicy ? String(body.returnPolicy) : null } : {}),
      ...(body.isDeal !== undefined ? { isDeal: Boolean(body.isDeal) } : {}),
      ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
    };

    if (body.stock !== undefined) {
      const nextStock = parseNonNegativeInteger(body.stock);
      if (nextStock === null) {
        return res.status(400).json({ success: false, message: 'stock must be a non-negative integer.' });
      }

      const delta = nextStock - existing.stock;
      if (delta === 0) {
        const updated = await prisma.product.update({
          where: { id: productId },
          data: productUpdateData,
          select: productSelect,
        });
        return res.status(200).json({ success: true, data: updated });
      }

      const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
      if (!reason) {
        return res.status(400).json({ success: false, message: 'reason is required when changing product stock.' });
      }

      const updated = await prisma.$transaction(async (transaction) => {
        const current = await transaction.product.findUnique({ where: { id: productId }, select: { stock: true } });
        if (!current) {
          throw new Error('PRODUCT_NOT_FOUND');
        }

        const currentStock = current.stock;
        const requestedStock = nextStock;
        const nextDelta = requestedStock - currentStock;
        if (nextDelta === 0) {
          return transaction.product.update({ where: { id: productId }, data: productUpdateData, select: productSelect });
        }

        const updatedProduct = await transaction.product.update({
          where: { id: productId },
          data: {
            ...productUpdateData,
            stock: requestedStock,
          },
          select: productSelect,
        });

        await transaction.inventoryMovement.create({
          data: {
            productId,
            type: nextDelta > 0 ? 'RESTOCK' : 'ADJUSTMENT',
            reason,
            quantity: nextDelta,
            previousStock: currentStock,
            newStock: requestedStock,
            actorUserId: req.user?.id ?? null,
          },
        });

        return updatedProduct;
      });

      return res.status(200).json({ success: true, data: updated });
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: productUpdateData,
      select: productSelect,
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error instanceof Error && (error.message === 'PRODUCT_NOT_FOUND' || error.message === 'INVALID_STOCK')) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    console.error('Update product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    await prisma.product.delete({ where: { id: productId } });

    return res.status(200).json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};
