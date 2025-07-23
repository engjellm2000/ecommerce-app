import { config } from '@order/config';
import { OrderModel } from '@order/models/order.schema';
import { publishDirectMessage } from '@order/queues/order.producer';
import { orderChannel } from '@order/server';
import {
  IDeliveredWork,
  IExtendedDelivery,
  IOrderDocument,
  IOrderMessage,
  IReviewMessageDetails,
  lowerCase
} from '@engjellm2000/lib';
import { sendNotification } from '@order/services/notification.service';

export const getOrderByOrderId = async (orderId: string): Promise<IOrderDocument> => {
  const order: IOrderDocument[] = (await OrderModel.aggregate([{ $match: { orderId } }])) as IOrderDocument[];
  return order[0];
};

export const getOrdersBySellerId = async (sellerId: string): Promise<IOrderDocument[]> => {
  const orders: IOrderDocument[] = (await OrderModel.aggregate([{ $match: { sellerId } }])) as IOrderDocument[];
  return orders;
};

export const getOrdersByBuyerId = async (buyerId: string): Promise<IOrderDocument[]> => {
  const orders: IOrderDocument[] = (await OrderModel.aggregate([{ $match: { buyerId } }])) as IOrderDocument[];
  return orders;
};

export const createOrder = async (data: IOrderDocument): Promise<IOrderDocument> => {
  // Validate payment intent before creating order
  if (!data.paymentIntent || 
      data.paymentIntent === 'undefined' || 
      data.paymentIntent === 'null' || 
      data.paymentIntent.trim() === '' ||
      !data.paymentIntent.startsWith('pi_')) {
    throw new Error(`Invalid payment intent ID: ${data.paymentIntent}`);
  }

  const order: IOrderDocument = await OrderModel.create(data);
  const messageDetails: IOrderMessage = {
    sellerId: data.sellerId,
    ongoingJobs: 1,
    type: 'create-order'
  };
  
  // update seller info
  await publishDirectMessage(
    orderChannel,
    'app-seller-update',
    'user-seller',
    JSON.stringify(messageDetails),
    'Details sent to users service'
  );
  
  const emailMessageDetails: IOrderMessage = {
    orderId: data.orderId,
    invoiceId: data.invoiceId,
    orderDue: `${data.offer.newDeliveryDate}`,
    amount: `${data.price}`,
    buyerUsername: lowerCase(data.buyerUsername),
    sellerUsername: lowerCase(data.sellerUsername),
    receiverEmail: lowerCase(data.sellerEmail),
    title: data.offer.gigTitle,
    description: data.offer.description,
    requirements: data.requirements,
    serviceFee: `${order.serviceFee}`,
    total: `${order.price + order.serviceFee!}`,
    orderUrl: `${config.CLIENT_URL}/orders/${data.orderId}/activities`,
    template: 'orderPlaced'
  };
  
  // send email
  await publishDirectMessage(
    orderChannel,
    'app-order-messaging',
    'order-email',
    JSON.stringify(emailMessageDetails),
    'Order email sent to messaging service.'
  );

  const MessageDetails: IOrderMessage = {
    orderId: data.orderId,
    invoiceId: data.invoiceId,
    orderDue: `${data.offer.newDeliveryDate}`,
    amount: `${data.price}`,
    buyerUsername: lowerCase(data.buyerUsername),
    sellerUsername: lowerCase(data.sellerUsername),
    receiverEmail: lowerCase(data.buyerEmail),
    title: data.offer.gigTitle,
    description: data.offer.description,
    requirements: data.requirements,
    serviceFee: `${order.serviceFee}`,
    total: `${order.price + order.serviceFee!}`,
    orderUrl: `${config.CLIENT_URL}/orders/${data.orderId}/activities`,
    template: 'orderReceipt'
  };

   await publishDirectMessage(
    orderChannel,
    'app-order-messaging',
    'order-email',
    JSON.stringify(MessageDetails),
    'Order email sent to messaging service.'
  );
  
  sendNotification(order, data.sellerUsername, 'Vendosi një porosi për shërbimin tuaj'); // "Placed an order for your service"


  sendNotification(order, data.buyerUsername, 'Fatura e Porosisë suaj'); // "Your Order Invoice"

  return order;

};



export const cancelOrder = async (orderId: string, data: IOrderMessage): Promise<IOrderDocument> => {
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        cancelled: true,
        status: 'anuluar',
        approvedAt: new Date()
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  
  // update seller info
  await publishDirectMessage(
    orderChannel,
    'app-seller-update',
    'user-seller',
    JSON.stringify({ type: 'cancel-order', sellerId: data.sellerId }),
    'Cancelled order details sent to users service.'
  );
  
  // update buyer info
  await publishDirectMessage(
    orderChannel,
    'app-buyer-update',
    'user-buyer',
    JSON.stringify({ type: 'cancel-order', buyerId: data.buyerId, purchasedGigs: data.purchasedGigs }),
    'Cancelled order details sent to users service.'
  );
  
  // send cancellation email to buyer
  const emailMessageDetails: IOrderMessage = {
    orderId: order.orderId,
    buyerUsername: lowerCase(order.buyerUsername),
    sellerUsername: lowerCase(order.sellerUsername),
    receiverEmail: lowerCase(order.buyerEmail),
    title: order.offer.gigTitle,
    description: order.offer.description,
    orderUrl: `${config.CLIENT_URL}/orders/${orderId}/activities`,
    template: 'orderCancelled'
  };
  
  await publishDirectMessage(
    orderChannel,
    'app-order-messaging',
    'order-email',
    JSON.stringify(emailMessageDetails),
    'Order cancellation email sent to messaging service.'
  );
  
  sendNotification(order, order.buyerUsername, `Anuloi Porosine tuaj`);
  return order;
};


export const approveOrder = async (orderId: string, data: IOrderMessage): Promise<IOrderDocument> => {
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        approved: true,
        status: 'kompletuar',
        approvedAt: new Date()
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;

  const messageDetails: IOrderMessage = {
    sellerId: data.sellerId,
    buyerId: data.buyerId,
    ongoingJobs: -1, // Always decrement by 1 when approving an order
    completedJobs: data.completedJobs,
    totalEarnings: data.totalEarnings,
    recentDelivery: `${new Date()}`,
    type: 'approve-order'
  };
  
  // update seller info
  await publishDirectMessage(
    orderChannel,
    'app-seller-update',
    'user-seller',
    JSON.stringify(messageDetails),
    'Approved order details sent to users service.'
  );
  
  // update buyer info
  await publishDirectMessage(
    orderChannel,
    'app-buyer-update',
    'user-buyer',
    JSON.stringify({ type: 'purchased-gigs', buyerId: data.buyerId, purchasedGigs: data.purchasedGigs }),
    'Approved order details sent to users service.'
  );
  
  sendNotification(order, order.sellerUsername, 'Aprovoi dorëzimin e porosisë suaj'); // "Approved your order delivery"
  return order;
};

export const sellerDeliverOrder = async (orderId: string, delivered: boolean, deliveredWork: IDeliveredWork): Promise<IOrderDocument> => {
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        delivered,
        status: 'dorezuar',
        ['events.orderDelivered']: new Date()
      },
      $push: {
        deliveredWork
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  if (order) {
    const messageDetails: IOrderMessage = {
      orderId,
      buyerUsername: lowerCase(order.buyerUsername),
      sellerUsername: lowerCase(order.sellerUsername),
      receiverEmail: lowerCase(order.buyerEmail),
      title: order.offer.gigTitle,
      description: order.offer.description,
      orderUrl: `${config.CLIENT_URL}/orders/${orderId}/activities`,
      template: 'orderDelivered'
    };
    // send email
    await publishDirectMessage(
      orderChannel,
      'app-order-messaging',
      'order-email',
      JSON.stringify(messageDetails),
      'Order delivered message sent to messaging service.'
    );
    sendNotification(order, order.buyerUsername, 'Dorëzoi porosinë tuaj'); // "Delivered your order"
  }
  return order;
};

export const requestDeliveryExtension = async (orderId: string, data: IExtendedDelivery): Promise<IOrderDocument> => {
  const { newDate, days, reason, originalDate } = data;
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        ['requestExtension.originalDate']: originalDate,
        ['requestExtension.newDate']: newDate,
        ['requestExtension.days']: days,
        ['requestExtension.reason']: reason
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  if (order) {
    const messageDetails: IOrderMessage = {
      buyerUsername: lowerCase(order.buyerUsername),
      sellerUsername: lowerCase(order.sellerUsername),
      originalDate: order.offer.oldDeliveryDate,
      receiverEmail: lowerCase(order.buyerEmail), 
      newDate: order.offer.newDeliveryDate,
      reason: order.offer.reason,
      orderUrl: `${config.CLIENT_URL}/orders/${orderId}/activities`,
      template: 'orderExtension'
    };
    // send email
    await publishDirectMessage(
      orderChannel,
      'app-order-messaging',
      'order-email',
      JSON.stringify(messageDetails),
      'Order delivered message sent to messaging service.'
    );
    sendNotification(order, order.buyerUsername, 'Kërkoi zgjatje të afatit të dorëzimit'); // "Requested an order delivery date extension"
  }
  return order;
};

export const approveDeliveryDate = async (orderId: string, data: IExtendedDelivery): Promise<IOrderDocument> => {
  const { newDate, days, reason, deliveryDateUpdate } = data;
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        ['offer.deliveryInDays']: days,
        ['offer.newDeliveryDate']: newDate,
        ['offer.reason']: reason,
        ['events.deliveryDateUpdate']: new Date(`${deliveryDateUpdate}`),
        requestExtension: {
          originalDate: '',
          newDate: '',
          days: 0,
          reason: ''
        }
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  if (order) {
    const messageDetails: IOrderMessage = {
      subject: 'Congratulations: Your extension request was approved',
      buyerUsername: lowerCase(order.buyerUsername),
      sellerUsername: lowerCase(order.sellerUsername),
      receiverEmail: order.sellerEmail, 
      header: 'Request Accepted',
      type: 'accepted',
      message: 'You can continue working on the order.',
      orderUrl: `${config.CLIENT_URL}/orders/${orderId}/activities`,
      template: 'orderExtensionApproval'
    };
    // send email
    await publishDirectMessage(
      orderChannel,
      'app-order-messaging',
      'order-email',
      JSON.stringify(messageDetails),
      'Order request extension approval message sent to messaging service.'
    );
    sendNotification(order, order.sellerUsername, 'Aprovoi kërkesën tuaj për zgjatje të afatit'); // "Approved your delivery date extension request"
  }
  return order;
};

export const rejectDeliveryDate = async (orderId: string): Promise<IOrderDocument> => {
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId },
    {
      $set: {
        requestExtension: {
          originalDate: '',
          newDate: '',
          days: 0,
          reason: ''
        }
      }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  if (order) {
    const messageDetails: IOrderMessage = {
      subject: 'Sorry: Your extension request was rejected',
      buyerUsername: lowerCase(order.buyerUsername),
      sellerUsername: lowerCase(order.sellerUsername),
      receiverEmail: lowerCase(order.sellerEmail), 
      header: 'Request Rejected',
      type: 'rejected',
      message: 'You can contact the buyer for more information.',
      orderUrl: `${config.CLIENT_URL}/orders/${orderId}/activities`,
      template: 'orderExtensionApproval'
    };
    // send email
    await publishDirectMessage(
      orderChannel,
      'app-order-messaging',
      'order-email',
      JSON.stringify(messageDetails),
      'Order request extension rejection message sent to messaging service.'
    );
    sendNotification(order, order.sellerUsername, 'Refuzoi kërkesën tuaj për zgjatje të afatit'); // "Rejected your delivery date extension request"
  }
  return order;
};

export const updateOrderReview = async (data: IReviewMessageDetails): Promise<IOrderDocument> => {
  const order: IOrderDocument = (await OrderModel.findOneAndUpdate(
    { orderId: data.orderId },
    {
      $set:
        data.type === 'buyer-review'
          ? {
            buyerReview: {
              rating: data.rating,
              review: data.review,
              created: new Date(`${data.createdAt}`)
            },
            ['events.buyerReview']: new Date(`${data.createdAt}`)
          }
          : {
            sellerReview: {
              rating: data.rating,
              review: data.review,
              created: new Date(`${data.createdAt}`)
            },
            ['events.sellerReview']: new Date(`${data.createdAt}`)
          }
    },
    { new: true }
  ).exec()) as IOrderDocument;
  sendNotification(order, data.type === 'buyer-review' ? order.sellerUsername : order.buyerUsername, `Ju ka lënë një vlerësim prej ${data.rating} yjesh`); // "Left you a X star review"
  return order;
};
