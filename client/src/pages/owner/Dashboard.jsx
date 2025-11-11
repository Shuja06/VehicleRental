// Dashboard.jsx - FIXED VERSION

import React, { useEffect, useState } from 'react'
import { assets } from '../../assets/assets'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Dashboard = () => {
    const { axios, isOwner, currency } = useAppContext()

    const [data, setData] = useState({
        totalCars: 0,
        totalBikes: 0,
        totalVehicles: 0,
        totalBookings: 0,
        pendingBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        recentBookings: [],
        monthlyRevenue: 0,
    })

    // Updated dashboard cards to include bikes
    const dashboardCards = [
        { title: "Total Cars", value: data.totalCars, icon: assets.carIconColored },
        { title: "Total Bikes", value: data.totalBikes, icon: assets.carIconColored },
        { title: "Total Bookings", value: data.totalBookings, icon: assets.listIconColored },
        { title: "Pending", value: data.pendingBookings, icon: assets.cautionIconColored },
        { title: "Confirmed", value: data.completedBookings, icon: assets.listIconColored },
        { title: "Cancelled", value: data.cancelledBookings, icon: assets.cautionIconColored }
    ]

    const fetchDashboardData = async () => {
        try {
            const { data } = await axios.get('/api/owner/dashboard')
            
            if (data.success) {
                setData(data.dashboardData)
            } else {
                toast.error(data.message || "Something went wrong")
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    useEffect(() => {
        if (isOwner) {
            fetchDashboardData()
        }
    }, [isOwner])

    return (
        <div className='px-4 pt-10 md:px-10 flex-1'>
            <Title 
                title="Admin Dashboard" 
                subTitle="Monitor overall platform performance including total cars, bikes, bookings, revenue, and recent activities" 
            />

            {/* Dashboard Cards Grid */}
            <div className='grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 my-8'>
                {dashboardCards.map((card, index) => (
                    <div 
                        key={index} 
                        className='flex gap-2 items-center justify-between p-4 rounded-md border border-borderColor hover:shadow-md transition-shadow'
                    >
                        <div>
                            <h1 className='text-xs text-gray-500'>{card.title}</h1>
                            <p className='text-lg font-semibold'>{card.value}</p>
                        </div>
                        <div className='flex items-center justify-center w-10 h-10 rounded-full bg-primary/10'>
                            <img src={card.icon} className='h-4 w-4' alt="" />
                        </div>
                    </div>
                ))}
            </div>

            <div className='flex flex-wrap items-start gap-6 mb-8 w-full'>
                {/* Recent Bookings */}
                <div className='p-4 md:p-6 border border-borderColor rounded-md max-w-2xl w-full'>
                    <h1 className='text-lg font-medium'>Recent Bookings</h1>
                    <p className='text-gray-500 mb-4'>Latest customer bookings</p>
                    
                    {data.recentBookings.length === 0 ? (
                        <p className='text-gray-400 text-center py-8'>No bookings yet</p>
                    ) : (
                        data.recentBookings.map((booking, index) => {
                            // ✅ FIXED: Use the unified 'vehicle' field from backend
                            const vehicle = booking.vehicle;
                            
                            if (!vehicle) {
                                return (
                                    <div key={booking._id || index} className='mt-4 p-3 bg-red-50 rounded-lg'>
                                        <p className='text-red-500 text-sm'>
                                            Error: Vehicle data missing (Type: {booking.vehicleType || 'unknown'})
                                        </p>
                                    </div>
                                );
                            }

                            return (
                                <div 
                                    key={booking._id || index} 
                                    className='mt-4 flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors'
                                >
                                    <div className='flex items-center gap-3'>
                                        <div className='hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-primary/10'>
                                            <img 
                                                src={assets.listIconColored} 
                                                className='h-5 w-5' 
                                                alt="" 
                                            />
                                        </div>
                                        <div>
                                            <p className='font-medium'>
                                                {vehicle.brand} {vehicle.model}
                                                <span className='ml-2 text-xs text-gray-400'>
                                                    ({booking.vehicleType === 'car' ? '🚗 Car' : '🏍️ Bike'})
                                                </span>
                                            </p>
                                            <p className='text-sm text-gray-500'>
                                                {new Date(booking.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className='flex items-center gap-3'>
                                        <p className='text-sm font-medium'>
                                            {currency} {booking.price}
                                        </p>
                                        <span 
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                booking.status === 'confirmed'
                                                    ? 'bg-green-100 text-green-600'
                                                    : booking.status === 'pending'
                                                    ? 'bg-yellow-100 text-yellow-600'
                                                    : 'bg-red-100 text-red-600'
                                            }`}
                                        >
                                            {booking.status}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Monthly Revenue */}
                <div className='p-4 md:p-6 border border-borderColor rounded-md w-full md:max-w-xs'>
                    <h1 className='text-lg font-medium'>Monthly Revenue</h1>
                    <p className='text-gray-500'>Revenue for current month</p>
                    <p className='text-3xl mt-6 font-semibold text-primary'>
                        {currency} {data.monthlyRevenue}
                    </p>
                    <p className='text-sm text-gray-500 mt-2'>
                        From {data.completedBookings} confirmed bookings
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Dashboard