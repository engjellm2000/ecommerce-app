import Joi, { ObjectSchema } from 'joi';

const loginSchema: ObjectSchema = Joi.object().keys({
  username: Joi.alternatives().conditional(Joi.string().email(), {
    then: Joi.string().email().required().messages({
      'string.base': 'Email must be of type string',
      'string.email': 'Invalid email',
      'string.empty': 'Email is a required field'
    }),
    otherwise: Joi.string().min(4).max(12).required().messages({
      'string.base': 'Username must be of type string',
      'string.min': 'Invalid username',
      'string.max': 'Invalid username',
      'string.empty': 'Username is a required field'
    })
  }),
  password: Joi.string().min(8).max(50).required().messages({
    'string.base': 'Fjalëkalimi duhet të jetë një varg',
    'string.min': 'Fjalëkalimi duhet të ketë të paktën 8 karaktere',
    'string.max': 'Fjalëkalimi mund të ketë deri në 50 karaktere',
    'string.empty': 'Fjalëkalimi është një fushë e detyrueshme'
  }),
  browserName: Joi.string().optional(),
  deviceType: Joi.string().optional()
});

export { loginSchema };
