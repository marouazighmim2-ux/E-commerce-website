import type { Request, Response } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const customerSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
      repairs: true,
    },
  },
} as const;

type AdminCustomerRecord = Prisma.UserGetPayload<{ select: typeof customerSelect }>;

const toAdminCustomer = (customer: AdminCustomerRecord) => ({
  id: customer.id,
  fullName: customer.fullName,
  email: customer.email,
  phone: customer.phone,
  role: customer.role,
  createdAt: customer.createdAt,
  updatedAt: customer.updatedAt,
  orderCount: customer._count.orders,
  repairCount: customer._count.repairs,
});

export const getAdminCustomers = async (_req: Request, res: Response) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      orderBy: { createdAt: 'desc' },
      select: customerSelect,
    });

    return res.status(200).json({ success: true, data: customers.map(toAdminCustomer) });
  } catch (error) {
    console.error('Get admin customers error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load customers.' });
  }
};

export const getAdminCustomerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;
    const customer = await prisma.user.findFirst({
      where: { id: customerId, role: 'CUSTOMER' },
      select: customerSelect,
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    return res.status(200).json({ success: true, data: toAdminCustomer(customer) });
  } catch (error) {
    console.error('Get admin customer error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load customer.' });
  }
};
