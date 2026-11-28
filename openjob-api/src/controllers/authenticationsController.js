import * as usersService from '../services/usersService.js';
import * as authenticationsService from '../services/authenticationsService.js';
import tokenManager from '../utils/tokenManager.js';

export const postAuthentication = async (req, res) => {
  const { email, password } = req.body;
  const id = await usersService.verifyUserCredential(email, password);

  const accessToken = tokenManager.generateAccessToken({ id });
  const refreshToken = tokenManager.generateRefreshToken({ id });
  await authenticationsService.addRefreshToken(refreshToken);

  res.status(200).json({
    status: 'success',
    message: 'Authentication berhasil ditambahkan',
    data: { accessToken, refreshToken },
  });
};

export const putAuthentication = async (req, res) => {
  const { refreshToken } = req.body;
  const { id } = tokenManager.verifyRefreshToken(refreshToken);
  await authenticationsService.verifyRefreshTokenExists(refreshToken);

  const accessToken = tokenManager.generateAccessToken({ id });
  res.json({
    status: 'success',
    message: 'Access Token berhasil diperbarui',
    data: { accessToken },
  });
};

export const deleteAuthentication = async (req, res) => {
  const { refreshToken } = req.body;
  tokenManager.verifyRefreshToken(refreshToken);
  await authenticationsService.verifyRefreshTokenExists(refreshToken);
  await authenticationsService.deleteRefreshToken(refreshToken);

  res.json({ status: 'success', message: 'Refresh token berhasil dihapus' });
};
