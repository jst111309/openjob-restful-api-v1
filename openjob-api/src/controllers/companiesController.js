import * as companiesService from '../services/companiesService.js';
import * as cache from '../services/cacheService.js';

const { cacheKeys } = cache;

export const postCompany = async (req, res) => {
  const id = await companiesService.addCompany(req.body, req.user.id);
  await cache.del(cacheKeys.company(id));

  res.status(201).json({
    status: 'success',
    message: 'Company berhasil ditambahkan',
    data: { id },
  });
};

export const getCompanies = async (req, res) => {
  const companies = await companiesService.getCompanies();
  res.json({ status: 'success', data: { companies } });
};

export const getCompanyById = async (req, res) => {
  const { id } = req.params;
  const company = await cache.remember(
    res,
    cacheKeys.company(id),
    () => companiesService.getCompanyById(id),
  );
  res.json({ status: 'success', data: company });
};

export const putCompanyById = async (req, res) => {
  const { id } = req.params;
  await companiesService.editCompanyById(id, req.body);
  await cache.del(cacheKeys.company(id));

  res.json({ status: 'success', message: 'Company berhasil diperbarui' });
};

export const deleteCompanyById = async (req, res) => {
  const { id } = req.params;
  await companiesService.deleteCompanyById(id);
  await cache.del(cacheKeys.company(id));

  res.json({ status: 'success', message: 'Company berhasil dihapus' });
};
