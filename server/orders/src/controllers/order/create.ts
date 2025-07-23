import Stripe from 'stripe';
import { Request, Response } from 'express';
import { config } from '@order/config';
import { StatusCodes } from 'http-status-codes';
import { orderSchema } from '@order/schemes/order';
import { BadRequestError, IOrderDocument } from '@engjellm2000/lib'; // Use library interface
import { createOrder } from '@order/services/order.service';


const stripe: Stripe = new Stripe(config.STRIPE_API_KEY!, {
  typescript: true
});

// Helper function to convert your local data to library format
const convertToLibraryFormat = (orderData: any): IOrderDocument => {
  // If offer exists and has Date objects, convert them to strings
  if (orderData.offer && orderData.offer.oldDeliveryDate instanceof Date) {
    return {
      ...orderData,
      offer: {
        ...orderData.offer,
        oldDeliveryDate: orderData.offer.oldDeliveryDate.toISOString(),
        newDeliveryDate: orderData.offer.newDeliveryDate.toISOString()
      }
    };
  }
  return orderData;
};

const intent = async (req: Request, res: Response): Promise<void> => {
  const customer: Stripe.Response<Stripe.ApiSearchResult<Stripe.Customer>> = await stripe.customers.search({
    query: `email:"${req.currentUser!.email}"`
  });
  let customerId = '';
  if (customer.data.length === 0) {
    const createdCustomer: Stripe.Response<Stripe.Customer> = await stripe.customers.create({
      email: `${req.currentUser!.email}`,
      metadata: {
        buyerId: `${req.body.buyerId}`
      }
    });
    customerId = createdCustomer.id;
  } else {
    customerId = customer.data[0].id;
  }

  let paymentIntent: Stripe.Response<Stripe.PaymentIntent>;
  if (customerId) {
    // the service charge is 5.5% of the purchase amount
    // for purchases under $50, an additional $2 is applied
    const serviceFee: number = req.body.price < 50 ? (5.5 / 100) * req.body.price + 2 : (5.5 / 100) * req.body.price;
    paymentIntent = await stripe.paymentIntents.create({
      amount: Math.floor((req.body.price + serviceFee) * 100),
      currency: 'usd',
      customer: customerId,
      automatic_payment_methods: { enabled: true },
    });
  }
  res.status(StatusCodes.CREATED).json({
    message: 'Order intent created successfully.',
    clientSecret: paymentIntent!.client_secret,
    paymentIntentId: paymentIntent!.id
  });
};

const order = async (req: Request, res: Response): Promise<void> => {
  const { error } = await Promise.resolve(orderSchema.validate(req.body));
  if (error?.details) {
    throw new BadRequestError(error.details[0].message, 'Create order() method');
  }
  const serviceFee: number = req.body.price < 50 ? (5.5 / 100) * req.body.price + 2 : (5.5 / 100) * req.body.price;
  
  // Build order data using library interface format
  let orderData: IOrderDocument = {
    ...req.body,
    serviceFee,
    buyerUsername: req.currentUser!.username || req.body.buyerUsername,
    buyerEmail: req.currentUser!.email || req.body.buyerEmail,
  };

  if (!orderData.buyerId || orderData.buyerId === 'undefined') {
    throw new BadRequestError('Invalid buyerId', 'Create order() method');
  }

  // Convert to library format if needed
  const convertedOrderData = convertToLibraryFormat(orderData);
  
  const order: IOrderDocument = await createOrder(convertedOrderData);
  res.status(StatusCodes.CREATED).json({ message: 'Order created successfully.', order });
};

export { intent, order };