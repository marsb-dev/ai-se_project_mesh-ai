import type { Request, Response } from 'express';
import { Chat } from '../models/chat.js';
import { Message } from '../models/message.js';

export const getChats = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Authentication required' },
    });
    return;
  }

  const chats = await Chat.find({ userId: req.user.userId });

  res.status(200).json({
    success: true,
    data: chats,
    error: null,
  });
};

export const createChat = async (req: Request, res: Response): Promise<void> => {
  const { title } = req.body;

  if (typeof title !== 'string' || title.trim().length === 0) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Chat title is required' },
    });
    return;
  }

  if (!req.user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Authentication required' },
    });
    return;
  }

  const chat = await Chat.create({ title, userId: req.user.userId });

  res.status(201).json({
    success: true,
    data: chat,
    error: null,
  });
};

export const getChat = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Authentication required' },
    });
    return;
  }

  const userId = req.user.userId;
  const chat = await Chat.findOne({ _id: req.params.id, userId });

  if (!chat) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  const messages = await Message.find({ chatId: chat._id }).sort({
    createdAt: 1,
  });

  res.status(200).json({
    success: true,
    data: { chat, messages },
    error: null,
  });
};

export const deleteChat = (_req: Request, res: Response): void => {
  res.status(204).send();
};

export const sendMessage = (req: Request, res: Response): void => {
  res.status(201).json({
    success: true,
    data: {
      chatId: req.params.id,
      message: 'Message endpoint placeholder',
    },
    error: null,
  });
};
