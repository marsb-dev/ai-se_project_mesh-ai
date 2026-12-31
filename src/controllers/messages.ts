import type { Request, Response } from 'express';
import { Chunk } from '../models/chunk.js';
import { Document } from '../models/document.js';
import { Chat } from '../models/chat.js';
import { Message } from '../models/message.js';
import { createEmbedding } from '../utils/embeddings.js';
import { rankBySimilarity } from '../utils/vector-search.js';
import { LLM_MODEL, buildContext, getClient } from '../utils/openai-client.js';

export const createMessage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { question } = req.body;
  const chatId = req.params.id;
  const userId = req.user!.userId;

  if (typeof question !== 'string' || question.trim().length === 0) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'question is required' },
    });
    return;
  }

  const chat = await Chat.findOne({ _id: chatId, userId });
  if (!chat) {
    res.status(404).json({
      success: false,
      data: null,
      error: { message: 'Chat not found' },
    });
    return;
  }

  const userDocs = await Document.find({ userId }, '_id');
  const docIds = userDocs.map((d) => d._id);
  const chunkRecords = await Chunk.find({ documentId: { $in: docIds } });
  const chunks = chunkRecords.map((c) => ({
    id: String(c._id),
    documentId: String(c.documentId),
    text: c.text,
    embedding: c.embedding,
  }));
  const queryEmbedding = await createEmbedding(question);
  const ranked = rankBySimilarity(queryEmbedding, chunks, 5);
  const context = buildContext(ranked);

  const client = getClient();
  const response = await client.chat.completions.create({
    model: LLM_MODEL,
    messages: [
      {
        role: 'system',
        content: `Answer the question using the provided context.\n\n${context}`,
      },
      { role: 'user', content: question },
    ],
  });
  const answer = response.choices[0]?.message.content;

  if (!answer) {
    throw new Error('LLM did not return an answer');
  }

  const [userMessage, assistantMessage] = await Message.create([
    { chatId: chat._id, role: 'user', content: question },
    { chatId: chat._id, role: 'assistant', content: answer },
  ]);

  res.status(201).json({
    success: true,
    data: [userMessage, assistantMessage],
    error: null,
  });
};
