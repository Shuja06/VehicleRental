// ownerController.js

import imagekit from "../configs/imageKit.js";
import Booking from "../models/Booking.js";
import BikeBooking from "../models/BikeBooking.js";
import Car from "../models/Car.js";
import Bike from "../models/Bike.js";
import User from "../models/User.js";
import fs from "fs";

// ======================== USER ROLE ======================== //
export const changeRoleToOwner = async (req, res) => {
  try {
    const { _id } = req.user;
    await User.findByIdAndUpdate(_id, { role: "owner" });
    res.json({ success: true, message: "Now you can list vehicles" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ======================== CARS ======================== //
export const addCar = async (req, res) => {
  try {
    const { _id } = req.user;
    const car = JSON.parse(req.body.carData);
    const imageFile = req.file;

    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/cars",
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [{ width: "1280" }, { quality: "auto" }, { format: "webp" }],
    });

    await Car.create({ ...car, owner: _id, image: optimizedImageUrl });

    res.json({ success: true, message: "Car Added" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getOwnerCars = async (req, res) => {
  try {
    const { _id } = req.user;
    const cars = await Car.find({ owner: _id });
    res.json({ success: true, cars });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const toggleCarAvailability = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);

    if (car.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    car.isAvailable = !car.isAvailable;
    await car.save();

    res.json({ success: true, message: "Availability Toggled" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteCar = async (req, res) => {
  try {
    const { _id } = req.user;
    const { carId } = req.body;
    const car = await Car.findById(carId);

    if (car.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    car.owner = null;
    car.isAvailable = false;
    await car.save();

    res.json({ success: true, message: "Car Removed" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ======================== BIKES ======================== //
export const addBike = async (req, res) => {
  try {
    const { _id } = req.user;
    const bike = JSON.parse(req.body.bikeData);
    const imageFile = req.file;

    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/bikes",
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [{ width: "1280" }, { quality: "auto" }, { format: "webp" }],
    });

    await Bike.create({ ...bike, owner: _id, image: optimizedImageUrl });

    res.json({ success: true, message: "Bike Added" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const getOwnerBikes = async (req, res) => {
  try {
    const { _id } = req.user;
    const bikes = await Bike.find({ owner: _id });
    res.json({ success: true, bikes });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const toggleBikeAvailability = async (req, res) => {
  try {
    const { _id } = req.user;
    const { bikeId } = req.body;
    const bike = await Bike.findById(bikeId);

    if (bike.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    bike.isAvailable = !bike.isAvailable;
    await bike.save();

    res.json({ success: true, message: "Availability Toggled" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const deleteBike = async (req, res) => {
  try {
    const { _id } = req.user;
    const { bikeId } = req.body;
    const bike = await Bike.findById(bikeId);

    if (bike.owner.toString() !== _id.toString()) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    bike.owner = null;
    bike.isAvailable = false;
    await bike.save();

    res.json({ success: true, message: "Bike Removed" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ======================== DASHBOARD ======================== //
export const getDashboardData = async (req, res) => {
  try {
    const { _id, role } = req.user;
    if (role !== "owner") {
      return res.json({ success: false, message: "Unauthorized" });
    }

    const cars = await Car.find({ owner: _id });
    const bikes = await Bike.find({ owner: _id });

    const carBookings = await Booking.find({ owner: _id })
      .populate("car")
      .populate("user")
      .sort({ createdAt: -1 });

    const bikeBookings = await BikeBooking.find({ owner: _id })
      .populate("bike")
      .populate("user")
      .sort({ createdAt: -1 });

    const transformedCarBookings = carBookings.map((b) => ({
      ...b.toObject(),
      vehicleType: "car",
      vehicle: b.car,
    }));

    const transformedBikeBookings = bikeBookings.map((b) => ({
      ...b.toObject(),
      vehicleType: "bike",
      vehicle: b.bike,
    }));

    const allBookings = [...transformedCarBookings, ...transformedBikeBookings].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const totalBookings = allBookings.length;
    const pendingBookings = allBookings.filter((b) => b.status === "pending").length;
    const completedBookings = allBookings.filter((b) => b.status === "confirmed").length;
    const cancelledBookings = allBookings.filter((b) => b.status === "cancelled").length;

    const monthlyRevenue = allBookings
      .filter((b) => b.status === "confirmed")
      .reduce((acc, b) => acc + b.price, 0);

    const recentBookings = allBookings.slice(0, 5);

    const dashboardData = {
      totalCars: cars.length,
      totalBikes: bikes.length,
      totalVehicles: cars.length + bikes.length,
      totalBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      recentBookings,
      monthlyRevenue,
    };

    res.json({ success: true, dashboardData });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ======================== UPDATE USER IMAGE ======================== //
export const updateUserImage = async (req, res) => {
  try {
    const { _id } = req.user;
    const imageFile = req.file;

    const fileBuffer = fs.readFileSync(imageFile.path);
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/users",
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [{ width: "400" }, { quality: "auto" }, { format: "webp" }],
    });

    await User.findByIdAndUpdate(_id, { image: optimizedImageUrl });
    res.json({ success: true, message: "Image Updated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
