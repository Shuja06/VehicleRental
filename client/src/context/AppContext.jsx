// AppContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from "react-router-dom";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const navigate = useNavigate();
    const currency = import.meta.env.VITE_CURRENCY;

    // ======================== STATE VARIABLES ======================== //
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [isOwner, setIsOwner] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [pickupDate, setPickupDate] = useState('');
    const [returnDate, setReturnDate] = useState('');

    const [cars, setCars] = useState([]);
    const [bikes, setBikes] = useState([]);

    const [userBookings, setUserBookings] = useState([]);
    const [ownerBookings, setOwnerBookings] = useState([]);
    const [ownerCars, setOwnerCars] = useState([]);
    const [ownerBikes, setOwnerBikes] = useState([]);
    const [dashboardData, setDashboardData] = useState({});

    // ======================== FETCH USER DATA ======================== //
    const fetchUser = async () => {
        try {
            const { data } = await axios.get('/api/user/data');
            if(data.success) {
                setUser(data.user);
                setIsOwner(data.user.role === 'owner');
            } else {
                navigate('/');
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ======================== FETCH VEHICLES ======================== //
    const fetchCars = async () => {
        try {
            const { data } = await axios.get('/api/user/cars');
            data.success ? setCars(data.cars) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const fetchBikes = async () => {
        try {
            const { data } = await axios.get('/api/user/bikes');
            data.success ? setBikes(data.bikes) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ======================== BOOKINGS ======================== //
    const fetchUserBookings = async () => {
        try {
            const { data } = await axios.get('/api/bookings/user');
            data.success ? setUserBookings(data.bookings) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const fetchOwnerBookings = async () => {
        try {
            const { data } = await axios.get('/api/bookings/owner');
            data.success ? setOwnerBookings(data.bookings) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ======================== OWNER VEHICLES ======================== //
    const fetchOwnerCars = async () => {
        try {
            const { data } = await axios.get('/api/owner/cars');
            data.success ? setOwnerCars(data.cars) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const fetchOwnerBikes = async () => {
        try {
            const { data } = await axios.get('/api/owner/bikes');
            data.success ? setOwnerBikes(data.bikes) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ======================== OWNER DASHBOARD ======================== //
    const fetchDashboardData = async () => {
        try {
            const { data } = await axios.get('/api/owner/dashboard');
            data.success ? setDashboardData(data.dashboardData) : toast.error(data.message);
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ======================== LOGOUT ======================== //
    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setIsOwner(false);
        axios.defaults.headers.common['Authorization'] = '';
        toast.success('You have been logged out');
    };

    // ======================== EFFECTS ======================== //

    useEffect(() => {
    const token = localStorage.getItem('token');
    if(token) {
        setToken(token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`; // ✅ Bearer token
        fetchUser();
        fetchUserBookings();
        fetchOwnerBookings();
        fetchOwnerCars();
        fetchOwnerBikes();
        fetchDashboardData();
    }
    fetchCars();
    fetchBikes();
}, []);


    // ======================== CONTEXT VALUE ======================== //
    const value = {
        navigate, currency, axios, user, setUser,
        token, setToken, isOwner, setIsOwner, fetchUser, showLogin, setShowLogin,
        logout, fetchCars, cars, setCars,
        fetchBikes, bikes, setBikes,
        pickupDate, setPickupDate, returnDate, setReturnDate,
        userBookings, fetchUserBookings,
        ownerBookings, fetchOwnerBookings,
        ownerCars, fetchOwnerCars,
        ownerBikes, fetchOwnerBikes,
        dashboardData, fetchDashboardData
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);
