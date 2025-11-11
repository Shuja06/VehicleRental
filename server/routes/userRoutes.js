import express from 'express'
import { getBikes, getCars, getUserData, loginUser, registerUser } from '../controllers/userController.js'
import { protect } from '../middlewares/auth.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/data', protect, getUserData)
userRouter.get('/cars', getCars)
userRouter.get('/bikes', getBikes)

export default userRouter