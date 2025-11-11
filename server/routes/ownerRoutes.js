//ownerRoutes.js

import express from 'express'
import { protect } from '../middlewares/auth.js'
import upload from '../middlewares/multer.js'
import {
    addCar,
    changeRoleToOwner,
    deleteCar,
    getDashboardData,
    getOwnerCars,
    toggleCarAvailability,
    updateUserImage,
    // Newly added bike-related controllers
    addBike,
    getOwnerBikes,
    toggleBikeAvailability,
    deleteBike
} from '../controllers/ownerController.js'

const ownerRouter = express.Router()

// -------- User Role --------
ownerRouter.post("/change-role", protect, changeRoleToOwner)

// -------- Cars --------
ownerRouter.post("/add-car", protect, upload.single("image"), addCar)
ownerRouter.get("/cars", protect, getOwnerCars)
ownerRouter.post("/toggle-car", protect, toggleCarAvailability)
ownerRouter.post("/delete-car", protect, deleteCar)

// -------- Bikes --------
ownerRouter.post("/add-bike", protect, upload.single("image"), addBike)
ownerRouter.get("/bikes", protect, getOwnerBikes)
ownerRouter.post("/toggle-bike", protect, toggleBikeAvailability)
ownerRouter.post("/delete-bike", protect, deleteBike)

// -------- Dashboard & User --------
ownerRouter.get("/dashboard", protect, getDashboardData)
ownerRouter.post("/update-image", upload.single("image"), protect, updateUserImage)

export default ownerRouter
