import { Router } from 'express';
import authenticate from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import * as schemas from '../validators/schemas.js';
import * as users from '../controllers/usersController.js';
import * as auth from '../controllers/authenticationsController.js';
import * as companies from '../controllers/companiesController.js';
import * as categories from '../controllers/categoriesController.js';
import * as jobs from '../controllers/jobsController.js';
import * as applications from '../controllers/applicationsController.js';
import * as bookmarks from '../controllers/bookmarksController.js';
import * as profile from '../controllers/profileController.js';
import * as documents from '../controllers/documentsController.js';
import uploadDocument from '../middlewares/upload.js';

const router = Router();

// Users
router.post('/users', validate(schemas.userPayloadSchema), users.postUser);
router.get('/users/:id', users.getUserById);
router.put('/users/:id', authenticate, validate(schemas.userUpdateSchema), users.putUserById);

// Authentications
router.post('/authentications', validate(schemas.loginPayloadSchema), auth.postAuthentication);
router.put('/authentications', validate(schemas.refreshTokenPayloadSchema), auth.putAuthentication);
router.delete(
  '/authentications',
  authenticate,
  validate(schemas.refreshTokenPayloadSchema),
  auth.deleteAuthentication,
);

// Companies
router.get('/companies', companies.getCompanies);
router.get('/companies/:id', companies.getCompanyById);
router.post('/companies', authenticate, validate(schemas.companyPayloadSchema), companies.postCompany);
router.put('/companies/:id', authenticate, validate(schemas.companyUpdateSchema), companies.putCompanyById);
router.delete('/companies/:id', authenticate, companies.deleteCompanyById);

// Categories
router.get('/categories', categories.getCategories);
router.get('/categories/:id', categories.getCategoryById);
router.post('/categories', authenticate, validate(schemas.categoryPayloadSchema), categories.postCategory);
router.put('/categories/:id', authenticate, validate(schemas.categoryUpdateSchema), categories.putCategoryById);
router.delete('/categories/:id', authenticate, categories.deleteCategoryById);

// Jobs
router.get('/jobs', validate(schemas.jobQuerySchema, 'query'), jobs.getJobs);
router.get('/jobs/company/:companyId', jobs.getJobsByCompanyId);
router.get('/jobs/category/:categoryId', jobs.getJobsByCategoryId);
router.get('/jobs/:id', jobs.getJobById);
router.post('/jobs', authenticate, validate(schemas.jobPayloadSchema), jobs.postJob);
router.put('/jobs/:id', authenticate, validate(schemas.jobUpdateSchema), jobs.putJobById);
router.delete('/jobs/:id', authenticate, jobs.deleteJobById);

// Bookmarks
router.post('/jobs/:jobId/bookmark', authenticate, bookmarks.postBookmark);
router.get('/jobs/:jobId/bookmark/:id', authenticate, bookmarks.getBookmarkById);
router.delete('/jobs/:jobId/bookmark', authenticate, bookmarks.deleteBookmark);
router.get('/bookmarks', authenticate, bookmarks.getBookmarks);

// Applications
router.post(
  '/applications',
  authenticate,
  validate(schemas.applicationPayloadSchema),
  applications.postApplication,
);
router.get('/applications', authenticate, applications.getApplications);
router.get('/applications/user/:userId', authenticate, applications.getApplicationsByUserId);
router.get('/applications/job/:jobId', authenticate, applications.getApplicationsByJobId);
router.get('/applications/:id', authenticate, applications.getApplicationById);
router.put(
  '/applications/:id',
  authenticate,
  validate(schemas.applicationUpdateSchema),
  applications.putApplicationById,
);
router.delete('/applications/:id', authenticate, applications.deleteApplicationById);

// Documents (CV/Resume PDF)
router.post('/documents', authenticate, uploadDocument, documents.postDocument);
router.get('/documents', documents.getDocuments);
router.get('/documents/:id', documents.getDocumentById);
router.delete('/documents/:id', authenticate, documents.deleteDocumentById);

// Profile
router.get('/profile', authenticate, profile.getProfile);
router.get('/profile/applications', authenticate, profile.getProfileApplications);
router.get('/profile/bookmarks', authenticate, profile.getProfileBookmarks);

export default router;
