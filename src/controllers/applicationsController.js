import * as applicationsService from '../services/applicationsService.js';

export const postApplication = async (req, res) => {
  const id = await applicationsService.addApplication({
    ...req.body,
    user_id: req.body.user_id ?? req.user.id,
  });
  res.status(201).json({
    status: 'success',
    message: 'Application berhasil ditambahkan',
    data: { id },
  });
};

export const getApplications = async (req, res) => {
  const applications = await applicationsService.getApplications();
  res.json({ status: 'success', data: { applications } });
};

export const getApplicationById = async (req, res) => {
  const application = await applicationsService.getApplicationById(req.params.id);
  res.json({ status: 'success', data: application });
};

export const getApplicationsByUserId = async (req, res) => {
  const applications = await applicationsService.getApplicationsByUserId(req.params.userId);
  res.json({ status: 'success', data: { applications } });
};

export const getApplicationsByJobId = async (req, res) => {
  const applications = await applicationsService.getApplicationsByJobId(req.params.jobId);
  res.json({ status: 'success', data: { applications } });
};

export const putApplicationById = async (req, res) => {
  await applicationsService.editApplicationStatusById(req.params.id, req.body.status);
  res.json({ status: 'success', message: 'Application berhasil diperbarui' });
};

export const deleteApplicationById = async (req, res) => {
  await applicationsService.deleteApplicationById(req.params.id);
  res.json({ status: 'success', message: 'Application berhasil dihapus' });
};
