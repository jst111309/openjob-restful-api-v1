import * as applicationsService from '../services/applicationsService.js';
import * as cache from '../services/cacheService.js';
import { publishApplicationCreated } from '../services/producerService.js';

const { cacheKeys } = cache;

const invalidateApplicationLists = ({ user_id: userId, job_id: jobId }) => cache.del(
  cacheKeys.applicationsByUser(userId),
  cacheKeys.applicationsByJob(jobId),
);

export const postApplication = async (req, res) => {
  const application = await applicationsService.addApplication({
    ...req.body,
    user_id: req.body.user_id ?? req.user.id,
  });

  await invalidateApplicationLists(application);

  // Dikirim tanpa menunggu agar tidak memperlambat respons.
  publishApplicationCreated(application.id);

  res.status(201).json({
    status: 'success',
    message: 'Application berhasil ditambahkan',
    data: {
      id: application.id,
      user_id: application.user_id,
      job_id: application.job_id,
      status: application.status,
    },
  });
};

export const getApplications = async (req, res) => {
  const applications = await applicationsService.getApplications();
  res.json({ status: 'success', data: { applications } });
};

export const getApplicationById = async (req, res) => {
  const { id } = req.params;
  const application = await cache.remember(
    res,
    cacheKeys.application(id),
    () => applicationsService.getApplicationById(id),
  );
  res.json({ status: 'success', data: application });
};

export const getApplicationsByUserId = async (req, res) => {
  const { userId } = req.params;
  const applications = await cache.remember(
    res,
    cacheKeys.applicationsByUser(userId),
    () => applicationsService.getApplicationsByUserId(userId),
  );
  res.json({ status: 'success', data: { applications } });
};

export const getApplicationsByJobId = async (req, res) => {
  const { jobId } = req.params;
  const applications = await cache.remember(
    res,
    cacheKeys.applicationsByJob(jobId),
    () => applicationsService.getApplicationsByJobId(jobId),
  );
  res.json({ status: 'success', data: { applications } });
};

export const putApplicationById = async (req, res) => {
  const { id } = req.params;
  const application = await applicationsService.editApplicationStatusById(id, req.body.status);

  await cache.del(cacheKeys.application(id));
  await invalidateApplicationLists(application);

  res.json({ status: 'success', message: 'Application berhasil diperbarui' });
};

export const deleteApplicationById = async (req, res) => {
  const { id } = req.params;
  const application = await applicationsService.deleteApplicationById(id);

  await cache.del(cacheKeys.application(id));
  await invalidateApplicationLists(application);

  res.json({ status: 'success', message: 'Application berhasil dihapus' });
};
