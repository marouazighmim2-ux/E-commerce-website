import type { Response } from 'express';
import { Prisma } from '@prisma/client';
import type { AuthRequest } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';
import { cancelOrder } from '../lib/orderCancellation.js';
import {
  assertOrderStatusTransition,
  InvalidOrderStatusTransitionError,
  isOrderStatus,
} from '../lib/orderStatus.js';

const DELIVERY_COST = 600;

type OrderInputItem = {
  productId?: unknown;
  quantity?: unknown;
};

const orderInclude = {
  items: {
    orderBy: { productName: 'asc' as const },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          images: {
            select: { url: true },
            orderBy: { sortOrder: 'asc' as const },
            take: 1,
          },
        },
      },
    },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
  },
};

const adminOrderInclude = {
  items: {
    orderBy: { productName: 'asc' as const },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
  },
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
    },
  },
};

type AdminOrder = Prisma.OrderGetPayload<{ include: typeof adminOrderInclude }>;

const toAdminOrder = (order: AdminOrder | null) => {
  if (!order) return null;
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    total: order.total,
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    customerName: order.customerName,
    email: order.email,
    deliveryAddress: [order.wilaya, order.commune, order.address].filter(Boolean).join(', ') || null,
    phone: order.phone,
    paymentMethod: order.paymentMethod,
    paymentStatus: null,
    deliveryMethod: order.deliveryMethod,
    wilaya: order.wilaya,
    commune: order.commune,
    address: order.address,
    storeName: order.storeName,
    notes: order.notes,
    inventoryReserved: order.inventoryReserved,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items,
    statusHistory: order.statusHistory,
    customer: order.user,
  };
};

const createOrderNumber = () => (
  `NRY-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
);

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const body = req.body ?? {};
    const items = Array.isArray(body.items) ? body.items as OrderInputItem[] : [];
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const deliveryMethod = typeof body.deliveryMethod === 'string' ? body.deliveryMethod.trim() : '';
    const paymentMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod.trim() : '';
    const isDelivery = deliveryMethod.toLowerCase() === 'delivery';

    if (!items.length || !customerName || !phone || !email || !deliveryMethod || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Items, customer information, delivery method and payment method are required.' });
    }

    if (!['Delivery', 'Store pickup'].includes(deliveryMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid delivery method.' });
    }

    if (isDelivery && (!String(body.wilaya ?? '').trim() || !String(body.commune ?? '').trim() || !String(body.address ?? '').trim())) {
      return res.status(400).json({ success: false, message: 'Wilaya, commune and address are required for delivery.' });
    }

    if (!isDelivery && !String(body.storeName ?? '').trim()) {
      return res.status(400).json({ success: false, message: 'Store name is required for store pickup.' });
    }

    const quantities = new Map<string, number>();
    for (const item of items) {
      const productId = typeof item.productId === 'string' ? item.productId.trim() : '';
      const quantity = Number(item.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ success: false, message: 'Each item must have a valid productId and positive integer quantity.' });
      }
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }

    const order = await prisma.$transaction(async (transaction) => {
      const products = await transaction.product.findMany({
        where: { id: { in: [...quantities.keys()] } },
        select: { id: true, name: true, sku: true, price: true, stock: true },
      });

      if (products.length !== quantities.size) {
        throw new Error('PRODUCT_NOT_FOUND');
      }

      let subtotalCents = 0;
      const orderItems = products.map((product) => {
        const quantity = quantities.get(product.id)!;
        const unitPriceCents = Math.round(Number(product.price) * 100);
        const itemSubtotalCents = unitPriceCents * quantity;
        subtotalCents += itemSubtotalCents;
        return {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          quantity,
          unitPrice: new Prisma.Decimal(unitPriceCents).dividedBy(100),
          subtotal: new Prisma.Decimal(itemSubtotalCents).dividedBy(100),
        };
      });

      for (const item of orderItems) {
        const updated = await transaction.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count !== 1) {
          throw new Error('INSUFFICIENT_STOCK');
        }
      }

      const shippingCents = isDelivery ? DELIVERY_COST * 100 : 0;
      const subtotal = new Prisma.Decimal(subtotalCents).dividedBy(100);
      const shippingCost = new Prisma.Decimal(shippingCents).dividedBy(100);
      const total = subtotal.plus(shippingCost);
      const orderNumber = createOrderNumber();

      return transaction.order.create({
        data: {
          orderNumber,
          userId: req.user!.id,
          customerName,
          phone,
          email,
          deliveryMethod,
          wilaya: isDelivery ? String(body.wilaya).trim() : null,
          commune: isDelivery ? String(body.commune).trim() : null,
          address: isDelivery ? String(body.address).trim() : null,
          storeName: isDelivery ? null : String(body.storeName).trim(),
          notes: typeof body.notes === 'string' ? body.notes.trim() || null : null,
          paymentMethod,
          status: 'PENDING',
          subtotal,
          shippingCost,
          total,
          inventoryReserved: true,
          items: { create: orderItems },
          statusHistory: { create: { status: 'PENDING' } },
        },
        include: orderInclude,
      });
    });

    return res.status(201).json({ success: true, data: order });
  } catch (error) {
    if (error instanceof Error && error.message === 'PRODUCT_NOT_FOUND') {
      return res.status(400).json({ success: false, message: 'One or more products were not found.' });
    }
    if (error instanceof Error && error.message === 'INSUFFICIENT_STOCK') {
      return res.status(400).json({ success: false, message: 'Insufficient stock.' });
    }
    console.error('Create order error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create order.' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const orders = await prisma.order.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, include: orderInclude });
    return res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load orders.' });
  }
};

export const getOrderByNumber = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const orderNumber = Array.isArray(req.params.orderNumber) ? req.params.orderNumber[0] : req.params.orderNumber;
    const order = await prisma.order.findFirst({ where: { orderNumber, userId: req.user.id }, include: orderInclude });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error('Get order error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load order.' });
  }
};

export const cancelCustomerOrder = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const orderNumber = Array.isArray(req.params.orderNumber) ? req.params.orderNumber[0] : req.params.orderNumber;
    const order = await prisma.order.findFirst({ where: { orderNumber, userId: req.user.id }, select: { id: true } });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const cancelledOrder = await cancelOrder(order.id, req.user.id);
    if (!cancelledOrder) return res.status(404).json({ success: false, message: 'Order not found.' });
    return res.status(200).json({ success: true, data: toAdminOrder(cancelledOrder) });
  } catch (error) {
    if (error instanceof InvalidOrderStatusTransitionError || (error instanceof Error && error.message === 'ORDER_CANCELLATION_RACE')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('Cancel customer order error:', error);
    return res.status(500).json({ success: false, message: 'Failed to cancel order.' });
  }
};

export const getAdminOrders = async (_req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: adminOrderInclude,
    });
    return res.status(200).json({ success: true, data: orders.map(toAdminOrder) });
  } catch (error) {
    console.error('Get admin orders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load orders.' });
  }
};

export const getAdminOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: adminOrderInclude });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    return res.status(200).json({ success: true, data: toAdminOrder(order) });
  } catch (error) {
    console.error('Get admin order error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load order.' });
  }
};

export const updateAdminOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const requestedStatus = req.body?.status;
    if (!isOrderStatus(requestedStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid order status.' });
    }

    if (requestedStatus === 'CANCELLED') {
      const cancelledOrder = await cancelOrder(orderId, req.user!.id);
      if (!cancelledOrder) return res.status(404).json({ success: false, message: 'Order not found.' });
      return res.status(200).json({ success: true, data: toAdminOrder(cancelledOrder) });
    }

    const updatedOrder = await prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({ where: { id: orderId }, select: { status: true } });
      if (!order) return null;

      assertOrderStatusTransition(order.status, requestedStatus);
      await transaction.order.update({ where: { id: orderId }, data: { status: requestedStatus } });
      await transaction.orderStatusHistory.create({ data: { orderId, status: requestedStatus } });
      return transaction.order.findUnique({ where: { id: orderId }, include: adminOrderInclude });
    });

    if (!updatedOrder) return res.status(404).json({ success: false, message: 'Order not found.' });
    return res.status(200).json({ success: true, data: toAdminOrder(updatedOrder) });
  } catch (error) {
    if (error instanceof InvalidOrderStatusTransitionError || (error instanceof Error && error.message === 'ORDER_CANCELLATION_RACE')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error('Update admin order status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};
