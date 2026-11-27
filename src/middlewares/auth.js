import tokenManager from '../utils/tokenManager.js';
import { AuthenticationError } from '../exceptions/index.js';

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AuthenticationError('Missing authentication'));
  }

  try {
    const { id } = tokenManager.verifyAccessToken(token);
    req.user = { id };
    return next();
  } catch {
    return next(new AuthenticationError('Access token tidak valid'));
  }
};

export default authenticate;
