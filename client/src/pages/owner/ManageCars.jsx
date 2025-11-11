

// ManageCars.jsx    <- Manages both cars and bikes

import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import toast from 'react-hot-toast'

const ManageCars = () => {
    const { isOwner, axios, currency } = useAppContext()

    const [cars, setCars] = useState([])
    const [bikes, setBikes] = useState([])
    const [activeTab, setActiveTab] = useState("cars") // Toggle between cars and bikes

    // -------------------- API Calls --------------------

    // Fetch cars
    const fetchOwnerCars = async () => {
        try {
            const { data } = await axios.get('/api/owner/cars')
            if (data.success) {
                setCars(data.cars)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Fetch bikes
    const fetchOwnerBikes = async () => {
        try {
            const { data } = await axios.get('/api/owner/bikes')
            if (data.success) {
                setBikes(data.bikes)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Toggle car availability
    const toggleAvailability = async (carId) => {
        try {
            const { data } = await axios.post('/api/owner/toggle-car', { carId })
            if (data.success) {
                toast.success(data.message)
                fetchOwnerCars()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Toggle bike availability
    const toggleBikeAvailability = async (bikeId) => {
        try {
            const { data } = await axios.post('/api/owner/toggle-bike', { bikeId })
            if (data.success) {
                toast.success(data.message)
                fetchOwnerBikes()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Delete car
    const deleteCar = async (carId) => {
        try {
            const confirm = window.confirm('Are you sure you want to delete this car?')
            if (!confirm) return null

            const { data } = await axios.post('/api/owner/delete-car', { carId })
            if (data.success) {
                toast.success(data.message)
                fetchOwnerCars()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Delete bike
    const deleteBike = async (bikeId) => {
        try {
            const confirm = window.confirm('Are you sure you want to delete this bike?')
            if (!confirm) return null

            const { data } = await axios.post('/api/owner/delete-bike', { bikeId })
            if (data.success) {
                toast.success(data.message)
                fetchOwnerBikes()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // -------------------- Fetch data on load --------------------
    useEffect(() => {
        if (isOwner) {
            fetchOwnerCars()
            fetchOwnerBikes()
        }
    }, [isOwner])

    // -------------------- Render Table --------------------
    const renderTable = (items, type) => (
        <div className='max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>
            <table className='w-full border-collapse text-left text-sm text-gray-600'>
                <thead className='text-gray-500'>
                    <tr>
                        <th className='p-3 font-medium'>{type === "car" ? "Car" : "Bike"}</th>
                        <th className='p-3 font-medium max-md:hidden'>Category</th>
                        <th className='p-3 font-medium'>Price</th>
                        <th className='p-3 font-medium max-md:hidden'>Status</th>
                        <th className='p-3 font-medium'>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {items.map((item, index) => (
                        <tr key={index} className='border-t border-borderColor'>
                            <td className='p-3 flex items-center gap-3'>
                                <img src={item.image} className='h-12 w-12 aspect-square rounded-md object-cover' alt="" />
                                <div className='max-md:hidden'>
                                    <p className='font-medium'>{item.brand} {item.model}</p>
                                    <p className='text-xs text-gray-500'>
                                        {item.seating_capacity ? `${item.seating_capacity} seats` : item.fuel_type}
                                    </p>
                                </div>
                            </td>

                            <td className='p-3 max-md:hidden'>{item.category || '-'}</td>
                            <td className='p-3'>{currency}{item.pricePerDay}/day</td>

                            <td className='p-3 max-md:hidden'>
                                <span className={`px-3 py-1 rounded-full text-xs ${item.isAvailable ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                                    {item.isAvailable ? "Available" : "Unavailable"}
                                </span>
                            </td>

                            <td className='flex items-center gap-3 p-3'>
                                <img
                                    onClick={() =>
                                        type === "car"
                                            ? toggleAvailability(item._id)
                                            : toggleBikeAvailability(item._id)
                                    }
                                    src={item.isAvailable ? assets.eye_close_icon : assets.eye_icon}
                                    className='cursor-pointer h-12 w-12'
                                    alt="toggle"
                                />
                                <img
                                    onClick={() =>
                                        type === "car"
                                            ? deleteCar(item._id)
                                            : deleteBike(item._id)
                                    }
                                    src={assets.delete_icon}
                                    className='cursor-pointer h-12 w-12'
                                    alt="delete"
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )

    // -------------------- Render Component --------------------
    return (
        <div className='px-4 pt-10 md:px-10 w-full'>
            <Title
                title='Manage Vehicles'
                subTitle='View and manage all your listed cars and bikes.'
            />

            {/* Toggle Buttons */}
            <div className='flex gap-3 mt-6'>
                <button
                    onClick={() => setActiveTab("cars")}
                    className={`px-4 py-2 rounded-md font-medium border ${activeTab === "cars" ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                    Cars
                </button>
                <button
                    onClick={() => setActiveTab("bikes")}
                    className={`px-4 py-2 rounded-md font-medium border ${activeTab === "bikes" ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                    Bikes
                </button>
            </div>

            {/* Conditional Rendering */}
            {activeTab === "cars" ? renderTable(cars, "car") : renderTable(bikes, "bike")}
        </div>
    )
}

export default ManageCars
