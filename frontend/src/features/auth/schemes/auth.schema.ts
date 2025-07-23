import { object, ObjectSchema, string, ref } from 'yup';
import { IResetPassword, ISignInPayload, ISignUpPayload } from '../interfaces/auth.interface';

const loginUserSchema: ObjectSchema<ISignInPayload> = object({
  username: string()
    .required('Emri i përdoruesit është një fushë e detyrueshme')
    .min(4, 'Emri i përdoruesit duhet të jetë të paktën 4 karaktere'),
  password: string()
    .required('Fjalëkalimi është një fushë e detyrueshme')
    .min(4, 'Fjalëkalimi duhet të jetë të paktën 4 karaktere'),
  browserName: string().nullable(),
  deviceType: string().nullable(),
});

const registerUserSchema: ObjectSchema<ISignUpPayload> = object({
  username: string()
    .required('Emri i përdoruesit është një fushë e detyrueshme')
    .min(4, 'Emri i përdoruesit duhet të jetë të paktën 4 karaktere'),
  password: string()
    .required('Fjalëkalimi është një fushë e detyrueshme')
    .min(4, 'Fjalëkalimi duhet të jetë të paktën 4 karaktere')
    .test('password-strength', 'Fjalëkalimi nuk plotëson kërkesat', function (value) {
      if (!value) return false;
      const hasLetters = /[a-zA-Z]/.test(value);
      const hasNumbers = /\d/.test(value);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);
      const length = value.length;

      if (length < 6 || (!hasLetters && !hasNumbers && !hasSpecial)) {
        return this.createError({ message: 'Fjalëkalimi është i dobët', path: 'password', params: { strength: 'weak' } });
      } else if (length >= 6 && length < 8 && hasLetters && hasNumbers && !hasSpecial) {
        return this.createError({ message: 'Fjalëkalimi është mesatar', path: 'password', params: { strength: 'medium' } });
      } else if (length >= 8 && hasLetters && hasNumbers && hasSpecial) {
        return true
      }
      return true;
    }),
  email: string()
    .required('Email është një fushë e detyrueshme')
    .email('Email-i i dhënë nuk është i vlefshëm'),
  country: string()
    .required('Shteti është një fushë e detyrueshme')
    .test('is-valid-country', 'Shteti është i vlefshëm', function (value) {
      return value && value !== 'Përzgjidh Shtetin' ? true : false;
    }),
  profilePicture: string()
    .required('Fotografia e profilit është një fushë e detyrueshme')
    .test('is-valid-profile-picture', 'Imazhi i profilit është i vlefshëm', function (value) {
      return value && value !== '' ? true : false;
    }),
  browserName: string().nullable(),
  deviceType: string().nullable(),
});

const resetPasswordSchema: ObjectSchema<IResetPassword> = object({
  password: string()
    .required('Fjalëkalimi është një fushë e detyrueshme')
    .min(8, 'Fjalëkalimi duhet të jetë të paktën 8 karaktere')
    .matches(/[a-zA-Z]/, 'Fjalëkalimi duhet të përmbajë shkronja')
    .matches(/\d/, 'Fjalëkalimi duhet të përmbajë numra')
    .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Fjalëkalimi duhet të përmbajë karaktere speciale'),
  confirmPassword: string()
    .required('Konfirmoni fjalëkalimin është një fushë e detyrueshme')
    .oneOf([ref('password')], 'Fjalëkalimet nuk përputhen'),
});

export { loginUserSchema, registerUserSchema, resetPasswordSchema };