import mongoose, {Schema} from 'mongoose'
import validator from 'validator'

enum Status {
    onLine = 0,
    offLine = 1,
}

const UserSchema = new Schema({
    username:{
        type: String,
        required:[true, 'Name must be provided'],
        trim: true 
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        validate: [validator.isEmail, "Please enter a valid email"]
    },
    password: {
        type: String,
        trim: false,
        required: [true, 'Password must be provided'],
        minlength: 8
    },
    avatar: {
        type: String,
        trim: true,
        default: ''
    },
    status:{
        type: String,
        enum: Object.values(Status),
        default: Status.offLine
    }
},
{timestamps: true}
)

const User = mongoose.model('users', UserSchema)
export default User