import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate, useLocation } from "react-router-dom";
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getToken } from '../Utils/helpers';

const Payment = ({cartItems, shippingInfo, clearCart}) => {
    const [loading, setLoading] = useState(false)
    const [cardNumber, setCardNumber] = useState('')
    const [cardExpiry, setCardExpiry] = useState('')
    const [cardCVC, setCardCVC] = useState('')
    const [cardName, setCardName] = useState('')
    const [user, setUser] = useState(null)
    const [orderProcessed, setOrderProcessed] = useState(false)
    
    let navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (orderProcessed || location.state?.fromSuccess) {
            return;
        }

        const fetchUserProfile = async () => {
            try {
                const token = getToken()
                
                if (!token) {
                    toast.error('Please login to continue')
                    navigate('/login')
                    return
                }

                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }

                const { data } = await axios.get(`${import.meta.env.VITE_API}/me`, config)
                
                if (data.success && data.user) {
                    setUser(data.user)
                    // Pre-fill cardholder name with user's full name from database
                    const fullName = `${data.user.first_name || ''} ${data.user.last_name || ''}`.trim()
                    setCardName(fullName || data.user.name || '')
                }
            } catch (error) {
                console.error('Error fetching user:', error)
                toast.error('Please login to continue')
                navigate('/login')
            }
        }

        fetchUserProfile()

        // Check if cart is empty
        if (!cartItems || cartItems.length === 0) {
            toast.error('Your cart is empty')
            navigate('/cart')
            return
        }

        // Check if shipping info exists
        if (!shippingInfo || !shippingInfo.address) {
            toast.error('Please add shipping information')
            navigate('/shipping')
            return
        }
    }, [cartItems, shippingInfo, navigate, orderProcessed, location])

    const order = {
        orderItems: cartItems,
        shippingInfo
    }

    const orderInfo = JSON.parse(sessionStorage.getItem('orderInfo'));
    if (orderInfo) {
        order.itemsPrice = orderInfo.itemsPrice
        order.shippingPrice = orderInfo.shippingPrice
        order.taxPrice = orderInfo.taxPrice
        order.totalPrice = orderInfo.totalPrice
    }

    // Format card number with spaces (XXXX XXXX XXXX XXXX)
    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
        const matches = v.match(/\d{4,16}/g)
        const match = (matches && matches[0]) || ''
        const parts = []

        for (let i = 0; i < match.length; i += 4) {
            parts.push(match.substring(i, i + 4))
        }

        if (parts.length) {
            return parts.join(' ')
        } else {
            return value
        }
    }

    // Format expiry date (MM/YY)
    const formatExpiry = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
        if (v.length >= 2) {
            return v.slice(0, 2) + '/' + v.slice(2, 4)
        }
        return v
    }

    const handleCardNumberChange = (e) => {
        const formatted = formatCardNumber(e.target.value)
        if (formatted.replace(/\s/g, '').length <= 16) {
            setCardNumber(formatted)
        }
    }

    const handleExpiryChange = (e) => {
        const formatted = formatExpiry(e.target.value)
        if (formatted.replace(/\//g, '').length <= 4) {
            setCardExpiry(formatted)
        }
    }

    const handleCVCChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/gi, '')
        if (value.length <= 4) {
            setCardCVC(value)
        }
    }

    const validateCard = () => {
        const cardNum = cardNumber.replace(/\s/g, '')
        
        if (!cardName || cardName.trim().length < 3) {
            toast.error('Please enter a valid cardholder name')
            return false
        }

        if (cardNum.length !== 16) {
            toast.error('Card number must be 16 digits')
            return false
        }

        if (!cardExpiry || cardExpiry.length !== 5) {
            toast.error('Please enter a valid expiry date (MM/YY)')
            return false
        }

        const [month, year] = cardExpiry.split('/')
        const currentYear = new Date().getFullYear() % 100
        const currentMonth = new Date().getMonth() + 1

        if (parseInt(month) < 1 || parseInt(month) > 12) {
            toast.error('Invalid expiry month')
            return false
        }

        if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            toast.error('Card has expired')
            return false
        }

        if (cardCVC.length < 3) {
            toast.error('CVC must be 3 or 4 digits')
            return false
        }

        return true
    }

    const createOrder = async (order) => {
        try {
            setOrderProcessed(true)
            
            // Get and validate token
            const token = getToken()
            
            if (!token) {
                toast.error('Authentication token not found. Please login again.', {
                    position: "bottom-right"
                });
                navigate('/login')
                return
            }
            
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            }
            
            const { data } = await axios.post(`${import.meta.env.VITE_API}/order/new`, order, config)
            
            setLoading(false)
            
            toast.success('Order placed successfully!', {
                position: "bottom-right"
            });
           
            // Clear cart 
            if (clearCart) {
                clearCart()
            }
            
            // Navigate to success page with state to prevent validation
            navigate('/success', { state: { fromPayment: true } })
    
        } catch (error) {
            setLoading(false)
            setOrderProcessed(false) // Reset if error occurs
            console.error('Order creation error:', error.response || error)
            
            if (error.response?.status === 401) {
                toast.error('Session expired. Please login again.', {
                    position: "bottom-right"
                });
                // Clear invalid token
                sessionStorage.removeItem('token')
                sessionStorage.removeItem('user')
                setTimeout(() => navigate('/login'), 1500)
            } else {
                toast.error(error.response?.data?.message || 'Failed to create order', {
                    position: "bottom-right"
                });
            }
        }
    }

    const submitHandler = async (e) => {
        e.preventDefault();
        
        if (!validateCard()) {
            return
        }

        setLoading(true)
        document.querySelector('#pay_btn').disabled = true;
        
        order.paymentInfo = {
            id: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            status: 'succeeded',
            cardLast4: cardNumber.slice(-4),
            cardBrand: 'visa'
        }
        
        await createOrder(order)
        
        // Re-enable button in case of error
        if (!orderProcessed) {
            document.querySelector('#pay_btn').disabled = false;
        }
    }

    return (
        <>
            <MetaData title={'Payment'} />
            <CheckoutSteps shipping confirmOrder payment />
            
            <style>{`
                .payment-wrapper {
                    background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
                    min-height: 100vh;
                    padding: 4rem 2rem;
                }

                .payment-container {
                    max-width: 1000px;
                    margin: 0 auto;
                }

                .payment-form {
                    background: #ffffff;
                    border: 1px solid #DEE2E6;
                    border-radius: 14px;
                    padding: 2.5rem;
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.1);
                    transition: all 0.3s ease;
                }

                .payment-form:hover {
                    box-shadow: 0 8px 24px rgba(73, 80, 87, 0.15);
                    transform: translateY(-2px);
                }

                .payment-header {
                    font-size: 1.75rem;
                    font-weight: 800;
                    color: #212529;
                    margin-bottom: 2rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .user-info-banner {
                    background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                    color: #fff;
                    padding: 1rem 1.25rem;
                    border-radius: 10px;
                    margin-bottom: 2rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-weight: 600;
                    font-size: 0.95rem;
                }

                .form-group {
                    margin-bottom: 1.5rem;
                }

                .form-group label {
                    font-weight: 700;
                    color: #212529;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 0.75rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .form-group input {
                    width: 100%;
                    padding: 0.875rem 1rem;
                    border: 1.5px solid #DEE2E6;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    transition: all 0.3s ease;
                    background-color: #F8F9FA;
                }

                .form-group input:focus {
                    outline: none;
                    border-color: #495057;
                    background-color: #fff;
                    box-shadow: 0 0 0 3px rgba(73, 80, 87, 0.1);
                }

                .form-group small {
                    color: #6C757D;
                    font-weight: 600;
                    font-size: 0.8rem;
                    display: block;
                    margin-top: 0.5rem;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                    margin-bottom: 1.5rem;
                }

                .test-mode-alert {
                    background: linear-gradient(135deg, #fff3cd 0%, #fffbea 100%);
                    border: 1px solid #ffeaa7;
                    color: #856404;
                    padding: 1rem 1.25rem;
                    border-radius: 8px;
                    font-size: 0.9rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-top: 2rem;
                }

                .pay-button {
                    width: 100%;
                    background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                    color: #fff;
                    border: none;
                    padding: 1rem 2rem;
                    font-size: 1.1rem;
                    font-weight: 700;
                    border-radius: 10px;
                    margin-top: 2rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.75rem;
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.2);
                }

                .pay-button:hover:not(:disabled) {
                    background: linear-gradient(135deg, #6C757D 0%, #495057 100%);
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(73, 80, 87, 0.3);
                }

                .pay-button:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .order-summary-card {
                    background: #ffffff;
                    border: 1px solid #DEE2E6;
                    border-radius: 14px;
                    padding: 2rem;
                    box-shadow: 0 4px 12px rgba(73, 80, 87, 0.1);
                    position: sticky;
                    top: 20px;
                }

                .summary-title {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #212529;
                    margin-bottom: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .items-list {
                    max-height: 220px;
                    overflow-y: auto;
                    padding-right: 0.5rem;
                    margin-bottom: 1.5rem;
                }

                .items-list::-webkit-scrollbar {
                    width: 6px;
                }

                .items-list::-webkit-scrollbar-track {
                    background: #F8F9FA;
                    border-radius: 10px;
                }

                .items-list::-webkit-scrollbar-thumb {
                    background: #ADB5BD;
                    border-radius: 10px;
                }

                .items-list::-webkit-scrollbar-thumb:hover {
                    background: #6C757D;
                }

                .item-row {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding-bottom: 1rem;
                    margin-bottom: 1rem;
                    border-bottom: 1px solid #DEE2E6;
                    transition: all 0.3s ease;
                }

                .item-row:last-child {
                    border-bottom: none;
                    margin-bottom: 0;
                    padding-bottom: 0;
                }

                .item-row:hover {
                    background: #F8F9FA;
                    padding: 0.5rem;
                    border-radius: 8px;
                    margin-left: -0.5rem;
                    margin-right: -0.5rem;
                    padding-left: 0.5rem;
                }

                .item-image {
                    width: 60px;
                    height: 60px;
                    object-fit: cover;
                    border-radius: 8px;
                    border: 1px solid #DEE2E6;
                    flex-shrink: 0;
                }

                .item-info {
                    flex: 1;
                    min-width: 0;
                }

                .item-name {
                    font-weight: 700;
                    color: #212529;
                    font-size: 0.95rem;
                    margin-bottom: 0.25rem;
                }

                .item-qty {
                    color: #6C757D;
                    font-weight: 600;
                    font-size: 0.85rem;
                }

                .item-price {
                    font-weight: 800;
                    color: #495057;
                    font-size: 1rem;
                    white-space: nowrap;
                }

                .summary-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 1rem;
                    font-weight: 600;
                    color: #6C757D;
                }

                .summary-row span:last-child {
                    color: #212529;
                    font-weight: 700;
                }

                .divider {
                    border: none;
                    border-top: 1px solid #DEE2E6;
                    margin: 1.5rem 0;
                }

                .total-row {
                    display: flex;
                    justify-content: space-between;
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #212529;
                    margin: 1.5rem 0;
                }

                .total-row span:last-child {
                    color: #495057;
                    font-size: 1.5rem;
                }

                .shipping-section {
                    margin-top: 1.5rem;
                }

                .shipping-title {
                    font-weight: 800;
                    color: #212529;
                    margin-bottom: 1rem;
                    font-size: 1rem;
                    text-transform: uppercase;
                    letter-spacing: 0.3px;
                }

                .shipping-info {
                    font-size: 0.9rem;
                    color: #495057;
                    line-height: 1.6;
                    font-weight: 600;
                }

                .shipping-info p {
                    margin: 0.5rem 0;
                }

                .security-badge {
                    text-align: center;
                    margin-top: 1.5rem;
                    font-size: 0.85rem;
                    color: #6C757D;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                }

                @media (max-width: 768px) {
                    .payment-wrapper {
                        padding: 2rem 1rem;
                    }

                    .payment-container {
                        display: flex;
                        flex-direction: column;
                    }

                    .payment-form {
                        padding: 1.5rem;
                        margin-bottom: 2rem;
                    }

                    .payment-header {
                        font-size: 1.5rem;
                    }

                    .form-row {
                        grid-template-columns: 1fr;
                        gap: 1rem;
                    }

                    .order-summary-card {
                        position: static;
                        top: auto;
                    }

                    .items-list {
                        max-height: 250px;
                    }
                }
            `}</style>

            <div className="payment-wrapper">
                <div className="payment-container">
                    <div style={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 380px' }, gap: '2rem', '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
                        {/* Payment Form */}
                        <div>
                            <form className="payment-form" onSubmit={submitHandler}>
                                <h2 className="payment-header">
                                    💳 Payment Details
                                </h2>

                                {user && (
                                    <div className="user-info-banner">
                                        <i className="fa fa-user"></i>
                                        Paying as: <strong>{user.first_name} {user.last_name}</strong>
                                    </div>
                                )}

                                <div className="form-group">
                                    <label htmlFor="card_name_field">
                                        <i className="fa fa-user"></i>Cardholder Name
                                    </label>
                                    <input
                                        type="text"
                                        id="card_name_field"
                                        value={cardName}
                                        onChange={(e) => setCardName(e.target.value)}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="card_num_field">
                                        <i className="fa fa-credit-card"></i>Card Number
                                    </label>
                                    <input
                                        type="text"
                                        id="card_num_field"
                                        value={cardNumber}
                                        onChange={handleCardNumberChange}
                                        placeholder="1234 5678 9012 3456"
                                        required
                                        style={{ letterSpacing: '2px' }}
                                    />
                                    <small>Enter 16-digit card number</small>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="card_exp_field">
                                            <i className="fa fa-calendar"></i>Expiry Date
                                        </label>
                                        <input
                                            type="text"
                                            id="card_exp_field"
                                            value={cardExpiry}
                                            onChange={handleExpiryChange}
                                            placeholder="MM/YY"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="card_cvc_field">
                                            <i className="fa fa-lock"></i>CVC
                                        </label>
                                        <input
                                            type="text"
                                            id="card_cvc_field"
                                            value={cardCVC}
                                            onChange={handleCVCChange}
                                            placeholder="123"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="test-mode-alert">
                                    <i className="fa fa-info-circle"></i>
                                    <strong>Test Mode:</strong> This is a demo payment. Use any valid card format.
                                </div>

                                <button
                                    id="pay_btn"
                                    type="submit"
                                    className="pay-button"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <i className="fa fa-spinner fa-spin"></i>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa fa-lock"></i>
                                            Pay ₱{orderInfo && orderInfo.totalPrice.toFixed(2)}
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* Order Summary Sidebar */}
                        <div>
                            <div className="order-summary-card">
                                <h5 className="summary-title">
                                    📦 Order Summary
                                </h5>
                                
                                <div className="items-list">
                                    {cartItems && cartItems.map((item, index) => (
                                        <div key={index} className="item-row">
                                            <img 
                                                src={item.image} 
                                                alt={item.name}
                                                className="item-image"
                                            />
                                            <div className="item-info">
                                                <div className="item-name">{item.name}</div>
                                                <div className="item-qty">Qty: {item.quantity}</div>
                                            </div>
                                            <div className="item-price">
                                                ₱{(item.price * item.quantity).toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="divider"></div>

                                {orderInfo && (
                                    <>
                                        <div className="summary-row">
                                            <span>Subtotal:</span>
                                            <span>₱{orderInfo.itemsPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Shipping:</span>
                                            <span>₱{orderInfo.shippingPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Tax (12%):</span>
                                            <span>₱{orderInfo.taxPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="divider"></div>
                                        <div className="total-row">
                                            <span>Total:</span>
                                            <span>₱{orderInfo.totalPrice.toFixed(2)}</span>
                                        </div>
                                    </>
                                )}

                                {shippingInfo && (
                                    <div className="shipping-section">
                                        <div className="divider"></div>
                                        <div className="shipping-title">📍 Shipping To:</div>
                                        <div className="shipping-info">
                                            <p>{shippingInfo.address}</p>
                                            <p>{shippingInfo.city}, {shippingInfo.postalCode}</p>
                                            <p>{shippingInfo.country}</p>
                                            <p><i className="fa fa-phone"></i> {shippingInfo.phoneNo}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="security-badge">
                                    <i className="fa fa-shield-alt"></i>
                                    Your payment information is secure
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Payment

