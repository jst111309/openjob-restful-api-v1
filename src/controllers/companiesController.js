import * as companiesService from '../services/companiesService.js';

export const postCompany = async (req, res) => {
  const id = await companiesService.addCompany(req.body, req.user.id);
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
  const company = await companiesService.getCompanyById(req.params.id);
  res.json({ status: 'success', data: company });
};

export const putCompanyById = async (req, res) => {
  await companiesService.editCompanyById(req.params.id, req.body);
  res.json({ status: 'success', message: 'Company berhasil diperbarui' });
};

export const deleteCompanyById = async (req, res) => {
  await companiesService.deleteCompanyById(req.params.id);
  res.json({ status: 'success', message: 'Company berhasil dihapus' });
};
