import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { Prisma, type RepairStatus } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import type { AuthRequest } from '../middleware/auth.js';
import { assertRepairStatusTransition, InvalidRepairStatusTransitionError, isRepairStatus } from '../lib/repairStatus.js';

const repairSelect = {
  id: true,
  repairNumber: true,
  userId: true,
  service: true,
  deviceType: true,
  deviceBrand: true,
  deviceModel: true,
  problem: true,
  description: true,
  condition: true,
  preferredDate: true,
  preferredTime: true,
  pickupMethod: true,
  contactMethod: true,
  contactPhone: true,
  status: true,
  estimatedPrice: true,
  finalPrice: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, fullName: true, email: true, phone: true } },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
    select: { id: true, oldStatus: true, newStatus: true, changedBy: true, note: true, createdAt: true },
  },
} satisfies Prisma.RepairSelect;

type RepairRecord = Prisma.RepairGetPayload<{ select: typeof repairSelect }>;

const toRepair = (repair: RepairRecord) => ({
  id: repair.id,
  repairNumber: repair.repairNumber,
  repairId: repair.repairNumber,
  userId: repair.userId,
  service: repair.service,
  deviceType: repair.deviceType,
  deviceBrand: repair.deviceBrand,
  deviceModel: repair.deviceModel,
  brand: repair.deviceBrand,
  model: repair.deviceModel,
  problem: repair.problem,
  description: repair.description,
  condition: repair.condition,
  preferredDate: repair.preferredDate,
  preferredTime: repair.preferredTime,
  pickupMethod: repair.pickupMethod,
  contactMethod: repair.contactMethod,
  contactPhone: repair.contactPhone,
  status: repair.status,
  estimatedPrice: repair.estimatedPrice,
  finalPrice: repair.finalPrice,
  createdAt: repair.createdAt,
  updatedAt: repair.updatedAt,
  customer: repair.user,
  statusHistory: repair.statusHistory,
});

const requiredString = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
const generateRepairNumber = () => `REP-${new Date().getFullYear()}-${randomBytes(5).toString('hex').toUpperCase()}`;

export const createRepair = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const body = req.body ?? {};
    const requiredFields = ['deviceType', 'deviceBrand', 'deviceModel', 'problem', 'description', 'phone'] as const;
    if (requiredFields.some((field) => !requiredString(body[field]))) {
      return res.status(400).json({ success: false, message: 'deviceType, deviceBrand, deviceModel, problem, description and phone are required.' });
    }

    const repair = await prisma.$transaction(async (transaction) => {
      let created: RepairRecord | null = null;
      for (let attempt = 0; attempt < 3 && !created; attempt += 1) {
        try {
          created = await transaction.repair.create({
            data: {
              repairNumber: generateRepairNumber(),
              userId: req.user!.id,
              service: requiredString(body.service) ? String(body.service).trim() : 'Repair service',
              deviceType: String(body.deviceType).trim(),
              deviceBrand: String(body.deviceBrand).trim(),
              deviceModel: String(body.deviceModel).trim(),
              problem: String(body.problem).trim(),
              description: String(body.description).trim(),
              condition: requiredString(body.condition) ? String(body.condition).trim() : null,
              preferredDate: requiredString(body.preferredDate) ? String(body.preferredDate).trim() : null,
              preferredTime: requiredString(body.preferredTime) ? String(body.preferredTime).trim() : null,
              pickupMethod: requiredString(body.pickupMethod) ? String(body.pickupMethod).trim() : null,
              contactMethod: requiredString(body.contact) ? String(body.contact).trim() : null,
              contactPhone: String(body.phone).trim(),
              status: 'PENDING',
            },
            select: repairSelect,
          });
        } catch (error) {
          if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002' || attempt === 2) throw error;
        }
      }
      await transaction.repairStatusHistory.create({ data: { repairId: created!.id, oldStatus: null, newStatus: 'PENDING', changedBy: req.user!.id, note: 'Repair request created' } });
      return transaction.repair.findUniqueOrThrow({ where: { id: created!.id }, select: repairSelect });
    });
    return res.status(201).json({ success: true, data: toRepair(repair) });
  } catch (error) {
    console.error('Create repair error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create repair.' });
  }
};

export const getMyRepairs = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const repairs = await prisma.repair.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, select: repairSelect });
    return res.status(200).json({ success: true, data: repairs.map(toRepair) });
  } catch (error) {
    console.error('Get customer repairs error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load repairs.' });
  }
};

export const getMyRepairByNumber = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const repairNumber = Array.isArray(req.params.repairNumber) ? req.params.repairNumber[0] : req.params.repairNumber;
    const repair = await prisma.repair.findFirst({ where: { repairNumber, userId: req.user.id }, select: repairSelect });
    if (!repair) return res.status(404).json({ success: false, message: 'Repair not found.' });
    return res.status(200).json({ success: true, data: toRepair(repair) });
  } catch (error) {
    console.error('Get customer repair error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load repair.' });
  }
};

export const trackRepair = async (req: Request, res: Response) => {
  try {
    const repairNumber = typeof req.query.repairNumber === 'string' ? req.query.repairNumber.trim() : '';
    const phone = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';
    if (
      !repairNumber || repairNumber.length > 64
      || !phone || phone.length > 30
      || !/^[A-Za-z0-9+() .-]+$/.test(phone)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid tracking details.' });
    }

    const repair = await prisma.repair.findFirst({
      where: { repairNumber, OR: [{ contactPhone: phone }, { user: { phone } }] },
      select: {
        repairNumber: true,
        service: true,
        deviceType: true,
        deviceBrand: true,
        deviceModel: true,
        problem: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!repair) return res.status(404).json({ success: false, message: 'No repair request found for those details.' });

    return res.status(200).json({
      success: true,
      data: {
        repairNumber: repair.repairNumber,
        repairId: repair.repairNumber,
        service: repair.service,
        deviceType: repair.deviceType,
        deviceBrand: repair.deviceBrand,
        deviceModel: repair.deviceModel,
        brand: repair.deviceBrand,
        model: repair.deviceModel,
        problem: repair.problem,
        status: repair.status,
        createdAt: repair.createdAt,
        updatedAt: repair.updatedAt,
      },
    });
  } catch (error) {
    console.error('Track repair error:', error);
    return res.status(500).json({ success: false, message: 'Failed to track repair.' });
  }
};

export const getAdminRepairs = async (_req: Request, res: Response) => {
  try {
    const repairs = await prisma.repair.findMany({ orderBy: { createdAt: 'desc' }, select: repairSelect });
    return res.status(200).json({ success: true, data: repairs.map(toRepair) });
  } catch (error) {
    console.error('Get admin repairs error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load repairs.' });
  }
};

export const getAdminRepairById = async (req: Request, res: Response) => {
  try {
    const repairId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const repair = await prisma.repair.findUnique({ where: { id: repairId }, select: repairSelect });
    if (!repair) return res.status(404).json({ success: false, message: 'Repair not found.' });
    return res.status(200).json({ success: true, data: toRepair(repair) });
  } catch (error) {
    console.error('Get admin repair error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load repair.' });
  }
};

export const updateAdminRepairStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    if (!isRepairStatus(req.body?.status)) return res.status(400).json({ success: false, message: 'Invalid repair status.' });
    const requestedStatus = req.body.status as RepairStatus;
    const repairId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const updated = await prisma.$transaction(async (transaction) => {
      const current = await transaction.repair.findUnique({ where: { id: repairId }, select: { status: true } });
      if (!current) return null;
      assertRepairStatusTransition(current.status, requestedStatus);
      const result = await transaction.repair.updateMany({ where: { id: repairId, status: current.status }, data: { status: requestedStatus } });
      if (result.count !== 1) throw new Error('REPAIR_STATUS_CONFLICT');
      await transaction.repairStatusHistory.create({ data: { repairId, oldStatus: current.status, newStatus: requestedStatus, changedBy: req.user!.id, note: typeof req.body.note === 'string' && req.body.note.trim() ? req.body.note.trim() : null } });
      return transaction.repair.findUniqueOrThrow({ where: { id: repairId }, select: repairSelect });
    });
    if (!updated) return res.status(404).json({ success: false, message: 'Repair not found.' });
    return res.status(200).json({ success: true, data: toRepair(updated) });
  } catch (error) {
    if (error instanceof InvalidRepairStatusTransitionError || error instanceof Error && error.message === 'REPAIR_STATUS_CONFLICT') return res.status(400).json({ success: false, message: error.message });
    console.error('Update admin repair status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update repair status.' });
  }
};
