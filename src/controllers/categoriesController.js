import * as categoriesService from '../services/categoriesService.js';

export const postCategory = async (req, res) => {
  const id = await categoriesService.addCategory(req.body);
  res.status(201).json({
    status: 'success',
    message: 'Category berhasil ditambahkan',
    data: { id },
  });
};

export const getCategories = async (req, res) => {
  const categories = await categoriesService.getCategories();
  res.json({ status: 'success', data: { categories } });
};

export const getCategoryById = async (req, res) => {
  const category = await categoriesService.getCategoryById(req.params.id);
  res.json({ status: 'success', data: category });
};

export const putCategoryById = async (req, res) => {
  await categoriesService.editCategoryById(req.params.id, req.body);
  res.json({ status: 'success', message: 'Category berhasil diperbarui' });
};

export const deleteCategoryById = async (req, res) => {
  await categoriesService.deleteCategoryById(req.params.id);
  res.json({ status: 'success', message: 'Category berhasil dihapus' });
};
