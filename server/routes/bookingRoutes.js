
//bookingRoutes.js

import express from "express";
import {
  changeBookingStatus,
  checkAvailabilityOfVehicle,
  createBooking,
  getOwnerBookings,
  getUserBookings,
} from "../controllers/bookingController.js";
import { protect } from "../middlewares/auth.js";

const bookingRouter = express.Router();

// check availability (car or bike)
bookingRouter.post("/check-availability", checkAvailabilityOfVehicle);

// create booking (pass vehicleType: "car" | "bike" in body)
bookingRouter.post("/create", protect, createBooking);

// get bookings for current user
bookingRouter.get("/user", protect, getUserBookings);

// get bookings for owner (for both cars and bikes)
bookingRouter.get("/owner", protect, getOwnerBookings);

// change booking status
bookingRouter.post("/change-status", protect, changeBookingStatus);


export default bookingRouter;
