import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';

const reviewSelect = {
  id: true,
  repairId: true,
  userId: true,
  service: true,
  rating: true,
  comment: true,
  verified: true,
  createdAt: true,
} satisfies Prisma.ServiceReviewSelect;

const publicReviewSelect = {
  id: true,
  service: true,
  rating: true,
  comment: true,
  verified: true,
  createdAt: true,
} satisfies Prisma.ServiceReviewSelect;

const toReview = (review: Prisma.ServiceReviewGetPayload<{ select: typeof reviewSelect }>) => review;

export const createRepairReview = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const repairId = Array.isArray(req.params.repairId) ? req.params.repairId[0] : req.params.repairId;
    const rating = req.body?.rating;
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer from 1 to 5.' });
    }
    if (!comment || comment.length > 2000) {
      return res.status(400).json({ success: false, message: 'Comment is required and must be 2000 characters or fewer.' });
    }

    const repair = await prisma.repair.findFirst({
      where: { id: repairId, userId: req.user.id },
      select: { id: true, service: true, status: true },
    });
    if (!repair) return res.status(404).json({ success: false, message: 'Repair not found.' });
    if (repair.status !== 'DELIVERED') {
      return res.status(400).json({ success: false, message: 'Reviews are available only after delivery.' });
    }

    const existing = await prisma.serviceReview.findUnique({
      where: { userId_repairId: { userId: req.user.id, repairId: repair.id } },
      select: { id: true },
    });
    if (existing) return res.status(409).json({ success: false, message: 'A review already exists for this repair.' });

    try {
      const review = await prisma.serviceReview.create({
        data: {
          repairId: repair.id,
          userId: req.user.id,
          service: repair.service,
          rating,
          comment,
          verified: true,
        },
        select: reviewSelect,
      });
      return res.status(201).json({ success: true, data: toReview(review) });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return res.status(409).json({ success: false, message: 'A review already exists for this repair.' });
      }
      throw error;
    }
  } catch (error) {
    console.error('Create repair review error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create review.' });
  }
};

export const getRepairReview = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const repairId = Array.isArray(req.params.repairId) ? req.params.repairId[0] : req.params.repairId;
    const repair = await prisma.repair.findFirst({ where: { id: repairId, userId: req.user.id }, select: { id: true } });
    if (!repair) return res.status(404).json({ success: false, message: 'Repair not found.' });
    const review = await prisma.serviceReview.findUnique({
      where: { userId_repairId: { userId: req.user.id, repairId: repair.id } },
      select: reviewSelect,
    });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    return res.status(200).json({ success: true, data: toReview(review) });
  } catch (error) {
    console.error('Get repair review error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load review.' });
  }
};

export const getPublicServiceReviews = async (_req: AuthRequest, res: Response) => {
  try {
    const reviews = await prisma.serviceReview.findMany({
      where: { verified: true, comment: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: publicReviewSelect,
    });
    return res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    console.error('Get public service reviews error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load service reviews.' });
  }
};
