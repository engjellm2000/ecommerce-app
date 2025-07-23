import { getConversation, getMessages, getMessagesCount, getUserConversationList, getUserMessages } from '@chat/services/message.service';
import { IConversationDocument, IMessageDocument } from '@engjellm2000/lib';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

const conversation = async (req: Request, res: Response): Promise<void> => {
  const { senderUsername, receiverUsername } = req.params;
  const conversations: IConversationDocument[] = await getConversation(senderUsername, receiverUsername);
  const totalMessages: number = await getMessagesCount(senderUsername, receiverUsername);
  res.status(StatusCodes.OK).json({ message: 'Chat conversation', conversations, totalMessages: totalMessages });
};

// MODIFIED: messages controller
const messages = async (req: Request, res: Response): Promise<void> => {
  const { senderUsername, receiverUsername } = req.params;
  const skip = parseInt(req.query.skip as string, 10) || 0;
  const limit = parseInt(req.query.limit as string, 10) || 20;  

  // 1. Get the messages for the current page
  const messages: IMessageDocument[] = await getMessages(senderUsername, receiverUsername, skip, limit);

  // 2. Get the total count of all messages in the conversation (THIS IS A CRUCIAL LINE)
  const totalMessages: number = await getMessagesCount(senderUsername, receiverUsername);

  // 3. Send BOTH the messages and the totalMessages in the response
  res.status(StatusCodes.OK).json({ message: 'Chat messages', messages, totalMessages: totalMessages });
};

const conversationList = async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params;
  const messages: IMessageDocument[] = await getUserConversationList(username);
  res.status(StatusCodes.OK).json({ message: 'Conversation list', conversations: messages });
};

const userMessages = async (req: Request, res: Response): Promise<void> => {
  const { conversationId } = req.params;
  const messages: IMessageDocument[] = await getUserMessages(conversationId);
  res.status(StatusCodes.OK).json({ message: 'Chat messages', messages });
};

export {
  conversation,
  messages,
  conversationList,
  userMessages
};
