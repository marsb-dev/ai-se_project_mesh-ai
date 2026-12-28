import { Schema, model } from 'mongoose';

const chatSchema = new Schema({
  title: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Chat = model('Chat', chatSchema);