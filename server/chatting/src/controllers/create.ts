import crypto from 'crypto';

import { messageSchema } from '@chat/schemes/message';
import { BadRequestError} from '@engjellm2000/lib';
import { Request, Response } from 'express';
import { addMessage, createConversation } from '@chat/services/message.service';
import { StatusCodes } from 'http-status-codes';
import cloudinary, { UploadApiErrorResponse, UploadApiResponse } from 'cloudinary';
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

export function uploads(
  file: string,
  public_id?: string,
  overwrite?: boolean,
  invalidate?: boolean
): Promise<UploadApiResponse | UploadApiErrorResponse | undefined> {
  return new Promise((resolve) => {
    cloudinary.v2.uploader.upload(
      file,
      {
        public_id,
        overwrite,
        invalidate,
        resource_type: 'auto' // zip, images
      },
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error) resolve(error);
        resolve(result);
      }
    );
  });
}

const message = async (req: Request, res: Response): Promise<void> => {
  const { error } = await Promise.resolve(messageSchema.validate(req.body));
  if (error?.details) {
    throw new BadRequestError(error.details[0].message, 'Create message() method');
  }
  let file: string = req.body.file;
  const randomBytes: Buffer = await Promise.resolve(crypto.randomBytes(20));
  const randomCharacters: string = randomBytes.toString('hex');
  let result: UploadApiResponse;
  if (file) {
    result = (req.body.fileType === 'zip' ? await uploads(file, `${randomCharacters}.zip`) : await uploads(file)) as UploadApiResponse;
    if (!result.public_id) {
      throw new BadRequestError('File upload error. Try again', 'Create message() method');
    }
    file = result?.secure_url;
  }
  const messageData: IMessageDocument = {
    conversationId: req.body.conversationId,
    body: req.body.body,
    file,
    fileType: req.body.fileType,
    fileSize: req.body.fileSize,
    fileName: req.body.fileName,
    gigId: req.body.gigId,
    buyerId: req.body.buyerId,
    sellerId: req.body.sellerId,
    senderUsername: req.body.senderUsername,
    senderPicture: req.body.senderPicture,
    receiverUsername: req.body.receiverUsername,
    receiverPicture: req.body.receiverPicture,
    receiverEmail: req.body.receiverEmail,
    isRead: req.body.isRead,
    hasOffer: req.body.hasOffer,
    offer: req.body.offer
  };
  if (!req.body.hasConversationId) {
    await createConversation(`${messageData.conversationId}`, `${messageData.senderUsername}`, `${messageData.receiverUsername}`);
  }
  await addMessage(messageData);
  res.status(StatusCodes.OK).json({ message: 'Message added', conversationId: req.body.conversationId, messageData });
};

export { message };
