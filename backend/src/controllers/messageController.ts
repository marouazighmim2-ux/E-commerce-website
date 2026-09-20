import type { Request, Response } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const messageSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  message: true,
  status: true,
  createdAt: true,
} satisfies Prisma.ContactMessageSelect;

type AdminMessageRecord = Prisma.ContactMessageGetPayload<{ select: typeof messageSelect }>;

const toAdminMessage = (message: AdminMessageRecord) => ({
  id: message.id,
  name: message.name,
  email: message.email,
  phone: message.phone,
  message: message.message,
  status: message.status,
  createdAt: message.createdAt,
});

export const createContactMessage = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, issue, message } = req.body ?? {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 120
      || typeof phone !== 'string' || phone.trim().length < 1 || phone.trim().length > 30
      || typeof email !== 'string' || email.trim().length > 254 || !emailPattern.test(email.trim())
      || typeof issue !== 'string' || issue.trim().length < 1 || issue.trim().length > 200
      || typeof message !== 'string' || message.trim().length < 1 || message.trim().length > 5000
    ) {
      return res.status(400).json({ success: false, message: 'name, phone, email, issue and message are required.' });
    }

    const content = `Device / Issue: ${issue.trim()}\n\n${message.trim()}`;
    const created = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        message: content,
      },
      select: messageSelect,
    });

    return res.status(201).json({ success: true, data: toAdminMessage(created) });
  } catch (error) {
    console.error('Create contact message error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
};

export const getAdminMessages = async (_req: Request, res: Response) => {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      select: messageSelect,
    });

    return res.status(200).json({ success: true, data: messages.map(toAdminMessage) });
  } catch (error) {
    console.error('Get admin messages error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load messages.' });
  }
};

export const getAdminMessageById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const messageId = Array.isArray(id) ? id[0] : id;
    const message = await prisma.contactMessage.findUnique({
      where: { id: messageId },
      select: messageSelect,
    });

    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    return res.status(200).json({ success: true, data: toAdminMessage(message) });
  } catch (error) {
    console.error('Get admin message error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load message.' });
  }
};
