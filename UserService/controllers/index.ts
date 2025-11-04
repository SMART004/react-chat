import config from "../config";
import User from "../model/user";
import jwt from 'jsonwebtoken'
import { sendError, tryCatch, encryptPassword, isPasswordMatch } from "../utils/utils";

const jwtSecret = config.JWT_SECRET as string;
const COOKIE_EXPIRATION_DAYS = 90; // cookie expiration in days
const expirationDate = new Date(
    Date.now() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000
);
const cookieOptions = {
    expires: expirationDate,
    secure: false,
    httpOnly: true,
};

export const register = tryCatch(async (req, res)=>{
    const {username, email, password} = req.body
    const isExist = await User.findOne({email})

    if(isExist)
        return sendError(res, 'This user already exist')
    const newUser = await User.create({
        username,
        email,
        password: await encryptPassword(password)
    }) 

    const userData = {
        id: newUser._id,
        name: newUser.username,
        email: newUser.email,
    };

    res.json({
        success: true,
        message: 'User registered successfully',
        data: userData
    })
})

const createSendToken = async (user, res)=>{
 const {username, email, id, status} = user
 const token = jwt.sign({username, email, id, status}, jwtSecret, {expiresIn: '1hr'})
 res.cookie("jwt", token, cookieOptions);
//  if (config.env === "production") cookieOptions.secure = true;

 return token
}

export const login = tryCatch(async(req, res)=>{
    const {email, password} = req.body
    
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await isPasswordMatch(password, user.password as string))) {
        return sendError(res, "Incorrect email or password");
    }

    user.status = 0;
    await user.save();

    const token = await createSendToken(user!, res);

    return res.json({
        success: true,
        message: "User logged in successfully!",
        data: {
            username: user.username, 
            email: user.email, 
            id: user._id, 
            token, 
            status: user.status, 
            avatar: user.avatar
        }
    });
})

export const logout = async (req, res) => {
    try {
        const {_id} = req.user
        const user = await User.findOne({_id})
        if (!user) {
            return sendError(res, "No user");
        }
        user.status = 1;
        await user.save();
        // Supprimer le token (si stocké dans les cookies)
        res.clearCookie("jwt");
        return res.json({
            success: true,
            message: "User logged out successfully!"
        });
    } catch (error) {
        console.error(error);
        return res.json({
            success: false,
            message: "An error occurred while logging out."
        });
    }
};

export const getUsers = tryCatch(async (req, res) => {
  const { _id } = req.user;
  const { username } = req.query;

  // Construire dynamiquement le filtre
  const filter: Record<string, any> = {
    _id: { $ne: _id },
  };

  // Si un nom d'utilisateur est fourni, on ajoute un filtre regex insensible à la casse
  if (username && typeof username === "string") {
    filter.username = { $regex: new RegExp(username, "i") }; // i = insensitive
  }

  // Recherche
  const users = await User.find(filter).sort({ _id: -1 });

  return res.json({
    success: true,
    data: users,
  });
});

export const getOneUser = tryCatch(async(req, res)=>{
    const {id} = req.params
    const user = await User.findOne({_id: id})

    if (!user) {
        return sendError(res, "User not found");
    }

    res.json({
        success: true,
        data: {
            username: user.username, 
            email: user.email, 
            id: user._id, 
            status: user.status, 
            avatar: user.avatar
        }
    })
})