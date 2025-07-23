import browseImage from 'src/assets/browse.png';
import collaborate from 'src/assets/collaborate.png';
import contact from 'src/assets/contact.png';
import create from 'src/assets/create.png';
import { IAuthUser } from 'src/features/auth/interfaces/auth.interface';
import { IBuyerDocument } from 'src/features/buyer/interfaces/buyer.interface';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { ICategory } from 'src/features/home/interfaces/home.interface';
import { IRatingTypes } from 'src/features/order/interfaces/review.interface';
import { ISellerDocument } from 'src/features/sellers/interfaces/seller.interface';


export const initialAuthUserValues: IAuthUser = {
  profilePublicId: null,
  country: null,
  createdAt: null,
  email: null,
  emailVerificationToken: null,
  emailVerified: null,
  id: null,
  passwordResetExpires: null,
  passwordResetToken: null,
  profilePicture: null,
  updatedAt: null,
  isSeller: false,
  purchasedGigs: [],
  username: null,
  browserName: null,   
  deviceType: null     
};


export const emptyBuyerData: IBuyerDocument = {
  _id: '',
  username: '',
  email: '',
  profilePicture: '',
  country: '',
  isSeller: false,
  purchasedGigs: [],
  createdAt: ''
};

export const emptySellerData: ISellerDocument = {
  _id: '',
  profilePublicId: '',
  fullName: '',
  profilePicture: '',
  username: '',
  email: '',
  description: '',
  country: '',
  oneliner: '',
  skills: [],
  ratingsCount: 0,
  ratingSum: 0,
  ratingCategories: {
    five: { value: 0, count: 0 },
    four: { value: 0, count: 0 },
    three: { value: 0, count: 0 },
    two: { value: 0, count: 0 },
    one: { value: 0, count: 0 }
  },
  recentDelivery: '',
  languages: [],
  responseTime: 0,
  experience: [],
  education: [],
  socialLinks: [],
  certificates: [],
  ongoingJobs: 0,
  completedJobs: 0,
  cancelledJobs: 0,
  totalEarnings: 0,
  totalGigs: 0,
  paypal: '',
  createdAt: ''
};

export const emptyGigData: ISellerGig = {
  _id: '',
  id: '',
  sellerId: '',
  title: '',
  username: '',
  profilePicture: '',
  email: '',
  description: '',
  basicDescription: '',
  basicTitle: '',
  expectedDelivery: '',
  active: true,
  categories: '',
  subCategories: [],
  tags: [],
  ratingsCount: 0,
  ratingSum: 0,
  ratingCategories: {
    five: { value: 0, count: 0 },
    four: { value: 0, count: 0 },
    three: { value: 0, count: 0 },
    two: { value: 0, count: 0 },
    one: { value: 0, count: 0 }
  },
  price: 0,
  coverImage: '',
  createdAt: ''
};

export const ratingTypes: IRatingTypes = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5'
};



export const categories: ICategory[] = [
  {
    name: 'Programim & Teknologji',
    icon: create
  },
  {
    name: 'Grafikë & Dizajn',
    icon: browseImage
  },
  {
    name: 'Marketing Digjital',
    icon: collaborate
  },
  {
    name: 'Shkrim & Përkthim',
    icon: contact
  },
  {
    name: 'Video & Animacion',
    icon: collaborate
  },
  {
    name: 'Muzikë & Audio',
    icon: collaborate
  },
  {
    name: 'Të Dhëna',
    icon: collaborate
  },
  {
    name: 'Biznes',
    icon: collaborate
  },
  {
    name: 'Ligj & Konsulencë',
    icon: collaborate // optionally use a "law" or "briefcase" icon
  },
  {
    name: 'Arkitekturë & Inxhinieri',
    icon: collaborate
  },
  {
    name: 'Stil Jete & Trajnim',
    icon: collaborate
  },
  {
    name: 'Edukim & Mësimdhënie',
    icon: collaborate
  },
  {
    name: 'Turizëm & Udhëtime',
    icon: collaborate
  },
  {
    name: 'Shërbime Virtuale',
    icon: collaborate
  },
  {
    name: 'Shitje & Tregti',
    icon: collaborate
  },
  {
    name: 'Administrim & Asistencë',
    icon: collaborate
  },
  {
    name: 'Financa & Kontabilitet',
    icon: collaborate
  }
];



export const PASSWORD_TYPE = {
  TEXT: 'text',
  PASSWORD: 'password'
};

export const STATIC_DATA = {
  EMPTY: '',
  USERNAME: 'username',
  PASSWORD: 'password',
  CONFIRM_PASSWORD: 'confirmPassword',
  EMAIL: 'email',
  COUNTRY: 'country',
  PROFILE_PICTURE: 'profilePicture',
  TITLE: 'title',
  BASIC_TITLE: 'basicTitle',
  BASIC_DESCRIPTION: 'basicDescription',
  DESCRIPTION: 'description',
  CATEGORIES: 'categories',
  SUB_CATEGORIES: 'subCategories',
  TAGS: 'tags',
  PRICE: 'price',
  EXPECTED_DELIVERY: 'expectedDelivery',
  COVER_IMAGE: 'coverImage',
  FULLNAME: 'fullName',
  ONELINER: 'oneliner',
  RESPONSE_TIME: 'responseTime',
  YEAR: 'year',
  MAJOR: 'major',
  UNIVERSITY: 'university',
  COMPANY: 'company',
  START_DATE: 'startDate',
  END_DATE: 'endDate',
  LANGUAGE: 'language',
  LEVEL: 'level'
};
