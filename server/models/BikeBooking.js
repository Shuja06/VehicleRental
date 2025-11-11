//BikeBookings.js

import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;

const bikeBookingSchema = new mongoose.Schema({
  bike: { type: ObjectId, ref: "Bike", required: true },
  user: { type: ObjectId, ref: "User", required: true },
  owner: { type: ObjectId, ref: "User", required: true },
  pickupDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
  price: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model("BikeBooking", bikeBookingSchema);
