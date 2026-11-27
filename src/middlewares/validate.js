import { InvariantError } from '../exceptions/index.js';

/**
 * Middleware untuk memvalidasi request dengan schema Joi.
 * @param {import('joi').Schema} schema
 * @param {'body' | 'query' | 'params'} property
 */
const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property] ?? {}, { abortEarly: true });

  if (error) {
    return next(new InvariantError(error.message));
  }

  if (property === 'body') req.body = value;
  else req.validated = { ...req.validated, [property]: value };
  return next();
};

export default validate;
