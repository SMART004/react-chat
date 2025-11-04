import jwt from 'jsonwebtoken';
import { sendError } from '../utils/utils';
import config from '../config';
import User from '../model/user';

interface TokenPayload {
  id: string;
  username: string;
  email: string;
  avatar: string,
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
    req.user = await User.findById(decodedToken.id); // Charge l'utilisateur
    if (!req.user) {
        return res.json({ message: 'User not found' });
    }
    next();
  } catch (error) {
  console.log(error)
    return sendError(res, 'Something went wrong!')
  }
};