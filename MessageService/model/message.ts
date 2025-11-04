import mongoose, {Schema} from 'mongoose'

enum Status {
    NotDelivered = "NotDelivered",
    Delivered = "Delivered",
    Seen = "Seen",
}

const MessageSchema = new Schema({
    receiverId:{
        type: String,
        required:[true, 'receiverId must be provided'],
    },
    senderId: {
        type: String,
        required: [true, 'senderId must be provided']
    },
    message: {
        type: String,
        trim: true,
        // required: [true, 'message must be provided']
    },
    fileUrl: { type: String, default: null },
    fileName: { type: String, default: null },
    fileType: { type: String, default: null },
    fileSize: { type: Number, default: 0 },
    status:{
        type: String,
        enum: Object.values(Status),
        default: Status.NotDelivered
    }
},
{timestamps: true}
)

const Message = mongoose.model('message', MessageSchema)
export default Message