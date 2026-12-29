import type { Request, Response } from 'express';
import { Document } from '../models/document.js';

export const uploadDocument = async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).send({
      success: false,
      data: null,
      error: { message: 'File is required' },
    });
    return;
  }

  // Extract the title from the body, or req.file.originalname
  const title = req.body.title || req.file.originalname;

  // Create a Document document. See the models/document.ts
  const document = await Document.create({
    title,
    fileName: req.file.originalname,
    userId: req.user!.userId,
  });

  res.status(201).send({
    success: true,
    data: document,
    error: null,
  });
};

export const getDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Authentication required' },
    });
    return;
  }

  const documents = await Document.find({ userId: req.user.userId });

  res.status(200).json({
    success: true,
    data: documents,
    error: null,
  });
};

export const getDocumentById = (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: {
      id: req.params.id,
      message: 'Document lookup endpoint placeholder',
    },
    error: null,
  });
};

export const deleteDocument = (_req: Request, res: Response): void => {
  res.status(204).send();
};
