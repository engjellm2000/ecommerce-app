import { array, boolean, object, ObjectSchema, string } from 'yup';

import { IEducation, IExperience, ILanguage, IPersonalInfoData } from '../interfaces/seller.interface';

const personalInfoSchema: ObjectSchema<IPersonalInfoData> = object({
  fullName: string().required({ fullName: 'Ju lutem shkruani emrin e plotë' }),
  profilePicture: string().required({ profilePicture: 'Ju lutem ngarkoni një foto profili' }),
  description: string().required({ description: 'Përshkrimi është një fushë e detyrueshme' }),
  responseTime: string().required({ responseTime: 'Koha e përgjigjes është një fushë e detyrueshme' }),
  oneliner: string().required({ oneliner: 'Përshkrimi i shkurtër është i detyrueshëm' })
});

const experienceSchema: ObjectSchema<IExperience> = object({
  _id: string().optional(),
  title: string().required({ title: 'Titulli është një fushë e detyrueshme' }),
  company: string().required({ company: 'Kompania është një fushë e detyrueshme' }),
  startDate: string()
    .notOneOf(['Start Year'], { startDate: 'Zgjidh një vit fillimi' })
    .required({ startDate: 'Viti i fillimit është i detyrueshëm' }),
  endDate: string()
    .notOneOf(['End Year'], { endDate: 'Zgjidh një vit përfundimi' })
    .required({ endDate: 'Viti i përfundimit është i detyrueshëm' }),
  description: string().required({ description: 'Përshkrimi është një fushë e detyrueshme' }),
  currentlyWorkingHere: boolean().optional()
});

const educationSchema: ObjectSchema<IEducation> = object({
  _id: string().optional(),
  country: string()
    .notOneOf(['Country'], { country: 'Zgjidh një shtet' })
    .required({ country: 'Shteti është një fushë e detyrueshme' }),
  university: string().required({ university: 'Universiteti është një fushë e detyrueshme' }),
  title: string()
    .notOneOf(['Title'], { title: 'Shto një titull' })
    .required({ title: 'Titulli është një fushë e detyrueshme' }),
  major: string().required({ major: 'Dega është një fushë e detyrueshme' }),
  year: string()
    .notOneOf(['Year'], { year: 'Zgjidh një vit' })
    .required({ year: 'Viti është një fushë e detyrueshme' })
});

const languagesSchema: ObjectSchema<ILanguage> = object({
  _id: string().optional(),
  language: string().required({ language: 'Gjuha është një fushë e detyrueshme' }),
  level: string()
    .notOneOf(['Level'], { level: 'Zgjidh një nivel' })
    .required({ level: 'Niveli është një fushë e detyrueshme' })
});

const skillSchema = string().required('Ju lutem shtoni të paktën 1 aftësi');

const ArrayOfExperienceSchema = array().of(experienceSchema);
const ArrayOfEducationSchema = array().of(educationSchema);
const ArrayOfSkillsSchema = array().of(skillSchema);
const ArrayOfLanguagesSchema = array().of(languagesSchema);

export { ArrayOfEducationSchema, ArrayOfExperienceSchema, ArrayOfLanguagesSchema, ArrayOfSkillsSchema, personalInfoSchema };
