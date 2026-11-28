import * as jobsService from '../services/jobsService.js';
import * as cache from '../services/cacheService.js';

export const postJob = async (req, res) => {
  const id = await jobsService.addJob(req.body, req.user.id);
  res.status(201).json({
    status: 'success',
    message: 'Job berhasil ditambahkan',
    data: { id },
  });
};

export const getJobs = async (req, res) => {
  const query = req.validated?.query ?? req.query;
  const jobs = await jobsService.getJobs({
    title: query.title,
    companyName: query['company-name'],
  });
  res.json({ status: 'success', data: { jobs } });
};

export const getJobsByCompanyId = async (req, res) => {
  const jobs = await jobsService.getJobsByCompanyId(req.params.companyId);
  res.json({ status: 'success', data: { jobs } });
};

export const getJobsByCategoryId = async (req, res) => {
  const jobs = await jobsService.getJobsByCategoryId(req.params.categoryId);
  res.json({ status: 'success', data: { jobs } });
};

export const getJobById = async (req, res) => {
  const job = await jobsService.getJobById(req.params.id);
  res.json({ status: 'success', data: job });
};

export const putJobById = async (req, res) => {
  await jobsService.editJobById(req.params.id, req.body);
  res.json({ status: 'success', message: 'Job berhasil diperbarui' });
};

export const deleteJobById = async (req, res) => {
  await jobsService.deleteJobById(req.params.id);
  // Lamaran pada job ini ikut terhapus (cascade), bersihkan cache list-nya.
  await cache.del(cache.cacheKeys.applicationsByJob(req.params.id));
  res.json({ status: 'success', message: 'Job berhasil dihapus' });
};
