import * as usersService from '../services/usersService.js';

export const postUser = async (req, res) => {
  const id = await usersService.addUser(req.body);
  res.status(201).json({
    status: 'success',
    message: 'User berhasil ditambahkan',
    data: { id },
  });
};

export const getUserById = async (req, res) => {
  const user = await usersService.getUserById(req.params.id);
  res.json({ status: 'success', data: user });
};
