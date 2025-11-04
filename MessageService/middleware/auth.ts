import jwt from 'jsonwebtoken';
import { sendError } from '../utils/utils';
import config from '../config';

interface TokenPayload {
  id: string;
  username: string;
  email: string;
  iat: number;
  exp: number;
}

export const auth2 = async (req, res, next) => {
  try {
    const token = req.headers.authorization.split(" ")[1]
    if(!token){
      return next(sendError(res, 'Missing authorization header'))
    }

    const decodedToken = jwt.verify(token, config.JWT_SECRET as string) as TokenPayload;
    req.user = {
      _id: decodedToken.id,
      email: decodedToken.email,
      createdAt: new Date(decodedToken.iat * 1000),
      updatedAt: new Date(decodedToken.exp * 1000),
      username: decodedToken.username,
    };
    if (!req.user) {
        return res.json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    return sendError(res, 'Token expired')
  }
};