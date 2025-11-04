import {Router} from 'express'
import { auth2 } from '../middleware/auth'
import { getChat, getConversations, getNewMessages, send, viewMessages } from '../controllers'
import { upload } from '../middleware/upload'


export const route = Router()

route.post('/send', upload.single("fileMessage"), auth2, send)
route.get('/get-chat/:receiverId', auth2, getChat)
route.get('/count/:receiverId', auth2, getNewMessages)
route.get('/conversation', auth2, getConversations)
route.put('/updateMessage/:receiverId', auth2, viewMessages)