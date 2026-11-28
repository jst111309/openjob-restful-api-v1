import Joi from 'joi';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const EXPERIENCE_LEVELS = ['entry', 'junior', 'mid', 'senior', 'lead'];
const LOCATION_TYPES = ['onsite', 'remote', 'hybrid'];
const JOB_STATUSES = ['open', 'close'];
const APPLICATION_STATUSES = ['pending', 'accepted', 'rejected'];

// Users
export const userPayloadSchema = Joi.object({
  name: Joi.string().max(100).required(),
  email: Joi.string().email().max(255).required(),
  password: Joi.string().min(6).max(72).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
}).unknown(true);

export const userUpdateSchema = Joi.object({
  name: Joi.string().max(100),
  email: Joi.string().email().max(255),
  password: Joi.string().min(6).max(72),
}).min(1);

// Authentications
export const loginPayloadSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
}).unknown(true);

export const refreshTokenPayloadSchema = Joi.object({
  refreshToken: Joi.string().required(),
}).unknown(true);

// Companies
export const companyPayloadSchema = Joi.object({
  name: Joi.string().max(150).required(),
  location: Joi.string().max(150).required(),
  description: Joi.string().allow('', null),
}).unknown(true);

export const companyUpdateSchema = Joi.object({
  name: Joi.string().max(150),
  location: Joi.string().max(150),
  description: Joi.string().allow('', null),
}).unknown(true);

// Categories
export const categoryPayloadSchema = Joi.object({
  name: Joi.string().max(100).required(),
}).unknown(true);

export const categoryUpdateSchema = Joi.object({
  name: Joi.string().max(100),
}).unknown(true);

// Jobs
const jobFields = {
  company_id: Joi.string().max(50),
  category_id: Joi.string().max(50),
  title: Joi.string().max(200),
  description: Joi.string(),
  job_type: Joi.string().valid(...JOB_TYPES),
  experience_level: Joi.string().valid(...EXPERIENCE_LEVELS),
  location_type: Joi.string().valid(...LOCATION_TYPES),
  location_city: Joi.string().max(100).allow('', null),
  salary_min: Joi.number().integer().min(0).allow(null),
  salary_max: Joi.number().integer().min(0).allow(null),
  is_salary_visible: Joi.boolean(),
  status: Joi.string().valid(...JOB_STATUSES),
};

const salaryRangeCheck = (value, helpers) => {
  const { salary_min: min, salary_max: max } = value;
  if (min != null && max != null && max < min) {
    return helpers.message('"salary_max" harus lebih besar atau sama dengan "salary_min"');
  }
  return value;
};

export const jobPayloadSchema = Joi.object({
  ...jobFields,
  company_id: jobFields.company_id.required(),
  category_id: jobFields.category_id.required(),
  title: jobFields.title.required(),
  description: jobFields.description.required(),
  job_type: jobFields.job_type.required(),
  experience_level: jobFields.experience_level.required(),
  location_type: jobFields.location_type.required(),
  is_salary_visible: jobFields.is_salary_visible.default(true),
  status: jobFields.status.default('open'),
}).unknown(true).custom(salaryRangeCheck);

export const jobUpdateSchema = Joi.object(jobFields).unknown(true).custom(salaryRangeCheck);

export const jobQuerySchema = Joi.object({
  title: Joi.string().allow(''),
  'company-name': Joi.string().allow(''),
}).unknown(true);

// Applications
export const applicationPayloadSchema = Joi.object({
  user_id: Joi.string().max(50),
  job_id: Joi.string().max(50).required(),
  status: Joi.string().valid(...APPLICATION_STATUSES).default('pending'),
}).unknown(true);

export const applicationUpdateSchema = Joi.object({
  status: Joi.string().valid(...APPLICATION_STATUSES).required(),
}).unknown(true);
