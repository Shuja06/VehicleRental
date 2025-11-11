import React, { useEffect, useState } from "react"; // <-- Import useState
import Title from "../../components/owner/Title";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const ManageBookings = () => {
  const { axios, isOwner, currency } = useAppContext();
  const [carBookings, setCarBookings] = useState([]);
  const [bikeBookings, setBikeBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("cars"); // <-- Add activeTab state

  const fetchOwnerBookings = async () => {
    try {
      const { data } = await axios.get("/api/bookings/owner");
      if (data.success) {
        setCarBookings(data.carBookings);
        setBikeBookings(data.bikeBookings);
      } else toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const changeBookingStatus = async (bookingId, status, type) => {
    try {
      const { data } = await axios.post("/api/bookings/change-status", {
        bookingId,
        status,
        vehicleType: type,
      });
      if (data.success) {
        toast.success(data.message);
        fetchOwnerBookings();
      } else toast.error(data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (isOwner) fetchOwnerBookings();
  }, [isOwner]);

  // -------------------- Render Table Function --------------------
  // This function is now styled just like ManageVehicles.jsx
const renderTable = (items, type) => (
  <div className="max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6">
    <table className="w-full border-collapse text-left text-sm text-gray-600">
      <thead className="text-gray-500">
        <tr>
          <th className="p-3 font-medium">
            {type === "car" ? "Car" : "Bike"}
          </th>
          <th className="p-3 font-medium">Dates</th>
          <th className="p-3 font-medium">Price</th>
          <th className="p-3 font-medium">Status</th>
          <th className="p-3 font-medium">Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map((b) => (
          <tr key={b._id} className="border-t border-borderColor">
            <td className="p-3">
              <div className="flex items-center gap-3">
                <img
                  src={type === "car" ? b.car.image : b.bike.image}
                  alt={type === "car" ? b.car.brand : b.bike.brand}
                  className="h-12 w-12 aspect-square rounded-md object-cover"
                />
                <p className="font-medium">
                  {type === "car" ? b.car.brand : b.bike.brand}
                </p>
              </div>
            </td>
            <td className="p-3">
              {b.pickupDate.split("T")[0]} - {b.returnDate.split("T")[0]}
            </td>
            <td className="p-3">
              {currency}
              {b.price}
            </td>
            <td className="p-3">
              <span
                className={`px-3 py-1 rounded-full text-xs capitalize ${
                  b.status === "confirmed"
                    ? "bg-green-100 text-green-600"
                    : b.status === "pending"
                    ? "bg-yellow-100 text-yellow-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {b.status}
              </span>
            </td>
            <td className="p-3">
              <select
                value={b.status}
                onChange={(e) =>
                  changeBookingStatus(b._id, e.target.value, type)
                }
                className="border border-gray-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);


  // -------------------- Render Component --------------------
  return (
    <div className="px-4 pt-10 md:px-10 w-full">
      <Title
        title="Manage Bookings"
        subTitle="Track all car and bike bookings."
      />

      {/* Toggle Buttons */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={() => setActiveTab("cars")}
          className={`px-4 py-2 rounded-md font-medium border ${
            activeTab === "cars"
              ? "bg-primary text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          Cars
        </button>
        <button
          onClick={() => setActiveTab("bikes")}
          className={`px-4 py-2 rounded-md font-medium border ${
            activeTab === "bikes"
              ? "bg-primary text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          Bikes
        </button>
      </div>

      {/* Conditional Rendering */}
      {activeTab === "cars" ? (
        carBookings.length === 0 ? (
          <p className="mt-6">No car bookings found.</p>
        ) : (
          renderTable(carBookings, "car")
        )
      ) : bikeBookings.length === 0 ? (
        <p className="mt-6">No bike bookings found.</p>
      ) : (
        renderTable(bikeBookings, "bike")
      )}
    </div>
  );
};

export default ManageBookings;
