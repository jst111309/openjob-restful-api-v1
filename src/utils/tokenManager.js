import jwt from 'jsonwebtoken';
import { InvariantError } from '../exceptions/index.js';

const tokenManager = {
  generateAccessToken: (payload) => jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, {
    expiresIn: Number(process.env.ACCESS_TOKEN_AGE) || 3 * 60 * 60, // 3 jam
  }),

  generateRefreshToken: (payload) => jwt.sign(payload, process.env.REFRESH_TOKEN_KEY),

  verifyAccessToken: (token) => jwt.verify(token, process.env.ACCESS_TOKEN_KEY),

  verifyRefreshToken: (refreshToken) => {
    try {
      const { id } = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
      return { id };
    } catch {
      throw new InvariantError('Refresh token tidak valid');
    }
  },
};

export default tokenManager;
