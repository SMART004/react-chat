import bcrypt from 'bcryptjs'

export const sendError = (res, message)=>{
    res.json({success: false, message: message})
}

class ApiError extends Error {
    statusCode: number;
    isOperational: boolean;

    constructor(
        statusCode: number,
        message: string | undefined,
        isOperational = true,
        stack = ""
    ) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export const tryCatch = (controller)=>{
    return async (req, res) => {
        try {
            await controller(req, res);
        } catch (error) {
            console.log(error);
            sendError(res, error.message)
        }
    };
}

export const encryptPassword = async (password: string) => {
    const encryptedPassword = await bcrypt.hash(password, 12);
    return encryptedPassword;
};

export const isPasswordMatch = async (password: string, userPassword: string) => {
    const result = await bcrypt.compare(password, userPassword);
    return result;
};