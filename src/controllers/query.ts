import type { Request, Response } from 'express';
import { Chunk } from '../models/chunk.js';
import { Document } from '../models/document.js';
import { createEmbedding } from '../utils/embeddings.js';
import { rankBySimilarity } from '../utils/vector-search.js';
import { LLM_MODEL, buildContext, getClient } from '../utils/openai-client.js';

export const askQuestion = async (req: Request, res: Response) => {
  const { question } = req.body;

  if (!question) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Question is required' },
    });
    return;
  }

  const userId = req.user!.userId;
  const userDocs = await Document.find({ userId }, '_id');
  const docIds = userDocs.map((doc) => doc._id);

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

  res.status(200).json({
    success: true,
    data: { question, answer, chunks: ranked },
    error: null,
  });
};
