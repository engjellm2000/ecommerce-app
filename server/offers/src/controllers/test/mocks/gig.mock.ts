import { IAuthPayload, ISellerGig } from '@engjellm2000/lib';
import { Response } from 'express';

export const gigMockRequest = (sessionData: IJWT, body: ISellerGig, currentUser?: IAuthPayload | null, params?: IParams) => ({
  session: sessionData,
  body,
  params,
  currentUser
});

export const gigMockResponse = (): Response => {
  const res: Response = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

export interface IJWT {
  jwt?: string;
}

export const authUserPayload: IAuthPayload = {
  id: 2,
  username: 'Filan',
  email: 'Filan@gmail.com',
  iat: 12345
};

export interface IParams {
  username?: string;
}

export const sellerGig: ISellerGig = {
  _id: '60263f14648fed5246e322d8',
  sellerId: '60263f14648fed5246e322e4',
  username: 'Filan',
  email: 'Filan@gmail.com',
  profilePicture: '',
  title: 'Do te bej cdo pune per ju',
  description: 'Do te kryej sherbimin per nje cmim te perballueshem.',
  categories: 'programim & teknologji',
  subCategories: ['Java', 'Javascript'],
  tags: ['Java', 'Javascript'],
  price: 50,
  expectedDelivery: '3',
  basicTitle: 'Cdo pune',
  basicDescription: 'Do kryej cdo sherbim',
  coverImage: ''
};
