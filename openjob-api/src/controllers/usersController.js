import * as usersService from '../services/usersService.js';
import * as cache from '../services/cacheService.js';
import { AuthorizationError } from '../exceptions/index.js';

const { cacheKeys } = cache;

export const postUser = async (req, res) => {
  const id = await usersService.addUser(req.body);
  res.status(201).json({
    status: 'success',
    message: 'User berhasil ditambahkan',
    data: { id },
  });
};

export const putUserById = async (req, res) => {
  const { id } = req.params;
  if (id !== req.user.id) {
    throw new AuthorizationError('Anda hanya dapat memperbarui data Anda sendiri');
  }

  await usersService.editUserById(id, req.body);
  await cache.del(cacheKeys.user(id));

  res.json({ status: 'success', message: 'User berhasil diperbarui' });
};

export const getUserById = async (req, res) => {
  const { id } = req.params;
  const user = await cache.remember(
    res,
    cacheKeys.user(id),
    () => usersService.getUserById(id),
  );
  res.json({ status: 'success', data: user });
};
