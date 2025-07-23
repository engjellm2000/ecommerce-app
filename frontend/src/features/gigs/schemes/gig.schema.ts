/* eslint-disable @typescript-eslint/no-explicit-any */
import { array, number, object, ObjectSchema, string } from 'yup';

import { ICreateGig } from '../interfaces/gig.interface';

const gigInfoSchema: ObjectSchema<ICreateGig | any> = object({
  sellerId: string().optional(),
  profilePicture: string().optional(),
  title: string()
    .max(80, { title: 'Titulli i shërbimit duhet të ketë maksimumi 80 karaktere' })
    .required({ title: 'Titulli i shërbimit është i detyrueshëm' }),
  categories: string()
    .notOneOf(['Select a category'], { categories: 'Zgjidh një kategori' })
    .required({ categories: 'Kategoria është e detyrueshme' }),
  description: string()
    .max(1200, { description: 'Përshkrimi duhet të ketë maksimumi 1200 karaktere' })
    .required({ description: 'Përshkrimi është i detyrueshëm' }),
  coverImage: string()
    .required({ coverImage: 'Fotografia kryesore e shërbimit është e detyrueshme' }),
  expectedDelivery: string()
    .notOneOf(['Expected delivery'], { expectedDelivery: 'Zgjidh afatin e dorëzimit' })
    .required({ expectedDelivery: 'Afati i dorëzimit është i detyrueshëm' }),
  basicDescription: string()
    .max(100, { basicDescription: 'Përshkrimi i shkurtër duhet të ketë maksimumi 100 karaktere' })
    .required({ basicDescription: 'Përshkrimi i shkurtër është i detyrueshëm' }),
  basicTitle: string()
    .max(40, { basicTitle: 'Titulli i shkurtër duhet të ketë maksimumi 40 karaktere' })
    .required({ basicTitle: 'Titulli i shkurtër është i detyrueshëm' }),
  subCategories: array(string())
    .min(1, { subCategories: 'Nënkategoria është e detyrueshme' }),
  tags: array(string())
    .min(1, { tags: 'Etiketat janë të detyrueshme' }),
  price: number()
    .min(5, { price: 'Çmimi është i detyrueshëm dhe duhet të jetë së paku 5' })
});

export { gigInfoSchema };
