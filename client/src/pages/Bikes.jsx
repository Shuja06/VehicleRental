//Bikes.jsx

import React, { useEffect, useState } from 'react'
import Title from '../components/Title'
import BikeCard from '../components/BikeCard'
import { useSearchParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'
import { assets } from '../assets/assets'

const Bikes = () => {
  const { axios } = useAppContext()
  const [searchParams] = useSearchParams()
  const pickupLocation = searchParams.get('pickupLocation')
  const pickupDate = searchParams.get('pickupDate')
  const returnDate = searchParams.get('returnDate')

  const [bikes, setBikes] = useState([])
  const [filteredBikes, setFilteredBikes] = useState([])
  const [input, setInput] = useState('')
  const isSearchData = pickupLocation && pickupDate && returnDate

  // Fetch bikes from backend
  const fetchBikes = async () => {
    try {
      const { data } = await axios.get('/api/user/bikes')
      if (data.success) {
        setBikes(data.bikes)
        if (!isSearchData) {
          setFilteredBikes(data.bikes)
        }
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  // Search filter
  const applyFilter = () => {
    if (!input.trim()) {
      setFilteredBikes(bikes)
      return
    }

    const filtered = bikes.filter((bike) =>
      bike.brand.toLowerCase().includes(input.toLowerCase()) ||
      bike.model.toLowerCase().includes(input.toLowerCase()) ||
      bike.category.toLowerCase().includes(input.toLowerCase()) ||
      bike.transmission.toLowerCase().includes(input.toLowerCase())
    )
    setFilteredBikes(filtered)
  }

  // Check availability for each bike
  const searchBikeAvailability = async () => {
    try {
      const availabilityPromises = bikes.map(async (bike) => {
        const { data } = await axios.post('/api/bookings/check-availability', {
          vehicleType: 'bike',
          vehicleId: bike._id,
          pickupDate,
          returnDate
        })
        return { bike, isAvailable: data.success }
      })

      const results = await Promise.all(availabilityPromises)
      const availableBikes = results
        .filter(result => result.isAvailable)
        .map(result => result.bike)

      setFilteredBikes(availableBikes)
      
      if (availableBikes.length === 0) {
        toast('No Bikes available for selected dates')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  useEffect(() => {
    fetchBikes()
  }, [])

  useEffect(() => {
    if (bikes.length > 0 && !isSearchData) {
      applyFilter()
    }
  }, [input, bikes])

  useEffect(() => {
    if (isSearchData && bikes.length > 0) {
      searchBikeAvailability()
    }
  }, [bikes, isSearchData])

  return (
    <div>
      {/* ===== Hero Section ===== */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className='flex flex-col items-center py-20 bg-light max-md:px-4'
      >
        <Title
          title='Available Bikes'
          subTitle='Browse our selection of premium bikes available for your next ride'
        />

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className='flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12 rounded-full shadow'
        >
          <img src={assets.search_icon} alt='' className='w-4.5 h-4.5 mr-2' />
          <input
            onChange={(e) => setInput(e.target.value)}
            value={input}
            type='text'
            placeholder='Search by make, model, or features'
            className='w-full h-full outline-none text-gray-500'
          />
          <img src={assets.filter_icon} alt='' className='w-4.5 h-4.5 mr-2' />
        </motion.div>
      </motion.div>

      {/* ===== Bikes List Section ===== */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className='px-6 md:px-16 lg:px-24 xl:px-32 mt-10'
      >
        <p className='text-gray-500 xl:px-20 max-w-7xl mx-auto'>
          Showing {filteredBikes.length} Bikes
        </p>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4 xl:px-20 max-w-7xl mx-auto'>
          {filteredBikes.map((bike, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              key={index}
            >
              <BikeCard bike={bike} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Bikes