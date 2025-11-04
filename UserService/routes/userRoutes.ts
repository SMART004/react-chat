import {Router} from 'express'
import { getOneUser, getUsers, login, logout, register } from '../controllers'
import { auth2 } from '../middleware/auth'

export const route = Router()

route.post('/login', login)
route.post('/register', register)
route.post('/logout', auth2, logout)
route.get('/users', auth2, getUsers)
route.get('/:id', getOneUser)