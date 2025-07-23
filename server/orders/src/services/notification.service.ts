import { OrderNotificationModel } from '@order/models/notification.schema';
import { socketIOOrderObject } from '@order/server';
import { IOrderDocument, IOrderNotifcation } from '@engjellm2000/lib';
import { getOrderByOrderId } from '@order/services/order.service';
import mongoose from 'mongoose';

const createNotification = async (data: IOrderNotifcation): Promise<IOrderNotifcation> => {
  const notification: IOrderNotifcation = await OrderNotificationModel.create(data);
  return notification;
};

const getNotificationsById = async (userToId: string): Promise<IOrderNotifcation[]> => {
  const notifications: IOrderNotifcation[] = await OrderNotificationModel.aggregate([{ $match: { userTo: userToId } }]);
  return notifications;
};

const markNotificationAsRead = async (notificationId: string): Promise<IOrderNotifcation> => {
  console.log('notificationId:', notificationId);
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
  throw new Error('notificationId i pavlefshëm');
  }
  const notification: IOrderNotifcation = await OrderNotificationModel.findOneAndUpdate(
    { _id: notificationId },
    {
      $set: {
        isRead: true
      }
    },
    { new: true }
  ) as IOrderNotifcation;
  if (!notification.orderId) {
  throw new Error('notification.orderId mungon');
  }
  let order: IOrderDocument;
  try {
    order = await getOrderByOrderId(notification.orderId);
  } catch (error) {
  console.error('Gabim gjatë marrjes së order-it:', error);
  throw new Error('Order nuk u gjet');
  }
  socketIOOrderObject.emit('order notification', order, notification);
  return notification;
};


const sendNotification = async (data: IOrderDocument, userToId: string, message: string): Promise<void> => {
  const notification: IOrderNotifcation = {
    userTo: userToId,
    senderUsername: data.sellerUsername,
    senderPicture: data.sellerImage,
    receiverUsername: data.buyerUsername,
    receiverPicture: data.buyerImage,
    message,
    orderId: data.orderId
  } as IOrderNotifcation;
  const orderNotification: IOrderNotifcation = await createNotification(notification);
  socketIOOrderObject.emit('order notification', data, orderNotification);
};

export {
  createNotification,
  getNotificationsById,
  markNotificationAsRead,
  sendNotification
};
