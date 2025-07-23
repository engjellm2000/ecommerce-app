import { ConversationModel } from '@chat/models/conversation.schema';
import { MessageModel } from '@chat/models/message.schema';
import { publishDirectMessage } from '@chat/queues/message.producer';
import { chatChannel, socketIOChatObject } from '@chat/server';
import { IConversationDocument, lowerCase } from '@engjellm2000/lib';
import { ObjectId } from 'mongoose';

export interface IOffer {
    [key: string]: string | number | boolean | undefined;
    gigTitle: string;
    price: number;
    description: string;
    deliveryInDays: number;
    oldDeliveryDate: string;
    newDeliveryDate: string;
    accepted: boolean;
    cancelled: boolean;
    reason?: string;
}

export interface IMessageDocument {
    _id?: string | ObjectId;
    conversationId?: string;
    body?: string;
    url?: string;
    file?: string;
    fileType?: string;
    fileSize?: string;
    fileName?: string;
    gigId?: string;
    sellerId?: string;
    buyerId?: string;
    senderUsername?: string;
    senderPicture?: string;
    receiverUsername?: string;
    receiverPicture?: string;
    receiverEmail?: string;
    isRead?: boolean;
    hasOffer?: boolean;
    offer?: IOffer;
    hasConversationId?: boolean;
    createdAt?: Date | string;
}
export interface IMessageDetails {
    sender?: string;
    offerLink?: string;
    amount?: string;
    buyerUsername?: string;
    sellerUsername?: string;
    receiverEmail?: string;
    title?: string;
    description?: string;
    deliveryDays?: string;
    template?: string;
}

const createConversation = async (conversationId: string, sender: string, receiver: string): Promise<void> => {
  await ConversationModel.create({
    conversationId,
    senderUsername: sender,
    receiverUsername: receiver
  });
};

const addMessage = async (data: IMessageDocument): Promise<IMessageDocument> => {
  const message: IMessageDocument = await MessageModel.create(data) as IMessageDocument;
  if (data.hasOffer) {
    const emailMessageDetails: IMessageDetails = {
      sender: data.senderUsername,
      amount: `${data.offer?.price}`,
      buyerUsername: lowerCase(`${data.receiverUsername}`),
      sellerUsername: lowerCase(`${data.senderUsername}`),
      receiverEmail: data.receiverEmail,
      title: data.offer?.gigTitle,
      description: data.offer?.description,
      deliveryDays: `${data.offer?.deliveryInDays}`,
      template: 'offer'
    };
    // send email
    await publishDirectMessage(
      chatChannel,
      'app-order-messaging',
      'order-email',
      JSON.stringify(emailMessageDetails),
      'Order email sent to messaging service.'
    );
  }
  socketIOChatObject.emit('message received', message);
  return message;
};

const getConversation = async (sender: string, receiver: string): Promise<IConversationDocument[]> => {
  const query = {
    $or: [
      { senderUsername: sender, receiverUsername: receiver },
      { senderUsername: receiver, receiverUsername: sender },
    ]
  };
  const conversation: IConversationDocument[] = await ConversationModel.aggregate([{ $match: query }]);
  return conversation;
};

const getUserConversationList = async (username: string): Promise<IMessageDocument[]> => {
  const query = {
    $or: [
      { senderUsername: username },
      { receiverUsername: username },
    ]
  };
  const messages: IMessageDocument[] = await MessageModel.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$conversationId',
        result: { $top: { output: '$$ROOT', sortBy: { createdAt: -1 } } }
      }
    },
    {
      $project: {
        _id: '$result._id',
        conversationId: '$result.conversationId',
        sellerId: '$result.sellerId',
        buyerId: '$result.buyerId',
        receiverUsername: '$result.receiverUsername',
        receiverPicture: '$result.receiverPicture',
        senderUsername: '$result.senderUsername',
        senderPicture: '$result.senderPicture',
        body: '$result.body',
        file: '$result.file',
        gigId: '$result.gigId',
        isRead: '$result.isRead',
        hasOffer: '$result.hasOffer',
        createdAt: '$result.createdAt'
      }
    }
  ]);
  return messages;
};

// MODIFIED: getMessages to include pagination
// @chat/services/message.service.ts
// ... (your imports)

// @chat/services/message.service.ts
const getMessages = async (sender: string, receiver: string, skip: number, limit: number): Promise<IMessageDocument[]> => {
  const query = {
    $or: [
      { senderUsername: sender, receiverUsername: receiver },
      { senderUsername: receiver, receiverUsername: sender }
    ]
  };

  // Ensure limit and skip are non-negative, and limit is at least 1
  const safeSkip = Math.max(0, skip); // skip can be 0
  const safeLimit = Math.max(1, limit); // limit must be at least 1

  try {
    const messages: IMessageDocument[] = await MessageModel.aggregate([
      { $match: query },
      { $sort: { createdAt: -1 } }, // IMPORTANT: Sort by NEWEST first for fetching older messages
      { $skip: safeSkip },         // Skip the 'N' newest messages (which we already have)
      { $limit: safeLimit }        // Get the next 'MESSAGES_PER_PAGE' older messages
    ]);
    // The messages array returned here will be newest to oldest due to the sort.
    // The frontend will need to reverse this to display oldest at top.
    return messages;
  } catch (error) {
    console.error("Error in getMessages service (MongoServerError):", error);
    return [];
  }
};


// You might also want a count of total messages for proper pagination
const getMessagesCount = async (sender: string, receiver: string): Promise<number> => {
  const query = {
    $or: [
      { senderUsername: sender, receiverUsername: receiver },
      { senderUsername: receiver, receiverUsername: sender },
    ],
  }; // Log the exact query
  try {
    const count = await MessageModel.countDocuments(query);
    return count;
  } catch (error) {
    console.error('Error in getMessagesCount:', error); // Catch any errors
    return 0; // Or throw, depending on your error handling strategy
  }
};

const getUserMessages = async (messageConversationId: string): Promise<IMessageDocument[]> => {
  const messages: IMessageDocument[] = await MessageModel.aggregate([
    { $match: { conversationId: messageConversationId } },
    { $sort: { createdAt: 1 } }
  ]);
  return messages;
};

const updateOffer = async (messageId: string, type: string): Promise<IMessageDocument> => {
  const message: IMessageDocument = await MessageModel.findOneAndUpdate(
    { _id: messageId },
    {
      $set: {
        [`offer.${type}`]: true
      }
    },
    { new: true }
  ) as IMessageDocument;
  return message;
};

const markMessageAsRead = async (messageId: string): Promise<IMessageDocument> => {
  const message: IMessageDocument = await MessageModel.findOneAndUpdate(
    { _id: messageId },
    {
      $set: {
        isRead: true
      }
    },
    { new: true }
  ) as IMessageDocument;
  socketIOChatObject.emit('message updated', message);
  return message;
};

const markManyMessagesAsRead = async (receiver: string, sender: string, messageId: string): Promise<IMessageDocument> => {
  await MessageModel.updateMany(
    { senderUsername: sender, receiverUsername: receiver, isRead: false },
    {
      $set: {
        isRead: true
      }
    },
  ) as IMessageDocument;
  const message: IMessageDocument = await MessageModel.findOne({ _id: messageId }).exec() as IMessageDocument;
  socketIOChatObject.emit('message updated', message);
  return message;
};

export {
  createConversation,
  addMessage,
  getConversation,
  getUserConversationList,
  getMessages,
  getMessagesCount,
  getUserMessages,
  updateOffer,
  markMessageAsRead,
  markManyMessagesAsRead
};
