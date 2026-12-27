import React, { Fragment, useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import CheckoutSteps from './CheckoutSteps'
import { getToken } from '../Utils/helpers'
import { toast } from 'react-toastify'
import axios from 'axios'
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    Divider,
    Avatar,
    Alert,
    Paper,
    Chip
} from '@mui/material'
import {
    LocalShipping,
    ShoppingCart,
    Lock,
    ArrowBack,
    Shield,
    LocalShippingOutlined,
    Undo,
    CheckCircle,
    Info
} from '@mui/icons-material'

const ConfirmOrder = ({cartItems, shippingInfo}) => {
    const [user, setUser] = useState(null)
    const [orderConfirmed, setOrderConfirmed] = useState(false)
    let navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (orderConfirmed || location.state?.fromSuccess || location.state?.fromPayment) {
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
                } else {
                    toast.error('Please login to continue')
                    navigate('/login')
                }
            } catch (error) {
                console.error('Error fetching user:', error)
                toast.error('Please login to continue')
                navigate('/login')
            }
        }

        fetchUserProfile()

        // Validate cart and shipping info
        if (!cartItems || cartItems.length === 0) {
            toast.error('Your cart is empty')
            navigate('/cart')
            return
        }

        if (!shippingInfo || !shippingInfo.address) {
            toast.error('Please add shipping information')
            navigate('/shipping')
            return
        }
    }, [cartItems, shippingInfo, navigate, orderConfirmed, location])

    // Calculate Order Prices
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const shippingPrice = itemsPrice > 5000 ? 0 : 150 // Free shipping over ₱5000
    const taxPrice = Number((0.12 * itemsPrice).toFixed(2)) // 12% VAT
    const totalPrice = (itemsPrice + shippingPrice + taxPrice).toFixed(2)

    const processToPayment = () => {
        const data = {
            itemsPrice: Number(itemsPrice.toFixed(2)),
            shippingPrice,
            taxPrice,
            totalPrice: Number(totalPrice)
        }

        sessionStorage.setItem('orderInfo', JSON.stringify(data))
        setOrderConfirmed(true) 
        navigate('/payment', { state: { fromConfirm: true } })
    }

    const getUserFullName = () => {
        if (!user) return 'Guest'
        
        if (user.first_name && user.last_name) {
            return `${user.first_name} ${user.last_name}`.trim()
        }
        
        if (user.first_name) {
            return user.first_name
        }
        
        if (user.name) {
            return user.name
        }
        
        return user.email || 'Guest'
    }

    return (
        <Fragment>
            <MetaData title={'Confirm Order'} />
            <CheckoutSteps shipping confirmOrder />
            
            <Container maxWidth="xl" sx={{ 
                mt: { xs: 12, md: 15 }, 
                mb: 6, 
                px: { xs: 2, sm: 3, md: 4 },
                background: 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                minHeight: '100vh',
                py: 4
            }}>
                <Grid container spacing={3} justifyContent="center">
                    <Grid item xs={12} xl={10}>
                        <Grid container spacing={3}>
                            {/* Left Column - Order Details */}
                            <Grid item xs={12} lg={7} xl={8}>
                                {/* Shipping Information */}
                                <Card sx={{ 
                                    bgcolor: '#ffffff',
                                    border: '1px solid #DEE2E6',
                                    mb: 3,
                                    boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                    borderRadius: '14px',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: '0 8px 24px rgba(73, 80, 87, 0.15)',
                                        transform: 'translateY(-2px)'
                                    }
                                }}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box display="flex" alignItems="center" mb={2.5}>
                                            <LocalShipping sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                            <Typography variant="h6" sx={{ color: '#212529', fontWeight: 700 }}>
                                                📍 Shipping Information
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                        {user && (
                                            <>
                                                <Box mb={2}>
                                                    <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                        Name
                                                    </Typography>
                                                    <Typography sx={{ color: '#212529', fontWeight: 700, fontSize: '1rem' }}>
                                                        {getUserFullName()}
                                                    </Typography>
                                                </Box>

                                                <Box mb={2}>
                                                    <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                        Email
                                                    </Typography>
                                                    <Typography sx={{ color: '#212529', fontWeight: 600, fontSize: '0.95rem' }}>
                                                        {user.email}
                                                    </Typography>
                                                </Box>
                                            </>
                                        )}

                                        <Box mb={2}>
                                            <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                Phone
                                            </Typography>
                                            <Typography sx={{ color: '#212529', fontWeight: 600, fontSize: '0.95rem' }}>
                                                {shippingInfo.phoneNo}
                                            </Typography>
                                        </Box>

                                        <Box>
                                            <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                Address
                                            </Typography>
                                            <Typography sx={{ color: '#212529', fontWeight: 600, fontSize: '0.95rem' }}>
                                                {`${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.postalCode}, ${shippingInfo.country}`}
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Order Items */}
                                <Card sx={{ 
                                    bgcolor: '#ffffff',
                                    border: '1px solid #DEE2E6',
                                    boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                    borderRadius: '14px',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        boxShadow: '0 8px 24px rgba(73, 80, 87, 0.15)',
                                        transform: 'translateY(-2px)'
                                    }
                                }}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box display="flex" alignItems="center" mb={3}>
                                            <ShoppingCart sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                            <Typography variant="h6" sx={{ color: '#212529', fontWeight: 700 }}>
                                                🛒 Order Items
                                            </Typography>
                                            <Chip 
                                                label={cartItems.length}
                                                size="small"
                                                sx={{ 
                                                    ml: 2,
                                                    bgcolor: '#495057',
                                                    color: '#fff',
                                                    fontWeight: 700
                                                }}
                                            />
                                        </Box>

                                        <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                        <Box>
                                            {cartItems.map((item, index) => (
                                                <Paper
                                                    key={item.product}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        p: 2,
                                                        mb: 2,
                                                        bgcolor: index % 2 === 0 ? '#F8F9FA' : '#FFFFFF',
                                                        backgroundImage: 'none',
                                                        gap: 2,
                                                        border: '1px solid #DEE2E6',
                                                        borderRadius: '10px',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            backgroundColor: '#F9F9F9',
                                                            borderColor: '#495057',
                                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.1)'
                                                        },
                                                        '&:last-child': { mb: 0 }
                                                    }}
                                                >
                                                    <Avatar
                                                        src={item.image}
                                                        alt={item.name}
                                                        variant="rounded"
                                                        sx={{ 
                                                            width: { xs: 60, sm: 80 }, 
                                                            height: { xs: 60, sm: 80 },
                                                            border: '2px solid #DEE2E6',
                                                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                                                        }}
                                                    />
                                                    
                                                    <Box flex={1} minWidth={0}>
                                                        <Typography
                                                            component={Link}
                                                            to={`/product/${item.product}`}
                                                            sx={{
                                                                color: '#212529',
                                                                fontSize: '15px',
                                                                fontWeight: 700,
                                                                textDecoration: 'none',
                                                                display: 'block',
                                                                mb: 1,
                                                                transition: 'color 0.3s ease',
                                                                '&:hover': {
                                                                    color: '#495057'
                                                                }
                                                            }}
                                                        >
                                                            {item.name}
                                                        </Typography>
                                                        
                                                        <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 600 }}>
                                                            {item.quantity} × ₱{item.price.toFixed(2)}
                                                        </Typography>
                                                    </Box>

                                                    <Typography
                                                        sx={{
                                                            color: '#495057',
                                                            fontSize: '18px',
                                                            fontWeight: 800,
                                                            whiteSpace: 'nowrap'
                                                        }}
                                                    >
                                                        ₱{(item.quantity * item.price).toFixed(2)}
                                                    </Typography>
                                                </Paper>
                                            ))}
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Right Column - Order Summary */}
                            <Grid item xs={12} lg={5} xl={4}>
                                <Box sx={{ position: { lg: 'sticky' }, top: { lg: 100 } }}>
                                    {/* Order Summary Card */}
                                    <Card sx={{ 
                                        bgcolor: '#ffffff',
                                        border: '1px solid #DEE2E6',
                                        mb: 3,
                                        boxShadow: '0 4px 16px rgba(73, 80, 87, 0.12)',
                                        borderRadius: '14px'
                                    }}>
                                        <CardContent sx={{ p: 3 }}>
                                            <Typography variant="h6" sx={{ 
                                                color: '#212529', 
                                                fontWeight: 800,
                                                mb: 2.5,
                                                fontSize: '1.25rem'
                                            }}>
                                                💳 Order Summary
                                            </Typography>

                                            <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                            {/* Price Breakdown */}
                                            <Box mb={2.5}>
                                                <Box display="flex" justifyContent="space-between" mb={2}>
                                                    <Typography sx={{ color: '#6C757D', fontWeight: 600 }}>
                                                        Subtotal:
                                                    </Typography>
                                                    <Typography sx={{ color: '#212529', fontWeight: 700 }}>
                                                        ₱{itemsPrice.toFixed(2)}
                                                    </Typography>
                                                </Box>

                                                <Box display="flex" justifyContent="space-between" mb={2}>
                                                    <Typography sx={{ color: '#6C757D', fontWeight: 600 }}>
                                                        Shipping:
                                                    </Typography>
                                                    <Typography sx={{ 
                                                        color: shippingPrice === 0 ? '#28a745' : '#212529',
                                                        fontWeight: 700
                                                    }}>
                                                        {shippingPrice === 0 ? '✓ FREE' : `₱${shippingPrice.toFixed(2)}`}
                                                    </Typography>
                                                </Box>

                                                {/* Free Shipping Alert */}
                                                {shippingPrice === 0 && (
                                                    <Alert 
                                                        icon={<CheckCircle />}
                                                        severity="success"
                                                        sx={{ 
                                                            mb: 2,
                                                            bgcolor: '#d4edda',
                                                            color: '#155724',
                                                            border: '1px solid #c3e6cb',
                                                            borderRadius: '8px',
                                                            '& .MuiAlert-icon': {
                                                                color: '#28a745'
                                                            }
                                                        }}
                                                    >
                                                        You've qualified for free shipping!
                                                    </Alert>
                                                )}

                                                {/* Almost Free Shipping Alert */}
                                                {shippingPrice > 0 && itemsPrice < 5000 && (
                                                    <Alert 
                                                        icon={<Info />}
                                                        severity="info"
                                                        sx={{ 
                                                            mb: 2,
                                                            bgcolor: '#d1ecf1',
                                                            color: '#0c5460',
                                                            border: '1px solid #bee5eb',
                                                            borderRadius: '8px',
                                                            '& .MuiAlert-icon': {
                                                                color: '#17a2b8'
                                                            }
                                                        }}
                                                    >
                                                        Add ₱{(5000 - itemsPrice).toFixed(2)} more for free shipping
                                                    </Alert>
                                                )}

                                                <Box display="flex" justifyContent="space-between">
                                                    <Typography sx={{ color: '#6C757D', fontWeight: 600 }}>
                                                        Tax (12% VAT):
                                                    </Typography>
                                                    <Typography sx={{ color: '#212529', fontWeight: 700 }}>
                                                        ₱{taxPrice}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Divider sx={{ borderColor: '#DEE2E6', mb: 2.5 }} />

                                            {/* Total */}
                                            <Box display="flex" justifyContent="space-between" mb={3}>
                                                <Typography variant="h6" sx={{ color: '#212529', fontWeight: 800 }}>
                                                    Total:
                                                </Typography>
                                                <Typography variant="h6" sx={{ 
                                                    color: '#495057', 
                                                    fontWeight: 800,
                                                    fontSize: '1.5rem'
                                                }}>
                                                    ₱{totalPrice}
                                                </Typography>
                                            </Box>

                                            {/* Buttons */}
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                startIcon={<Lock />}
                                                onClick={processToPayment}
                                                sx={{
                                                    background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                                    color: '#fff',
                                                    py: 1.5,
                                                    fontWeight: 700,
                                                    fontSize: '16px',
                                                    mb: 2,
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.5px',
                                                    boxShadow: '0 4px 12px rgba(73, 80, 87, 0.2)',
                                                    transition: 'all 0.3s ease',
                                                    borderRadius: '10px',
                                                    '&:hover': {
                                                        background: 'linear-gradient(135deg, #6C757D 0%, #495057 100%)',
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                                                    }
                                                }}
                                            >
                                                Proceed to Payment
                                            </Button>

                                            <Button
                                                fullWidth
                                                component={Link}
                                                to="/cart"
                                                variant="outlined"
                                                startIcon={<ArrowBack />}
                                                sx={{
                                                    borderColor: '#495057',
                                                    color: '#495057',
                                                    py: 1.5,
                                                    fontWeight: 700,
                                                    mb: 2,
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.3px',
                                                    borderRadius: '10px',
                                                    transition: 'all 0.3s ease',
                                                    '&:hover': {
                                                        borderColor: '#343A40',
                                                        bgcolor: 'rgba(73, 80, 87, 0.08)',
                                                        transform: 'translateY(-2px)'
                                                    }
                                                }}
                                            >
                                                Back to Cart
                                            </Button>

                                            {/* Security Badge */}
                                            <Box 
                                                display="flex" 
                                                alignItems="center" 
                                                justifyContent="center"
                                                gap={1}
                                                sx={{
                                                    color: '#6C757D',
                                                    fontSize: '14px',
                                                    fontWeight: 600
                                                }}
                                            >
                                                <Shield sx={{ fontSize: 18 }} />
                                                <Typography variant="body2">
                                                    Your information is secure
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>

                                    {/* Additional Info Card */}
                                    <Card sx={{ 
                                        bgcolor: '#ffffff',
                                        border: '1px solid #DEE2E6',
                                        boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                        borderRadius: '14px'
                                    }}>
                                        <CardContent sx={{ p: 3 }}>
                                            <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
                                                <LocalShippingOutlined sx={{ color: '#495057', fontSize: 24 }} />
                                                <Typography sx={{ color: '#212529', fontSize: '14px', fontWeight: 600 }}>
                                                    Estimated delivery: 3-5 business days
                                                </Typography>
                                            </Box>

                                            <Divider sx={{ my: 2, borderColor: '#DEE2E6' }} />

                                            <Box display="flex" alignItems="center" gap={1.5}>
                                                <Undo sx={{ color: '#495057', fontSize: 24 }} />
                                                <Typography sx={{ color: '#212529', fontSize: '14px', fontWeight: 600 }}>
                                                    30-day return policy
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Box>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </Container>
        </Fragment>
    )
}

export default ConfirmOrder

