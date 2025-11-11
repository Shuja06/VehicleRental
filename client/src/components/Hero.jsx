//Hero.jsx

import React, { useState } from 'react'
import { assets, cityList } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { motion } from 'motion/react'

const Hero = () => {
  const [pickupLocation, setPickupLocation] = useState('')
  const [vehicleType, setVehicleType] = useState('')
  const { pickupDate, setPickupDate, returnDate, setReturnDate, navigate } = useAppContext()

  const handleSearch = (e) => {
    e.preventDefault()
    const searchParams = `pickupLocation=${pickupLocation}&pickupDate=${pickupDate}&returnDate=${returnDate}`

    if (vehicleType === 'car') navigate(`/cars?${searchParams}`)
    else if (vehicleType === 'bike') navigate(`/bikes?${searchParams}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className='min-h-screen flex flex-col items-center justify-center gap-16 px-4 bg-light text-center'
    >
      <motion.h1
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className='text-4xl md:text-6xl font-bold text-gray-800'
      >
        Choose Your Ride
      </motion.h1>

      <motion.form
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        onSubmit={handleSearch}
        className='w-full max-w-4xl bg-white p-6 md:p-8 sm:rounded-3xl md:rounded-full shadow-xl flex flex-col md:flex-row items-center gap-8'
      >
        <div className='flex flex-col md:flex-row items-center gap-6 w-full'>
          {/* VEHICLE TYPE */}
          <div className='flex flex-col items-start gap-2 w-full'>
            <label className='text-gray-600 text-sm font-medium'>Vehicle Type</label>
            <select
              required
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className='w-full border border-gray-300 rounded-xl px-4 py-2 hover:border-primary outline-none'
            >
              <option value=''>Select Type</option>
              <option value='car'>Car</option>
              <option value='bike'>Bike</option>
            </select>
          </div>

          {/* LOCATION */}
          <div className='flex flex-col items-start gap-2 w-full'>
            <label className='text-gray-600 text-sm font-medium'>Pickup Location</label>
            <select
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className='w-full border border-gray-300 rounded-xl px-4 py-2 hover:border-primary outline-none'
            >
              <option value=''>Select Location</option>
              {cityList.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* DATES */}
        <div className='flex flex-col md:flex-row items-center gap-6 w-full'>
          <div className='flex flex-col items-start gap-2 w-full'>
            <label className='text-gray-600 text-sm font-medium'>Pickup Date</label>
            <input
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              type='date'
              required
              min={new Date().toISOString().split('T')[0]}
              className='w-full border border-gray-300 rounded-xl px-4 py-2 hover:border-primary outline-none'
            />
          </div>

          <div className='flex flex-col items-start gap-2 w-full'>
            <label className='text-gray-600 text-sm font-medium'>Return Date</label>
            <input
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              type='date'
              required
              className='w-full border border-gray-300 rounded-xl px-4 py-2 hover:border-primary outline-none'
            />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className='w-full md:w-auto bg-primary text-white px-8 py-3 rounded-full font-medium flex justify-center items-center gap-2 shadow-md hover:bg-primary-dull transition cursor-pointer'
        >
          <img src={assets.search_icon} alt='search' className='h-5 brightness-300' />
          Search
        </motion.button>
      </motion.form>

      <motion.img
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        src={assets.main_car}
        alt='car'
        className='max-h-72 md:max-h-80 drop-shadow-lg'
      />
    </motion.div>
  )
}

export default Hero
