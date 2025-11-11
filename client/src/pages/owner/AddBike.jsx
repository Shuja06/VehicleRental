//AddBike.jsx

import React, { useState } from 'react'
import Title from '../../components/owner/Title'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const AddBike = () => {

    const { axios, currency } = useAppContext();

    const [image, setImage] = useState(null)
    const [bike, setBike] = useState({
        brand: '',
        model: '',
        year: '',
        pricePerDay: '',
        engine_capacity: '',
        category: '',           // ✅ Added
        transmission: '',       // ✅ Added
        mileage: '',
        fuel_type: '',
        location: '',
        description: ''
    })

    const [isLoading, setIsLoading] = useState(false)

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if (isLoading) return
        if (!image) return toast.error("Please upload a bike image")

        setIsLoading(true)
        try {
            const formData = new FormData()
            formData.append('image', image)
            formData.append('bikeData', JSON.stringify(bike))

            const { data } = await axios.post('/api/owner/add-bike', formData)

            if (data.success) {
                toast.success(data.message)
                setImage(null)
                setBike({
                    brand: '',
                    model: '',
                    year: '',
                    pricePerDay: '',
                    engine_capacity: '',
                    category: '',
                    transmission: '',
                    mileage: '',
                    fuel_type: '',
                    location: '',
                    description: ''
                })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className='px-4 py-10 md:px-10 flex-1'>
            <Title 
                title="Add New Bike" 
                subTitle="Fill in details to list a new bike for booking, including pricing, availability, and specifications." 
            />

            <form onSubmit={onSubmitHandler} className='flex flex-col gap-5 text-gray-500 text-sm mt-6 max-w-xl'>

                {/* Image Upload */}
                <div className='flex items-center gap-2 w-full'>
                    <label htmlFor="bike-image">
                        <img src={image ? URL.createObjectURL(image) : assets.upload_icon} className='h-14 rounded cursor-pointer' alt="" />
                        <input type="file" id='bike-image' accept='image/*' hidden onChange={e => setImage(e.target.files[0])} />
                    </label>
                    <p className='text-sm text-gray-500'>Upload a picture of your bike</p>
                </div>

                {/* Brand & Model */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label>Brand</label>
                        <input type="text" placeholder='e.g. Yamaha, Royal Enfield...' required value={bike.brand} onChange={e => setBike({ ...bike, brand: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label>Model</label>
                        <input type="text" placeholder='e.g. R15, Classic 350...' required value={bike.model} onChange={e => setBike({ ...bike, model: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                    </div>
                </div>

                {/* Year, Price, Engine Capacity */}
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label>Year</label>
                        <input type="number" placeholder='2024' required value={bike.year} onChange={e => setBike({ ...bike, year: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label>Daily Price ({currency})</label>
                        <input type="number" placeholder='500' required value={bike.pricePerDay} onChange={e => setBike({ ...bike, pricePerDay: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label>Engine Capacity (cc)</label>
                        <input type="text" placeholder='350cc' required value={bike.engine_capacity} onChange={e => setBike({ ...bike, engine_capacity: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                    </div>
                </div>

                {/* Category, Transmission, Fuel Type */}
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label>Category</label>
                        <select value={bike.category} onChange={e => setBike({ ...bike, category: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
                            <option value="">Select Category</option>
                            <option value="Sports">Sports</option>
                            <option value="Cruiser">Cruiser</option>
                            <option value="Commuter">Commuter</option>
                            <option value="Scooter">Scooter</option>
                            <option value="Adventure">Adventure</option>
                        </select>
                    </div>

                    <div className='flex flex-col w-full'>
                        <label>Transmission</label>
                        <select value={bike.transmission} onChange={e => setBike({ ...bike, transmission: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
                            <option value="">Select Transmission</option>
                            <option value="Manual">Manual</option>
                            <option value="Automatic">Automatic</option>
                        </select>
                    </div>

                    <div className='flex flex-col w-full'>
                        <label>Fuel Type</label>
                        <select value={bike.fuel_type} onChange={e => setBike({ ...bike, fuel_type: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
                            <option value="">Select Fuel Type</option>
                            <option value="Petrol">Petrol</option>
                            <option value="Electric">Electric</option>
                        </select>
                    </div>
                </div>

                {/* Mileage */}
                <div className='flex flex-col w-full'>
                    <label>Mileage (km/l)</label>
                    <input type="number" placeholder='40' required value={bike.mileage} onChange={e => setBike({ ...bike, mileage: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                </div>

                {/* Location */}
                <div className='flex flex-col w-full'>
                    <label>Location</label>
                    <select value={bike.location} onChange={e => setBike({ ...bike, location: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
                        <option value="">Select Location</option>
                        <option value="New York">New York</option>
                        <option value="Los Angeles">Los Angeles</option>
                        <option value="Houston">Houston</option>
                        <option value="Chicago">Chicago</option>
                    </select>
                </div>

                {/* Description */}
                <div className='flex flex-col w-full'>
                    <label>Description</label>
                    <textarea rows={5} placeholder='e.g. Well-maintained Yamaha R15 with great pickup and mileage.' required value={bike.description} onChange={e => setBike({ ...bike, description: e.target.value })} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' />
                </div>

                <button className='flex items-center gap-2 px-4 py-2.5 mt-4 bg-primary text-white rounded-md font-medium w-max cursor-pointer'>
                    <img src={assets.tick_icon} alt="" />
                    {isLoading ? 'Listing...' : 'List Your Bike'}
                </button>
            </form>
        </div>
    )
}

export default AddBike
