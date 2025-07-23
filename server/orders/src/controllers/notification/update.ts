import { Request, Response } from 'express';
import { markNotificationAsRead } from '@order/services/notification.service';
import { StatusCodes } from 'http-status-codes';

const markNotificationAsReadHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { notificationId } = req.body;
    if (!notificationId) {
      res.status(StatusCodes.BAD_REQUEST).json({ message: 'notificationId mungon' });
      return;
    }

    const notification = await markNotificationAsRead(notificationId);
    res.status(StatusCodes.OK).json({ message: 'Notification marked as read', notification });
  } catch (error: any) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};

export { markNotificationAsReadHandler };
