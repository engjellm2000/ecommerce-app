import Joi, { ObjectSchema } from 'joi';

const emailSchema: ObjectSchema = Joi.object().keys({
  email: Joi.string().email().required().messages({
    'string.base': 'Field must be valid',
    'string.required': 'Field must be valid',
    'string.email': 'Field must be valid'
  })
});

const passwordSchema: ObjectSchema = Joi.object().keys({
  password: Joi.string().required().min(4).max(12).messages({
    'string.base': 'Password should be of type string',
    'string.min': 'Invalid password',
    'string.max': 'Invalid password',
    'string.empty': 'Password is a required field'
  }),
  confirmPassword: Joi.string().required().valid(Joi.ref('password')).messages({
    'any.only': 'Passwords should match',
    'any.required': 'Confirm password is a required field'
  })
});

const changePasswordSchema: ObjectSchema = Joi.object().keys({
  currentPassword: Joi.string().required().messages({
    'string.empty': 'Fjalëkalimi aktual është i detyrueshëm'
  }),
  newPassword: Joi.string()
    .min(8)
    .pattern(/[a-zA-Z]/)
    .pattern(/\d/)
    .pattern(/[!@#$%^&*(),.?":{}|<>]/)
    .required()
    .messages({
      'string.empty': 'Fjalëkalimi i ri është i detyrueshëm',
      'string.min': 'Të paktën 8 karaktere',
      'string.pattern.base': 'Fjalëkalimi i ri duhet të përmbajë shkronja, numra dhe karaktere speciale'
    })
});

export { emailSchema, passwordSchema, changePasswordSchema };
