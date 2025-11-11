import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import Title from '../components/Title'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'

const MyBookings = () => {
  const { axios, user, currency } = useAppContext()
  const [carBookings, setCarBookings] = useState([])
  const [bikeBookings, setBikeBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("cars"); 

  useEffect(() => {
    const fetchMyBookings = async () => {
      if (!user) {
        console.log('❌ No user found');
        setLoading(false);
        return;
      }
      try {
        console.log('🔄 Fetching user bookings...');
        const { data } = await axios.get('/api/bookings/user')
        
        console.log('📦 Full Response:', data);
        
        if (data.success) {
          const cars = data.carBookings || [];
          const bikes = data.bikeBookings || [];
          
          console.log('✅ Setting Car Bookings:', cars.length, 'items');
          console.log('✅ Setting Bike Bookings:', bikes.length, 'items');
          
          setCarBookings(cars);
          setBikeBookings(bikes);
        } else {
          console.error('❌ API returned success: false', data.message);
          setError(data.message);
          toast.error(data.message)
        }
      } catch (error) {
        console.error('❌ Fetch Error:', error);
        console.error('❌ Error Response:', error.response?.data);
        setError(error.message);
        toast.error(error.response?.data?.message || error.message)
      } finally {
        setLoading(false);
      }
    }

    fetchMyBookings()
  }, [user, axios])

  const renderBooking = (booking, index, type) => {
    console.log(`🎨 Rendering ${type} booking #${index}:`, booking);
    
    const vehicle = type === 'car' ? booking.car : booking.bike;
    
    if (!vehicle) {
      console.warn(`⚠️ Missing ${type} data for booking:`, booking);
      return (
        <div key={booking._id} className='p-6 border border-red-500 rounded-lg mt-5'>
          <p className='text-red-500'>Error: Vehicle data missing for this booking</p>
          <pre className='text-xs mt-2'>{JSON.stringify(booking, null, 2)}</pre>
        </div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        key={booking._id}
        className='grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border border-borderColor rounded-lg mt-5'
      >
        {/* Vehicle Image + Info */}
        <div className='md:col-span-1'>
          <div className='rounded-md overflow-hidden mb-3'>
            <img
              src={vehicle.image}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className='w-full h-auto aspect-video object-cover'
            />
          </div>
          <p className='text-lg font-medium mt-2'>
            {vehicle.brand} {vehicle.model}
          </p>
          <p className='text-gray-500'>
            {vehicle.year} • {vehicle.category} • {vehicle.location}
          </p>
          <p className='text-xs text-gray-400 mt-1'>
            {type === 'car' ? '🚗 Car' : '🏍️ Bike'}
          </p>
        </div>

        {/* Booking Info */}
        <div className='md:col-span-2'>
          <div className='flex items-center gap-2'>
            <p className='px-3 py-1.5 bg-light rounded'>Booking #{index + 1}</p>
            <p
              className={`px-3 py-1 text-xs rounded-full ${
                booking.status === 'confirmed'
                  ? 'bg-green-400/15 text-green-600'
                  : booking.status === 'pending'
                  ? 'bg-yellow-400/15 text-yellow-600'
                  : 'bg-red-400/15 text-red-600'
              }`}
            >
              {booking.status}
            </p>
          </div>

          <div className='flex items-start gap-2 mt-3'>
            <img src={assets.calendar_icon_colored} className='w-4 h-4 mt-1' alt='' />
            <div>
              <p className='text-gray-500'>Rental Period</p>
              <p>
                {new Date(booking.pickupDate).toLocaleDateString()} →{' '}
                {new Date(booking.returnDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className='flex items-start gap-2 mt-3'>
            <img src={assets.location_icon_colored} className='w-4 h-4 mt-1' alt='' />
            <div>
              <p className='text-gray-500'>Pick-up Location</p>
              <p>{vehicle.location}</p>
            </div>
          </div>
        </div>

        {/* Price */}
        <div className='md:col-span-1 flex flex-col justify-between gap-6'>
          <div className='text-sm text-gray-500 text-right'>
            <p>Total Price</p>
            <h1 className='text-2xl font-semibold text-primary'>
              {currency} {booking.price}
            </h1>
            <p>Booked on {new Date(booking.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </motion.div>
    );
  };

  const totalBookings = carBookings.length + bikeBookings.length;

  console.log('🎯 Current State:', {
    loading,
    error,
    carBookings: carBookings.length,
    bikeBookings: bikeBookings.length,
    totalBookings,
    user: user ? 'logged in' : 'not logged in'
  });

  if (loading) {
    return (
      <div className='px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl'>
        <Title title='My Bookings' subTitle='View and manage all your bookings' align='left' />
        <p className='text-gray-500 mt-10 text-center'>Loading bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl'>
        <Title title='My Bookings' subTitle='View and manage all your bookings' align='left' />
        <div className='text-red-500 mt-10 text-center'>
          <p>Error loading bookings: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className='mt-4 px-4 py-2 bg-primary text-white rounded'
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className='px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl'
    >
      <Title title='My Bookings' subTitle='View and manage all your bookings' align='left' />

      {/* <-- STYLED DEBUG INFO --> */}
      <div className='mt-4 p-3 border border-borderColor rounded-lg text-xs flex flex-wrap items-center gap-4'>
        <span className='text-lg font-semibold px-2 text-gray-700'>
          <strong>Bookings Info:</strong>
        </span>
        <span className='px-6 py-2 text-[15px] bg-gray-100 text-gray-800 rounded-full'>
          Total: <strong>{totalBookings}</strong>
        </span>
        <span className='px-6 py-2 text-[15px] bg-gray-100 text-gray-800 rounded-full'>
          Cars: <strong>{carBookings.length}</strong>
        </span>
        <span className='px-6 py-2 text-[15px] bg-gray-100 text-gray-800 rounded-full'>
          Bikes: <strong>{bikeBookings.length}</strong>
        </span>
        <span className='px-6 py-2 text-[15px] bg-gray-100 text-gray-800 rounded-full truncate max-w-[250px] sm:max-w-xs'>
          User: <strong>{user ? user.email : 'Not logged in'}</strong>
        </span>
      </div>
      {/* <-- END STYLED DEBUG INFO --> */}


      {/* <-- Start Refactored Section --> */}
      <div>
        {totalBookings === 0 ? (
          <p className='text-gray-500 mt-10 text-center'>No bookings found</p>
        ) : (
          <>
            {/* Toggle Buttons */}
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setActiveTab("cars")}
                className={`px-4 py-2 rounded-md font-medium border ${
                  activeTab === "cars"
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                🚗 Car Bookings ({carBookings.length})
              </button>
              <button
                onClick={() => setActiveTab("bikes")}
                className={`px-4 py-2 rounded-md font-medium border ${
                  activeTab === "bikes"
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                🏍️ Bike Bookings ({bikeBookings.length})
              </button>
            </div>

            {/* Conditional Rendering */}
            <div className="mt-4">
              {activeTab === "cars" ? (
                carBookings.length === 0 ? (
                  <p className="text-gray-500 mt-6 text-center">No car bookings found.</p>
                ) : (
                  <div>
                    {carBookings.map((booking, index) => renderBooking(booking, index, 'car'))}
                  </div>
                )
              ) : (
                bikeBookings.length === 0 ? (
                  <p className="text-gray-500 mt-6 text-center">No bike bookings found.</p>
                ) : (
                  <div>
                    {bikeBookings.map((booking, index) => renderBooking(booking, index, 'bike'))}
                  </div>
                )
              )}
            </div>
          </>
        )}
      </div>
      {/* <-- End Refactored Section --> */}

    </motion.div>
  )
}

export default MyBookings
