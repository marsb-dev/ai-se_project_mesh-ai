import { Router } from 'express';
import {
  createChat,
  deleteChat,
  getChat,
  getChats,
} from '../controllers/chats.js';
import { createMessage } from '../controllers/messages.js';

const chatsRouter = Router();

chatsRouter.get('/', getChats);
chatsRouter.post('/', createChat);
chatsRouter.get('/:id', getChat);
chatsRouter.delete('/:id', deleteChat);
chatsRouter.post('/:id/messages', createMessage);

export { chatsRouter };
