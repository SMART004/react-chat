import express, {Express} from 'express'
import config from './config'
import { route } from './routes/userRoutes'
import { connectDB } from './db'
import cors from 'cors'

const app: Express = express()

app.use(cors())
app.use(express.json())
app.use(route)

connectDB()

app.listen(config.PORT, ()=>{
    console.log(`App turning in port ${config.PORT}`)
})