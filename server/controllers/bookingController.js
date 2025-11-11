// bookingController.js

import Booking from "../models/Booking.js";
import BikeBooking from "../models/BikeBooking.js";
import Car from "../models/Car.js";
import Bike from "../models/Bike.js";
import User from "../models/User.js";

// ====================== CREATE BOOKING ======================
export const createBooking = async (req, res) => {
  try {
    const { vehicleType, vehicleId, pickupDate, returnDate, price } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!vehicleType || !vehicleId || !pickupDate || !returnDate || !price) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    let booking;

    if (vehicleType === "car") {
      const car = await Car.findById(vehicleId);
      if (!car) {
        return res.status(404).json({
          success: false,
          message: "Car not found",
        });
      }

      if (!car.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Car is not available",
        });
      }

      booking = await Booking.create({
        car: car._id,
        user: userId,
        owner: car.owner,
        pickupDate,
        returnDate,
        price,
      });

      booking = await Booking.findById(booking._id)
        .populate("car")
        .populate("user")
        .populate("owner");

    } else if (vehicleType === "bike") {
      const bike = await Bike.findById(vehicleId);
      if (!bike) {
        return res.status(404).json({
          success: false,
          message: "Bike not found",
        });
      }

      if (!bike.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Bike is not available",
        });
      }

      booking = await BikeBooking.create({
        bike: bike._id,
        user: userId,
        owner: bike.owner,
        pickupDate,
        returnDate,
        price,
      });

      booking = await BikeBooking.findById(booking._id)
        .populate("bike")
        .populate("user")
        .populate("owner");

    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type. Must be 'car' or 'bike'",
      });
    }

    res.json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Booking creation failed",
    });
  }
};

// ====================== GET USER BOOKINGS ======================
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;

    const carBookings = await Booking.find({ user: userId })
      .populate("car")
      .populate("user")
      .populate("owner")
      .sort({ createdAt: -1 });

    const bikeBookings = await BikeBooking.find({ user: userId })
      .populate("bike")
      .populate("user")
      .populate("owner")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      carBookings,
      bikeBookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ====================== GET OWNER BOOKINGS ======================
export const getOwnerBookings = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const carBookings = await Booking.find({ owner: ownerId })
      .populate("car")
      .populate("user")
      .populate("owner")
      .sort({ createdAt: -1 });

    const bikeBookings = await BikeBooking.find({ owner: ownerId })
      .populate("bike")
      .populate("user")
      .populate("owner")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      carBookings,
      bikeBookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ====================== CHANGE BOOKING STATUS ======================
export const changeBookingStatus = async (req, res) => {
  try {
    const { bookingId, status, vehicleType } = req.body;

    if (!bookingId || !status || !vehicleType) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    let booking;

    if (vehicleType === "car") {
      booking = await Booking.findByIdAndUpdate(
        bookingId,
        { status },
        { new: true }
      ).populate("car user owner");

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Car booking not found",
        });
      }
    } else if (vehicleType === "bike") {
      booking = await BikeBooking.findByIdAndUpdate(
        bookingId,
        { status },
        { new: true }
      ).populate("bike user owner");

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Bike booking not found",
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type",
      });
    }

    res.json({
      success: true,
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ====================== CHECK AVAILABILITY ======================
export const checkAvailabilityOfVehicle = async (req, res) => {
  try {
    const { vehicleType, vehicleId, pickupDate, returnDate } = req.body;

    if (!vehicleType || !vehicleId || !pickupDate || !returnDate) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    let overlapBookings = [];

    const dateFilter = {
      status: { $ne: "cancelled" },
      $or: [
        {
          pickupDate: { $lte: new Date(returnDate) },
          returnDate: { $gte: new Date(pickupDate) },
        },
      ],
    };

    if (vehicleType === "car") {
      overlapBookings = await Booking.find({
        car: vehicleId,
        ...dateFilter,
      });
    } else if (vehicleType === "bike") {
      overlapBookings = await BikeBooking.find({
        bike: vehicleId,
        ...dateFilter,
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type",
      });
    }

    const isAvailable = overlapBookings.length === 0;

    res.json({
      success: isAvailable,
      message: isAvailable
        ? "Vehicle is available"
        : "Vehicle is not available for selected dates",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
