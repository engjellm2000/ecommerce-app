import { IAuthPayload, IBuyerDocument } from '@engjellm2000/lib';
import { Response } from 'express';

export const buyerMockRequest = (sessionData: IJWT, currentUser?: IAuthPayload | null, params?: IParams) => ({
  session: sessionData,
  params,
  currentUser
});

export const buyerMockResponse = (): Response => {
  const res: Response = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

export interface IJWT {
  jwt?: string;
}

export interface IParams {
  username?: string;
}

export const authUserPayload: IAuthPayload = {
  id: 1,
  username: 'filan',
  email: 'filan@test.com',
  iat: 1235282483
};

export const buyerDocument: IBuyerDocument = {
  _id: '428475874bwhsqw2939829',
  username: 'filan',
  email: 'filan@test.com',
  country: 'Kosove',
  profilePicture: '',
  isSeller: false,
  purchasedGigs: [],
  createdAt: '2023-12-19T07:42:24.431Z',
};
