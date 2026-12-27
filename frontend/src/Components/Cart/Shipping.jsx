import React, { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { countries } from 'countries-list'
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { getToken } from '../Utils/helpers'

const Shipping = ({ shipping, saveShippingInfo }) => {

    const countriesList = Object.values(countries)
    const [user, setUser] = useState(null)
    const [address, setAddress] = useState(shipping.address || '')
    const [city, setCity] = useState(shipping.city || '')
    const [postalCode, setPostalCode] = useState(shipping.postalCode || '')
    const [phoneNo, setPhoneNo] = useState(shipping.phoneNo || '')
    const [country, setCountry] = useState(shipping.country || '')
    const [savedAddresses, setSavedAddresses] = useState([])
    const [selectedAddressId, setSelectedAddressId] = useState('new')
    const [loading, setLoading] = useState(true)
    const [showNewAddressForm, setShowNewAddressForm] = useState(!shipping.address)
    
    let navigate = useNavigate();

    useEffect(() => {
        const fetchUserAndAddresses = async () => {
            try {
                const config = {
                    headers: {
                        'Authorization': `Bearer ${getToken()}`
                    }
                }

                // Fetch user profile 
                const userResponse = await axios.get(`${import.meta.env.VITE_API}/me`, config)
                if (userResponse.data.success && userResponse.data.user) {
                    setUser(userResponse.data.user)
                }

                // Fetch saved addresses
                const { data } = await axios.get(`${import.meta.env.VITE_API}/orders/me`, config)
                
                if (data.success && data.orders && data.orders.length > 0) {
                    const addresses = data.orders.map((order, index) => ({
                        id: `address-${index}`,
                        orderId: order._id,
                        ...order.shippingInfo
                    }))
                    
                    const uniqueAddresses = addresses.filter((addr, index, self) =>
                        index === self.findIndex((a) => (
                            a.address === addr.address &&
                            a.city === addr.city &&
                            a.postalCode === addr.postalCode &&
                            a.phoneNo === addr.phoneNo &&
                            a.country === addr.country
                        ))
                    )
                    
                    setSavedAddresses(uniqueAddresses)
                    
                    // If current shipping info matches a saved address, select it
                    if (shipping.address) {
                        const matchingAddress = uniqueAddresses.find(addr =>
                            addr.address === shipping.address &&
                            addr.city === shipping.city &&
                            addr.postalCode === shipping.postalCode
                        )
                        if (matchingAddress) {
                            setSelectedAddressId(matchingAddress.id)
                            setShowNewAddressForm(false)
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchUserAndAddresses()
    }, [])

    // Get user's full name
    const getUserFullName = () => {
        if (!user) return ''
        
        if (user.first_name && user.last_name) {
            return `${user.first_name} ${user.last_name}`.trim()
        }
        
        if (user.first_name) {
            return user.first_name
        }
        
        if (user.name) {
            return user.name
        }
        
    }

    const handleAddressSelect = (e) => {
        const selectedId = e.target.value
        setSelectedAddressId(selectedId)
        
        if (selectedId === 'new') {
            setShowNewAddressForm(true)
            setAddress('')
            setCity('')
            setPostalCode('')
            setPhoneNo('')
            setCountry('')
        } else {
            // Fill form with selected address
            const selectedAddress = savedAddresses.find(addr => addr.id === selectedId)
            if (selectedAddress) {
                setShowNewAddressForm(false)
                setAddress(selectedAddress.address)
                setCity(selectedAddress.city)
                setPostalCode(selectedAddress.postalCode)
                setPhoneNo(selectedAddress.phoneNo)
                setCountry(selectedAddress.country)
            }
        }
    }

    const handleEditAddress = () => {
        setShowNewAddressForm(true)
    }

    const submitHandler = (e) => {
        e.preventDefault()

        if (!address || !city || !phoneNo || !postalCode || !country) {
            toast.error('Please fill in all fields')
            return
        }

        // Save shipping info with current user's name 
        const shippingData = {
            address,
            city,
            phoneNo,
            postalCode,
            country,
            name: getUserFullName(),
        }

        saveShippingInfo(shippingData)
        toast.success('Shipping information saved')
        navigate('/confirm')
    }

    return (
        <>
            <MetaData title={'Shipping Info'} />
            <CheckoutSteps shipping />
            
            <style>{`
                .shipping-container {
                    min-height: 100vh;
                    padding: 2rem;
                    background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                }

                .shipping-wrapper {
                    max-width: 700px;
                    margin: 3rem auto;
                    background: white;
                    padding: 2.5rem;
                    border-radius: 16px;
                    box-shadow: 0 10px 30px rgba(73, 80, 87, 0.1);
                    border: 1px solid #DEE2E6;
                    transition: all 0.3s ease;
                }

                .shipping-header {
                    margin-bottom: 2.5rem;
                    padding-bottom: 2rem;
                    border-bottom: 2px solid #DEE2E6;
                }

                .shipping-title {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #212529;
                    margin: 0 0 0.5rem 0;
                    letter-spacing: -0.5px;
                }

                .shipping-subtitle {
                    color: #6C757D;
                    font-size: 1rem;
                    margin: 0;
                    font-weight: 500;
                }

                .shipping-form {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                .user-info-banner {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    padding: 1.5rem;
                    background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                    border-radius: 12px;
                    border: 1px solid rgba(52, 58, 64, 0.2);
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.15);
                }

                .user-info-icon {
                    font-size: 2.5rem;
                    flex-shrink: 0;
                }

                .user-info-content {
                    flex: 1;
                }

                .user-info-label {
                    color: rgba(255, 255, 255, 0.8);
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin: 0;
                    font-weight: 600;
                }

                .user-info-name {
                    color: white;
                    font-size: 1.2rem;
                    font-weight: 800;
                    margin: 0.5rem 0 0 0;
                }

                .form-section {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }

                .form-section-title {
                    color: #212529;
                    font-size: 1.15rem;
                    font-weight: 700;
                    margin: 1rem 0 0 0;
                }

                .form-label {
                    display: block;
                    color: #212529;
                    font-weight: 700;
                    font-size: 0.95rem;
                    margin-bottom: 0.75rem;
                    letter-spacing: 0.3px;
                }

                .form-input,
                .form-select {
                    width: 100%;
                    padding: 0.95rem 1.1rem;
                    border: 1px solid #DEE2E6;
                    border-radius: 10px;
                    font-size: 0.95rem;
                    color: #212529;
                    background: white;
                    transition: all 0.3s ease;
                    font-family: inherit;
                }

                .form-input:focus,
                .form-select:focus {
                    outline: none;
                    border-color: #495057;
                    box-shadow: 0 0 0 3px rgba(73, 80, 87, 0.1);
                    background: #F8F9FA;
                }

                .form-input::placeholder {
                    color: #ADB5BD;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .address-form-section {
                    padding: 1.75rem;
                    background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
                    border-radius: 12px;
                    border: 1px solid #DEE2E6;
                }

                .saved-address-display {
                    padding: 1.5rem;
                    background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                    border-radius: 12px;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    border: 1px solid rgba(52, 58, 64, 0.2);
                    margin-top: 1rem;
                }

                .address-detail {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0.75rem;
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 8px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .address-label {
                    color: rgba(255, 255, 255, 0.8);
                    font-weight: 600;
                    font-size: 0.9rem;
                }

                .address-value {
                    color: white;
                    font-weight: 700;
                    text-align: right;
                    flex: 1;
                    margin-left: 1rem;
                    word-break: break-word;
                }

                .btn-edit-address {
                    padding: 0.85rem 1.5rem;
                    background: linear-gradient(135deg, #6C757D 0%, #495057 100%);
                    color: white;
                    border: 2px solid transparent;
                    border-radius: 10px;
                    font-weight: 700;
                    font-size: 0.9rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-transform: uppercase;
                    letter-spacing: 0.3px;
                    margin-top: 0.5rem;
                    align-self: flex-start;
                    box-shadow: 0 2px 8px rgba(73, 80, 87, 0.2);
                }

                .btn-edit-address:hover {
                    background: linear-gradient(135deg, #ADB5BD 0%, #6C757D 100%);
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.3);
                }

                .btn-submit {
                    padding: 1.15rem 2rem;
                    background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                    color: white;
                    border: 2px solid transparent;
                    border-radius: 12px;
                    font-size: 1rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    margin-top: 1rem;
                    width: 100%;
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.2);
                }

                .btn-submit:hover {
                    background: linear-gradient(135deg, #6C757D 0%, #495057 100%);
                    transform: translateY(-3px);
                    box-shadow: 0 8px 20px rgba(73, 80, 87, 0.3);
                }

                .btn-submit:active {
                    transform: translateY(-1px);
                }

                @media (max-width: 768px) {
                    .shipping-container {
                        padding: 1rem;
                    }

                    .shipping-wrapper {
                        padding: 1.5rem;
                        margin: 1.5rem auto;
                    }

                    .shipping-title {
                        font-size: 1.5rem;
                    }

                    .form-row {
                        grid-template-columns: 1fr;
                    }

                    .user-info-banner {
                        gap: 1rem;
                        padding: 1rem;
                    }

                    .user-info-icon {
                        font-size: 2rem;
                    }

                    .user-info-name {
                        font-size: 1rem;
                    }

                    .address-detail {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .address-value {
                        text-align: left;
                        margin-left: 0;
                        margin-top: 0.5rem;
                    }
                }

                @media (max-width: 480px) {
                    .shipping-wrapper {
                        padding: 1rem;
                    }

                    .shipping-title {
                        font-size: 1.3rem;
                    }

                    .form-label {
                        font-size: 0.85rem;
                    }

                    .form-input,
                    .form-select {
                        padding: 0.8rem 0.9rem;
                        font-size: 0.9rem;
                    }
                }
            `}</style>

            <div className="shipping-container">
                <div className="shipping-wrapper">
                    <div className="shipping-header">
                        <h1 className="shipping-title">📍 Shipping Information</h1>
                        <p className="shipping-subtitle">Enter or select your delivery address</p>
                    </div>

                    <form className="shipping-form" onSubmit={submitHandler}>
                        {/* Display Current User Info */}
                        {user && (
                            <div className="user-info-banner">
                                <div className="user-info-icon">👤</div>
                                <div className="user-info-content">
                                    <p className="user-info-label">Delivering to:</p>
                                    <p className="user-info-name">{getUserFullName()}</p>
                                </div>
                            </div>
                        )}

                        {/* Saved Addresses Dropdown */}
                        {!loading && savedAddresses.length > 0 && (
                            <div className="form-section">
                                <label htmlFor="saved_addresses" className="form-label">
                                    ⭐ Select Saved Address
                                </label>
                                <select
                                    id="saved_addresses"
                                    className="form-select"
                                    value={selectedAddressId}
                                    onChange={handleAddressSelect}
                                >
                                    <option value="new">+ Enter New Address</option>
                                    {savedAddresses.map((addr, index) => (
                                        <option key={addr.id} value={addr.id}>
                                            {addr.address}, {addr.city}, {addr.country}
                                        </option>
                                    ))}
                                </select>
                                
                                {selectedAddressId !== 'new' && !showNewAddressForm && (
                                    <div className="saved-address-display">
                                        <div className="address-detail">
                                            <span className="address-label">📬 Address:</span>
                                            <span className="address-value">{address}</span>
                                        </div>
                                        <div className="address-detail">
                                            <span className="address-label">🏙️ City:</span>
                                            <span className="address-value">{city}</span>
                                        </div>
                                        <div className="address-detail">
                                            <span className="address-label">📮 Postal Code:</span>
                                            <span className="address-value">{postalCode}</span>
                                        </div>
                                        <div className="address-detail">
                                            <span className="address-label">📞 Phone:</span>
                                            <span className="address-value">{phoneNo}</span>
                                        </div>
                                        <div className="address-detail">
                                            <span className="address-label">🌍 Country:</span>
                                            <span className="address-value">{country}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-edit-address"
                                            onClick={handleEditAddress}
                                        >
                                            ✏️ Edit This Address
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Address Form - Show when new address or editing */}
                        {(selectedAddressId === 'new' || showNewAddressForm) && (
                            <div className="form-section address-form-section">
                                <h3 className="form-section-title">Enter Address Details</h3>
                                
                                <div className="form-group">
                                    <label htmlFor="address_field" className="form-label">Street Address</label>
                                    <input
                                        type="text"
                                        id="address_field"
                                        className="form-input"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="Enter your street address"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="city_field" className="form-label">City</label>
                                        <input
                                            type="text"
                                            id="city_field"
                                            className="form-input"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="Enter your city"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="postal_code_field" className="form-label">Postal Code</label>
                                        <input
                                            type="text"
                                            id="postal_code_field"
                                            className="form-input"
                                            value={postalCode}
                                            onChange={(e) => setPostalCode(e.target.value)}
                                            placeholder="Enter postal code"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="phone_field" className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        id="phone_field"
                                        className="form-input"
                                        value={phoneNo}
                                        onChange={(e) => setPhoneNo(e.target.value)}
                                        placeholder="e.g., +63 912 345 6789"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="country_field" className="form-label">Country</label>
                                    <select
                                        id="country_field"
                                        className="form-input form-select"
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        required
                                    >
                                        <option value="">Select Country</option>
                                        {countriesList.map(country => (
                                            <option key={country.name} value={country.name}>
                                                {country.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}

                        <button
                            id="shipping_btn"
                            type="submit"
                            className="btn-submit"
                        >
                            ✓ CONTINUE TO PAYMENT
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}

export default Shipping

