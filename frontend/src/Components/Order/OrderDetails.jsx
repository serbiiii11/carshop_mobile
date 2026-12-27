import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import axios from 'axios'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { getToken } from '../Utils/helpers'
import {
    Box,
    Container,
    Card,
    CardContent,
    Typography,
    Grid,
    Button,
    Chip,
    Divider,
    Avatar,
    Paper
} from '@mui/material'
import {
    ArrowBack,
    ShoppingCart,
    CreditCard,
    LocalShipping,
    Receipt,
    CheckCircle,
    Cancel,
    Phone,
    LocationOn
} from '@mui/icons-material'

const OrderDetails = () => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [order, setOrder] = useState({})

    const { shippingInfo, orderItems, paymentInfo, user, totalPrice, orderStatus } = order
    let { id } = useParams()

    const getOrderDetails = async (id) => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }

            const { data } = await axios.get(`${import.meta.env.VITE_API}/order/${id}`, config)
            setOrder(data.order)
            setLoading(false)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch order details')
            setLoading(false)
        }
    }

    useEffect(() => {
        getOrderDetails(id)

        if (error) {
            toast.error(error, {
                position: 'bottom-right'
            })
        }
    }, [error, id])

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const getStatusColor = (status) => {
        switch(status) {
            case 'Delivered':
                return 'success'
            case 'Processing':
                return 'warning'
            case 'Shipped':
                return 'info'
            default:
                return 'default'
        }
    }

    const isPaid = paymentInfo && paymentInfo.status === 'succeeded'

    return (
        <>
            <MetaData title={'Order Details'} />

            {loading ? (
                <Loader />
            ) : (
                <Container maxWidth="xl" sx={{ 
                    mt: { xs: 12, md: 15 }, 
                    mb: 6, 
                    px: { xs: 2, sm: 3, md: 4 },
                    background: 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                    minHeight: '100vh',
                    py: 4
                }}>
                    {/* Header Section */}
                    <Box mb={4}>
                        <Button
                            component={Link}
                            to="/orders/me"
                            startIcon={<ArrowBack />}
                            sx={{
                                color: '#495057',
                                borderColor: '#495057',
                                mb: 3,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.3px',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    bgcolor: '#495057',
                                    color: '#fff',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 4px 12px rgba(73, 80, 87, 0.2)'
                                }
                            }}
                            variant="outlined"
                        >
                            Back to Orders
                        </Button>
                        
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
                            <Box>
                                <Typography variant="h4" sx={{ color: '#212529', fontWeight: 800, mb: 1 }}>
                                    📦 Order Details
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#6C757D', mb: 0.5, fontWeight: 700 }}>
                                    Order ID: #{order._id}
                                </Typography>
                                {order.createdAt && (
                                    <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', fontWeight: 700 }}>
                                        Placed on: {formatDate(order.createdAt)}
                                    </Typography>
                                )}
                            </Box>
                            
                            <Chip
                                label={orderStatus}
                                color={getStatusColor(orderStatus)}
                                sx={{
                                    fontWeight: 700,
                                    fontSize: '14px',
                                    height: '40px',
                                    px: 3
                                }}
                            />
                        </Box>
                    </Box>

                    <Grid container spacing={3}>
                        {/* Left Column - Order Items */}
                        <Grid item xs={12} lg={8}>
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6', 
                                borderRadius: '14px',
                                boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)'
                                }
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box display="flex" alignItems="center" mb={3}>
                                        <ShoppingCart sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                        <Typography variant="h5" sx={{ color: '#212529', fontWeight: 800 }}>
                                            🛒 Order Items ({orderItems && orderItems.length})
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                    {orderItems && orderItems.map((item, idx) => (
                                        <Paper
                                            key={item.product}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                p: 2.5,
                                                mb: 2,
                                                bgcolor: idx % 2 === 0 ? '#F8F9FA' : '#ffffff',
                                                border: '1px solid #DEE2E6',
                                                borderRadius: '10px',
                                                gap: 2,
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    borderColor: '#495057',
                                                    boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)',
                                                    backgroundColor: '#F9F9F9'
                                                }
                                            }}
                                        >
                                            <Avatar
                                                src={item.image}
                                                alt={item.name}
                                                variant="rounded"
                                                sx={{ width: 90, height: 90, border: '1px solid #DEE2E6', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)', flexShrink: 0 }}
                                            />
                                            
                                            <Box flex={1} minWidth={0}>
                                                <Typography
                                                    component={Link}
                                                    to={`/product/${item.product}`}
                                                    sx={{
                                                        color: '#212529',
                                                        fontSize: '16px',
                                                        fontWeight: 700,
                                                        textDecoration: 'none',
                                                        display: 'block',
                                                        mb: 0.5,
                                                        transition: 'color 0.3s ease',
                                                        '&:hover': {
                                                            color: '#495057'
                                                        }
                                                    }}
                                                >
                                                    {item.name}
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: '#6C757D', fontWeight: 600 }}>
                                                    Qty: {item.quantity} × ₱{item.price.toFixed(2)}
                                                </Typography>
                                            </Box>
                                            
                                            <Typography
                                                sx={{
                                                    fontSize: '18px',
                                                    fontWeight: 800,
                                                    color: '#495057',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                ₱{(item.quantity * item.price).toFixed(2)}
                                            </Typography>
                                        </Paper>
                                    ))}

                                    <Divider sx={{ my: 2.5, borderColor: '#DEE2E6' }} />

                                    <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="#F8F9FA" p={2.5} borderRadius="10px">
                                        <Typography variant="h6" sx={{ color: '#212529', fontWeight: 800 }}>
                                            Total Amount:
                                        </Typography>
                                        <Typography variant="h5" sx={{ color: '#495057', fontWeight: 800, fontSize: '1.75rem' }}>
                                            ₱{totalPrice && totalPrice.toFixed(2)}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Right Column - Details */}
                        <Grid item xs={12} lg={4}>
                            {/* Payment Status Card */}
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6', 
                                borderRadius: '14px',
                                boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)',
                                mb: 3,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)'
                                }
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box display="flex" alignItems="center" mb={2.5}>
                                        <CreditCard sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                        <Typography variant="h6" sx={{ color: '#212529', fontWeight: 800, fontSize: '18px' }}>
                                            💳 Payment Status
                                        </Typography>
                                    </Box>
                                    
                                    <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                    <Paper
                                        sx={{
                                            p: 2.5,
                                            bgcolor: isPaid ? '#d4edda' : '#f8d7da',
                                            border: `2px solid ${isPaid ? '#28a745' : '#f5c6cb'}`,
                                            textAlign: 'center',
                                            borderRadius: '10px'
                                        }}
                                    >
                                        <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                                            {isPaid ? (
                                                <>
                                                    <CheckCircle sx={{ color: '#28a745', fontSize: 28 }} />
                                                    <Typography sx={{ fontWeight: 800, color: '#155724', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        PAID ✓
                                                    </Typography>
                                                </>
                                            ) : (
                                                <>
                                                    <Cancel sx={{ color: '#DC3545', fontSize: 28 }} />
                                                    <Typography sx={{ fontWeight: 800, color: '#721c24', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        NOT PAID ✕
                                                    </Typography>
                                                </>
                                            )}
                                        </Box>
                                    </Paper>

                                    {paymentInfo && paymentInfo.id && (
                                        <Box mt={2.5} p={2} bgcolor="#F8F9FA" border="1px solid #DEE2E6" borderRadius={1}>
                                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 1, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.75rem' }}>
                                                Payment ID
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#212529', wordBreak: 'break-all', fontSize: '13px', lineHeight: 1.6, fontWeight: 600 }}>
                                                {paymentInfo.id}
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Shipping Info Card */}
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6', 
                                borderRadius: '14px',
                                boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)',
                                mb: 3,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)'
                                }
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box display="flex" alignItems="center" mb={2.5}>
                                        <LocalShipping sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                        <Typography variant="h6" sx={{ color: '#212529', fontWeight: 800, fontSize: '18px' }}>
                                            📦 Shipping Details
                                        </Typography>
                                    </Box>
                                    
                                    <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                    {user && (
                                        <Box mb={2.5} p={2} bgcolor="#F8F9FA" border="1px solid #DEE2E6" borderRadius="8px">
                                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.75, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                                                NAME
                                            </Typography>
                                            <Typography sx={{ color: '#212529', fontWeight: 700, fontSize: '15px' }}>
                                                {user.name}
                                            </Typography>
                                        </Box>
                                    )}
                                    
                                    {shippingInfo && shippingInfo.phoneNo && (
                                        <Box mb={2.5} p={2} bgcolor="#F8F9FA" border="1px solid #DEE2E6" borderRadius="8px">
                                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.75, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                                                PHONE
                                            </Typography>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Phone sx={{ color: '#495057', fontSize: 20 }} />
                                                <Typography sx={{ color: '#212529', fontSize: '15px', fontWeight: 700 }}>
                                                    {shippingInfo.phoneNo}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}
                                    
                                    {shippingInfo && (
                                        <Box mb={order.deliveredAt ? 2.5 : 0} p={2} bgcolor="#F8F9FA" border="1px solid #DEE2E6" borderRadius="8px">
                                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.75, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                                                ADDRESS
                                            </Typography>
                                            <Box display="flex" alignItems="flex-start" gap={1}>
                                                <LocationOn sx={{ color: '#495057', fontSize: 20, flexShrink: 0 }} />
                                                <Typography sx={{ color: '#212529', lineHeight: 1.6, fontSize: '14px', fontWeight: 700 }}>
                                                    {shippingInfo.address}<br />
                                                    {shippingInfo.city}, {shippingInfo.postalCode}<br />
                                                    {shippingInfo.country}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    )}

                                    {order.deliveredAt && (
                                        <>
                                            <Divider sx={{ my: 2.5, borderColor: '#DEE2E6' }} />
                                            <Box p={2} bgcolor="#d4edda" border="1px solid #c3e6cb" borderRadius="8px">
                                                <Typography variant="caption" sx={{ color: '#155724', display: 'block', mb: 0.75, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 0.5 }}>
                                                    DELIVERED ON
                                                </Typography>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <CheckCircle sx={{ color: '#28a745', fontSize: 20 }} />
                                                    <Typography sx={{ color: '#155724', fontWeight: 700, fontSize: '14px' }}>
                                                        {formatDate(order.deliveredAt)}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Order Summary Card */}
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6', 
                                borderRadius: '14px',
                                boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)'
                                }
                            }}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box display="flex" alignItems="center" mb={2.5}>
                                        <Receipt sx={{ color: '#495057', mr: 1.5, fontSize: 28 }} />
                                        <Typography variant="h6" sx={{ color: '#212529', fontWeight: 800, fontSize: '18px' }}>
                                            📋 Order Summary
                                        </Typography>
                                    </Box>
                                    
                                    <Divider sx={{ mb: 2.5, borderColor: '#DEE2E6' }} />

                                    <Box bgcolor="#F8F9FA" p={2.5} borderRadius="10px" border="1px solid #DEE2E6">
                                        {order.itemsPrice && (
                                            <Box display="flex" justifyContent="space-between" mb={2}>
                                                <Typography sx={{ color: '#6C757D', fontSize: '15px', fontWeight: 700 }}>Subtotal:</Typography>
                                                <Typography sx={{ color: '#212529', fontSize: '15px', fontWeight: 700 }}>
                                                    ₱{order.itemsPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        {order.shippingPrice !== undefined && (
                                            <Box display="flex" justifyContent="space-between" mb={2}>
                                                <Typography sx={{ color: '#6C757D', fontSize: '15px', fontWeight: 700 }}>Shipping:</Typography>
                                                <Typography sx={{ color: '#212529', fontSize: '15px', fontWeight: 700 }}>
                                                    ₱{order.shippingPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        {order.taxPrice && (
                                            <Box display="flex" justifyContent="space-between" mb={2}>
                                                <Typography sx={{ color: '#6C757D', fontSize: '15px', fontWeight: 700 }}>Tax (12%):</Typography>
                                                <Typography sx={{ color: '#212529', fontSize: '15px', fontWeight: 700 }}>
                                                    ₱{order.taxPrice.toFixed(2)}
                                                </Typography>
                                            </Box>
                                        )}
                                        
                                        <Divider sx={{ my: 2, borderColor: '#DEE2E6' }} />
                                        
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            <Typography sx={{ color: '#212529', fontWeight: 800, fontSize: '16px', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                                                Total:
                                            </Typography>
                                            <Typography sx={{ color: '#495057', fontWeight: 800, fontSize: '22px' }}>
                                                ₱{totalPrice && totalPrice.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Container>
            )}
        </>
    )
}

export default OrderDetails


