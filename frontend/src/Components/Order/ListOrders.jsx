import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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
    Avatar,
    Paper,
    Divider,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Rating,
    TextField,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar
} from '@mui/material'
import {
    ShoppingBag,
    Visibility,
    ShoppingCart,
    LocationOn,
    CalendarToday,
    Inventory,
    LocalShipping,
    CheckCircle,
    Cancel,
    RateReview,
    Close,
    CloudUpload,
    Delete,
    RemoveRedEye
} from '@mui/icons-material'

const ListOrders = () => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [myOrdersList, setMyOrdersList] = useState([])
    const [myReviews, setMyReviews] = useState([])
    const [activeTab, setActiveTab] = useState(0)
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
    const [orderToCancel, setOrderToCancel] = useState(null)
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
    const [viewReviewDialogOpen, setViewReviewDialogOpen] = useState(false)
    const [selectedReview, setSelectedReview] = useState(null)
    const [reviewData, setReviewData] = useState({
        orderId: '',
        productId: '',
        productName: '',
        rating: 0,
        comment: '',
        images: []
    })
    const [imagePreview, setImagePreview] = useState([])

    const myOrders = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${import.meta.env.VITE_API}/orders/me`, config)
            setMyOrdersList(data.orders)
            setLoading(false)
        } catch (error) {
            setError(error.response?.data?.message || 'Failed to fetch orders')
            setLoading(false)
        }
    }

        const fetchMyReviews = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${import.meta.env.VITE_API}/reviews/me`, config)
            if (data.success) {
                setMyReviews(data.data)
            }
        } catch (error) {
            console.error('Error fetching reviews:', error)
        }
    }

    useEffect(() => {
        myOrders()
        fetchMyReviews()
        if (error) {
            toast.error(error, {
                position: 'bottom-right'
            })
        }
    }, [error])

    const hasReviewed = (productId, orderId) => {
        return myReviews.some(review => {
            // Handle null or missing references
            if (!review.product || !review.order) {
                return false;
            }
            
            const reviewProductId = review.product._id || review.product;
            const reviewOrderId = review.order._id || review.order;
            
            return reviewProductId === productId && reviewOrderId === orderId;
        });
    }

    const getProductReview = (productId, orderId) => {
        return myReviews.find(review => {
            // Handle null or missing references
            if (!review.product || !review.order) {
                return false;
            }
            
            const reviewProductId = review.product._id || review.product;
            const reviewOrderId = review.order._id || review.order;
            
            return reviewProductId === productId && reviewOrderId === orderId;
        });
    }

    const handleCancelOrder = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            await axios.put(
                `${import.meta.env.VITE_API}/order/cancel/${orderToCancel}`,
                {},
                config
            )
            toast.success('Order cancelled successfully', {
                position: 'bottom-right'
            })
            setCancelDialogOpen(false)
            setOrderToCancel(null)
            myOrders()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel order', {
                position: 'bottom-right'
            })
        }
    }

    const openReviewDialog = (orderId, productId, productName) => {
        setReviewData({
            orderId,
            productId,
            productName,
            rating: 0,
            comment: '',
            images: []
        })
        setImagePreview([])
        setReviewDialogOpen(true)
    }

    const openViewReviewDialog = (productId, orderId) => {
        const review = getProductReview(productId, orderId)
        if (review) {
            setSelectedReview(review)
            setViewReviewDialogOpen(true)
        }
    }

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files)

        if (files.length + reviewData.images.length > 5) {
            toast.error('Maximum 5 images allowed', {
                position: 'bottom-right'
            })
            return
        }

        const maxSize = 5 * 1024 * 1024
        const validFiles = []

        for (const file of files) {
            if (file.size > maxSize) {
                toast.error(`${file.name} is too large. Maximum size is 5MB`, {
                    position: 'bottom-right'
                })
                continue
            }
            validFiles.push(file)
        }

        if (validFiles.length === 0) return

        setReviewData(prev => ({
            ...prev,
            images: [...prev.images, ...validFiles]
        }))

        validFiles.forEach(file => {
            const reader = new FileReader()
            reader.onload = () => {
                if (reader.readyState === 2) {
                    setImagePreview(prev => [...prev, reader.result])
                }
            }
            reader.readAsDataURL(file)
        })
    }

    const removeImage = (index) => {
        setImagePreview(prev => prev.filter((_, i) => i !== index))
        setReviewData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }))
    }

    const submitReview = async () => {
        if (reviewData.rating === 0) {
            toast.error('Please select a rating', {
                position: 'bottom-right'
            })
            return
        }

        if (!reviewData.comment.trim()) {
            toast.error('Please write a comment', {
                position: 'bottom-right'
            })
            return
        }

        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'multipart/form-data'
                }
            }

            const formData = new FormData()
            formData.append('orderId', reviewData.orderId)
            formData.append('product', reviewData.productId)
            formData.append('rating', reviewData.rating)
            formData.append('comment', reviewData.comment)

            reviewData.images.forEach((file, index) => {
                formData.append('images', file)
            })

            await axios.post(
                `${import.meta.env.VITE_API}/review`,
                formData,
                config
            )

            toast.success('Review submitted successfully', {
                position: 'bottom-right'
            })
            setReviewDialogOpen(false)
            fetchMyReviews()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit review', {
                position: 'bottom-right'
            })
        }
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered':
                return 'success'
            case 'Processing':
                return 'warning'
            case 'Shipped':
                return 'info'
            case 'Cancelled':
                return 'error'
            default:
                return 'default'
        }
    }

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue)
    }

    const getFilteredOrders = () => {
        switch (activeTab) {
            case 0:
                return myOrdersList
            case 1:
                return myOrdersList.filter(order => order.orderStatus === 'Processing')
            case 2:
                return myOrdersList.filter(order => order.orderStatus === 'Shipped')
            case 3:
                return myOrdersList.filter(order => order.orderStatus === 'Delivered')
            case 4:
                return myOrdersList.filter(order => order.orderStatus === 'Cancelled')
            default:
                return myOrdersList
        }
    }

    const renderOrderCard = (order) => {
        const getBorderColor = (status) => {
            switch (status) {
                case 'Processing': return '#ffc107'
                case 'Shipped': return '#17a2b8'
                case 'Delivered': return '#28a745'
                case 'Cancelled': return '#495057'
                default: return '#6C757D'
            }
        }

        const borderColor = getBorderColor(order.orderStatus)

        return (
            <Card
                key={order._id}
                sx={{
                    bgcolor: '#ffffff',
                    border: '1px solid #DEE2E6',
                    borderLeft: `5px solid ${borderColor}`,
                    borderRadius: '14px',
                    mb: 3,
                    transition: 'all 0.3s ease',
                    boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                    '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 12px 32px rgba(73, 80, 87, 0.15)`,
                        borderColor: borderColor
                    }
                }}
            >
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={2} alignItems="center" mb={2.5}>
                        <Grid xs={12} sm={6} md={2.5}>
                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                                Order ID
                            </Typography>
                            <Typography sx={{ color: '#212529', fontSize: '15px', fontWeight: 700, mb: 0.5 }}>
                                #{order._id.substring(order._id.length - 8).toUpperCase()}
                            </Typography>
                            <Box display="flex" alignItems="center" gap={0.5}>
                                <CalendarToday sx={{ fontSize: 13, color: '#ADB5BD' }} />
                                <Typography variant="caption" sx={{ color: '#6C757D', fontSize: '0.8rem' }}>
                                    {formatDate(order.createdAt)}
                                </Typography>
                            </Box>
                        </Grid>

                        <Grid xs={6} sm={3} md={2}>
                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                                Items
                            </Typography>
                            <Typography sx={{ color: '#212529', fontSize: '18px', fontWeight: 700 }}>
                                {order.orderItems.length}
                            </Typography>
                        </Grid>

                        <Grid xs={6} sm={3} md={1.5}>
                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                                Total
                            </Typography>
                            <Typography sx={{ color: '#495057', fontSize: '18px', fontWeight: 800 }}>
                                ₱{order.totalPrice.toFixed(2)}
                            </Typography>
                        </Grid>

                        <Grid xs={12} sm={6} md={2.5}>
                            <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                                Status
                            </Typography>
                            <Chip
                                label={order.orderStatus}
                                color={getStatusColor(order.orderStatus)}
                                sx={{ fontWeight: 700, fontSize: '12px' }}
                            />
                            {order.deliveredAt && (
                                <Typography variant="caption" sx={{ color: '#28a745', display: 'block', mt: 0.75, fontWeight: 700, fontSize: '0.8rem' }}>
                                    ✓ {formatDate(order.deliveredAt)}
                                </Typography>
                            )}
                            {order.cancelledAt && (
                                <Typography variant="caption" sx={{ color: '#495057', display: 'block', mt: 0.75, fontWeight: 700, fontSize: '0.8rem' }}>
                                    ✕ {formatDate(order.cancelledAt)}
                                </Typography>
                            )}
                        </Grid>

                        <Grid xs={12} md={3} display="flex" gap={1} flexDirection={{ xs: 'row', md: 'column' }}>
                            <Button
                                component={Link}
                                to={`/order/${order._id}`}
                                variant="outlined"
                                startIcon={<Visibility />}
                                fullWidth
                                sx={{
                                    color: '#495057',
                                    borderColor: '#495057',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.3px',
                                    fontSize: '0.85rem',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        bgcolor: '#495057',
                                        color: '#fff',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 4px 12px rgba(73, 80, 87, 0.2)'
                                    }
                                }}
                            >
                                View
                            </Button>
                            {order.orderStatus === 'Processing' && (
                                <Button
                                    variant="outlined"
                                    startIcon={<Cancel />}
                                    fullWidth
                                    onClick={() => {
                                        setOrderToCancel(order._id)
                                        setCancelDialogOpen(true)
                                    }}
                                    sx={{
                                        color: '#DC3545',
                                        borderColor: '#DC3545',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.3px',
                                        fontSize: '0.85rem',
                                        transition: 'all 0.3s ease',
                                        '&:hover': {
                                            bgcolor: '#DC3545',
                                            color: '#fff',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)'
                                        }
                                    }}
                                >
                                    Cancel
                                </Button>
                            )}
                        </Grid>
                    </Grid>

                    <Divider sx={{ borderColor: '#DEE2E6', mb: 2.5, my: 2 }} />

                    <Box mb={2}>
                        <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                            📦 Order Items
                        </Typography>
                        {order.orderItems.map((item, idx) => (
                            <Paper
                                key={idx}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    p: 2,
                                    mb: 1.5,
                                    bgcolor: idx % 2 === 0 ? '#F8F9FA' : '#ffffff',
                                    border: '1px solid #DEE2E6',
                                    borderRadius: '10px',
                                    gap: 1.5,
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
                                    sx={{ width: 70, height: 70, border: '1px solid #DEE2E6', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Box flex={1} minWidth={0}>
                                    <Typography
                                        sx={{
                                            color: '#212529',
                                            fontSize: '15px',
                                            fontWeight: 700,
                                            mb: 0.5,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {item.name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#6C757D', fontWeight: 600 }}>
                                        Qty: {item.quantity} × ₱{item.price.toFixed(2)}
                                    </Typography>
                                </Box>
                                <Box display="flex" flexDirection="column" alignItems="flex-end" gap={1}>
                                    <Typography
                                        sx={{
                                            color: '#495057',
                                            fontSize: '16px',
                                            fontWeight: 800,
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        ₱{(item.quantity * item.price).toFixed(2)}
                                    </Typography>
                                    {order.orderStatus === 'Delivered' && (
                                        (() => {
                                            const reviewed = hasReviewed(item.product, order._id);
                                            return reviewed ? (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<RemoveRedEye />}
                                                    onClick={() => openViewReviewDialog(item.product, order._id)}
                                                    sx={{
                                                        color: '#17a2b8',
                                                        borderColor: '#17a2b8',
                                                        fontWeight: 700,
                                                        fontSize: '11px',
                                                        py: 0.5,
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': { 
                                                            bgcolor: '#17a2b8',
                                                            color: '#fff',
                                                            transform: 'translateY(-1px)',
                                                            boxShadow: '0 4px 12px rgba(23, 162, 184, 0.2)'
                                                        }
                                                    }}
                                                >
                                                    View Review
                                                </Button>
                                            ) : (
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    startIcon={<RateReview />}
                                                    onClick={() => openReviewDialog(order._id, item.product, item.name)}
                                                    sx={{
                                                        background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                                                        color: '#fff',
                                                        fontWeight: 700,
                                                        fontSize: '11px',
                                                        py: 0.5,
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': { 
                                                            transform: 'translateY(-1px)',
                                                            boxShadow: '0 4px 12px rgba(40, 167, 69, 0.3)'
                                                        }
                                                    }}
                                                >
                                                    Write Review
                                                </Button>
                                            );
                                        })()
                                    )}
                                </Box>
                            </Paper>
                        ))}
                    </Box>

                    <Box display="flex" alignItems="center" gap={1}>
                        <LocationOn sx={{ fontSize: 18, color: '#495057' }} />
                        <Typography variant="body2" sx={{ color: '#495057', fontWeight: 700 }}>
                            📍 {order.shippingInfo.city}, {order.shippingInfo.country}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        )
    }

    const processingCount = myOrdersList.filter(order => order.orderStatus === 'Processing').length
    const shippedCount = myOrdersList.filter(order => order.orderStatus === 'Shipped').length
    const deliveredCount = myOrdersList.filter(order => order.orderStatus === 'Delivered').length
    const cancelledCount = myOrdersList.filter(order => order.orderStatus === 'Cancelled').length
    const filteredOrders = getFilteredOrders()

    return (
        <>
            <MetaData title={'My Orders'} />

            <Container maxWidth="xl" sx={{ 
                mt: { xs: 12, md: 15 }, 
                mb: 6, 
                px: { xs: 2, sm: 3, md: 4 },
                background: 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                minHeight: '100vh',
                py: 4
            }}>
                <Box mb={4}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            <ShoppingBag sx={{ fontSize: 40, color: '#495057' }} />
                            <Typography variant="h4" sx={{ color: '#212529', fontWeight: 800 }}>
                                📦 My Orders
                            </Typography>
                        </Box>
                        <Button
                            component={Link}
                            to="/reviews/me"
                            variant="contained"
                            startIcon={<RateReview />}
                            sx={{
                                background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                color: '#fff',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.3px',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                                }
                            }}
                        >
                            My Reviews
                        </Button>
                    </Box>
                </Box>

                {loading ? (
                    <Loader />
                ) : (
                    <>
                        <Box sx={{ mb: 4 }}>
                            <Tabs
                                value={activeTab}
                                onChange={handleTabChange}
                                sx={{
                                    bgcolor: '#ffffff',
                                    borderRadius: '12px',
                                    border: '1px solid #DEE2E6',
                                    boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                    '& .MuiTabs-indicator': {
                                        bgcolor: '#495057',
                                        height: 4,
                                        borderRadius: '4px 4px 0 0'
                                    }
                                }}
                                variant="scrollable"
                                scrollButtons="auto"
                            >
                                <Tab
                                    icon={<ShoppingBag />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            All Orders
                                            <Chip
                                                label={myOrdersList.length}
                                                size="small"
                                                sx={{
                                                    bgcolor: activeTab === 0 ? '#495057' : '#DEE2E6',
                                                    color: activeTab === 0 ? '#fff' : '#212529',
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '11px'
                                                }}
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        color: '#6C757D',
                                        fontWeight: 700,
                                        '&.Mui-selected': { color: '#212529' },
                                        textTransform: 'none',
                                        fontSize: '15px'
                                    }}
                                />
                                <Tab
                                    icon={<Inventory />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Processing
                                            <Chip
                                                label={processingCount}
                                                size="small"
                                                sx={{
                                                    bgcolor: activeTab === 1 ? '#ffc107' : '#DEE2E6',
                                                    color: activeTab === 1 ? '#000' : '#212529',
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '11px'
                                                }}
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        color: '#6C757D',
                                        fontWeight: 700,
                                        '&.Mui-selected': { color: '#212529' },
                                        textTransform: 'none',
                                        fontSize: '15px'
                                    }}
                                />
                                <Tab
                                    icon={<LocalShipping />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Shipped
                                            <Chip
                                                label={shippedCount}
                                                size="small"
                                                sx={{
                                                    bgcolor: activeTab === 2 ? '#17a2b8' : '#DEE2E6',
                                                    color: activeTab === 2 ? '#fff' : '#212529',
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '11px'
                                                }}
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        color: '#6C757D',
                                        fontWeight: 700,
                                        '&.Mui-selected': { color: '#212529' },
                                        textTransform: 'none',
                                        fontSize: '15px'
                                    }}
                                />
                                <Tab
                                    icon={<CheckCircle />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Delivered
                                            <Chip
                                                label={deliveredCount}
                                                size="small"
                                                sx={{
                                                    bgcolor: activeTab === 3 ? '#28a745' : '#DEE2E6',
                                                    color: activeTab === 3 ? '#fff' : '#212529',
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '11px'
                                                }}
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        color: '#6C757D',
                                        fontWeight: 700,
                                        '&.Mui-selected': { color: '#212529' },
                                        textTransform: 'none',
                                        fontSize: '15px'
                                    }}
                                />
                                <Tab
                                    icon={<Cancel />}
                                    iconPosition="start"
                                    label={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            Cancelled
                                            <Chip
                                                label={cancelledCount}
                                                size="small"
                                                sx={{
                                                    bgcolor: activeTab === 4 ? '#6C757D' : '#DEE2E6',
                                                    color: activeTab === 4 ? '#fff' : '#212529',
                                                    fontWeight: 700,
                                                    height: 22,
                                                    fontSize: '11px'
                                                }}
                                            />
                                        </Box>
                                    }
                                    sx={{
                                        color: '#6C757D',
                                        fontWeight: 700,
                                        '&.Mui-selected': { color: '#212529' },
                                        textTransform: 'none',
                                        fontSize: '15px'
                                    }}
                                />
                            </Tabs>
                        </Box>

                        {myOrdersList.length === 0 ? (
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6',
                                borderRadius: '14px',
                                boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)'
                            }}>
                                <CardContent sx={{ textAlign: 'center', py: 8 }}>
                                    <ShoppingCart sx={{ fontSize: 80, color: '#ADB5BD', mb: 3 }} />
                                    <Typography variant="h5" sx={{ color: '#212529', mb: 2, fontWeight: 800 }}>
                                        No orders yet
                                    </Typography>
                                    <Typography sx={{ color: '#6C757D', mb: 4 }}>
                                        Start shopping to see your orders here!
                                    </Typography>
                                    <Button
                                        component={Link}
                                        to="/store"
                                        variant="contained"
                                        sx={{
                                            background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                            color: '#fff',
                                            px: 4,
                                            py: 1.5,
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.3px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                                            }
                                        }}
                                    >
                                        Browse Products
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : filteredOrders.length === 0 ? (
                            <Card sx={{ 
                                bgcolor: '#ffffff', 
                                border: '1px solid #DEE2E6',
                                borderRadius: '14px',
                                boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)'
                            }}>
                                <CardContent sx={{ textAlign: 'center', py: 8 }}>
                                    <ShoppingCart sx={{ fontSize: 80, color: '#ADB5BD', mb: 3 }} />
                                    <Typography variant="h5" sx={{ color: '#212529', mb: 2, fontWeight: 800 }}>
                                        No orders in this category
                                    </Typography>
                                    <Typography sx={{ color: '#6C757D' }}>
                                        You don't have any orders with this status yet.
                                    </Typography>
                                </CardContent>
                            </Card>
                        ) : (
                            <Box>
                                {filteredOrders.map((order) => renderOrderCard(order))}
                            </Box>
                        )}
                    </>
                )}
            </Container>

            {/* Cancel Order Dialog */}
            <Dialog
                open={cancelDialogOpen}
                onClose={() => setCancelDialogOpen(false)}
                PaperProps={{
                    sx: {
                        bgcolor: '#ffffff',
                        border: '1px solid #DEE2E6',
                        borderRadius: '14px',
                        minWidth: '400px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#212529', fontWeight: 700, fontSize: '1.1rem' }}>
                    ⚠️ Cancel Order
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ color: '#495057', fontWeight: 600 }}>
                        Are you sure you want to cancel this order? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2.5, gap: 1 }}>
                    <Button
                        onClick={() => setCancelDialogOpen(false)}
                        variant="outlined"
                        sx={{ 
                            color: '#6C757D',
                            borderColor: '#DEE2E6',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            '&:hover': {
                                borderColor: '#ADB5BD',
                                bgcolor: '#F8F9FA'
                            }
                        }}
                    >
                        No, Keep Order
                    </Button>
                    <Button
                        onClick={handleCancelOrder}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #DC3545 0%, #C82333 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.3px',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 20px rgba(220, 53, 69, 0.3)'
                            }
                        }}
                    >
                        Yes, Cancel Order
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Review Dialog */}
            <Dialog
                open={reviewDialogOpen}
                onClose={() => setReviewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: '#ffffff',
                        border: '1px solid #DEE2E6',
                        borderRadius: '14px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#212529', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '1.1rem' }}>
                    ⭐ Write a Review
                    <IconButton onClick={() => setReviewDialogOpen(false)} sx={{ color: '#ADB5BD' }}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <Box mb={3}>
                        <Typography sx={{ color: '#6C757D', mb: 1, fontWeight: 700 }}>
                            Product: <strong>{reviewData.productName}</strong>
                        </Typography>
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700 }}>Rating *</Typography>
                        <Rating
                            value={reviewData.rating}
                            onChange={(event, newValue) => {
                                setReviewData({ ...reviewData, rating: newValue })
                            }}
                            size="large"
                            sx={{
                                '& .MuiRating-iconFilled': {
                                    color: '#ffc107'
                                },
                                '& .MuiRating-iconEmpty': {
                                    color: '#DEE2E6'
                                }
                            }}
                        />
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700 }}>Review *</Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Share your thoughts about this product..."
                            value={reviewData.comment}
                            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    color: '#212529',
                                    backgroundColor: '#F8F9FA',
                                    '& fieldset': {
                                        borderColor: '#DEE2E6'
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#ADB5BD'
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#495057'
                                    }
                                },
                                '& .MuiOutlinedInput-input::placeholder': {
                                    color: '#ADB5BD',
                                    opacity: 1
                                }
                            }}
                        />
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700 }}>Photos (Optional - Max 5)</Typography>
                        <Button
                            variant="outlined"
                            component="label"
                            startIcon={<CloudUpload />}
                            disabled={reviewData.images.length >= 5}
                            sx={{
                                color: '#495057',
                                borderColor: '#DEE2E6',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.3px',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    borderColor: '#495057',
                                    backgroundColor: '#F8F9FA'
                                },
                                '&.Mui-disabled': {
                                    color: '#ADB5BD',
                                    borderColor: '#DEE2E6'
                                }
                            }}
                        >
                            Upload Images ({reviewData.images.length}/5)
                            <input
                                type="file"
                                hidden
                                accept="image/jpeg,image/jpg,image/png"
                                multiple
                                onChange={handleImageChange}
                                disabled={reviewData.images.length >= 5}
                            />
                        </Button>

                        {imagePreview.length > 0 && (
                            <ImageList cols={3} gap={8} sx={{ mt: 2 }}>
                                {imagePreview.map((img, index) => (
                                    <ImageListItem key={index} sx={{ borderRadius: '8px', overflow: 'hidden' }}>
                                        <img
                                            src={img}
                                            alt={`Preview ${index + 1}`}
                                            loading="lazy"
                                            style={{ height: 100, objectFit: 'cover' }}
                                        />
                                        <ImageListItemBar
                                            sx={{
                                                background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0) 100%)',
                                            }}
                                            position="top"
                                            actionIcon={
                                                <IconButton
                                                    sx={{ color: 'white' }}
                                                    onClick={() => removeImage(index)}
                                                >
                                                    <Delete />
                                                </IconButton>
                                            }
                                            actionPosition="right"
                                        />
                                    </ImageListItem>
                                ))}
                            </ImageList>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2.5, gap: 1 }}>
                    <Button
                        onClick={() => setReviewDialogOpen(false)}
                        variant="outlined"
                        sx={{ 
                            color: '#6C757D',
                            borderColor: '#DEE2E6',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            '&:hover': {
                                borderColor: '#ADB5BD',
                                bgcolor: '#F8F9FA'
                            }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={submitReview}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.3px',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 20px rgba(40, 167, 69, 0.3)'
                            }
                        }}
                    >
                        Submit Review
                    </Button>
                </DialogActions>
            </Dialog>

            {/* View Review Dialog */}
            <Dialog
                open={viewReviewDialogOpen}
                onClose={() => setViewReviewDialogOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: '#ffffff',
                        border: '1px solid #DEE2E6',
                        borderRadius: '14px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#212529', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '1.1rem' }}>
                    👁️ Your Review
                    <IconButton onClick={() => setViewReviewDialogOpen(false)} sx={{ color: '#ADB5BD' }}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {selectedReview && (
                        <>
                            <Box mb={3}>
                                <Typography sx={{ color: '#6C757D', mb: 1, fontSize: '14px', fontWeight: 700 }}>
                                    Product: <strong>{selectedReview.product?.name || 'Product'}</strong>
                                </Typography>
                                <Typography sx={{ color: '#ADB5BD', fontSize: '12px', fontWeight: 700 }}>
                                    Reviewed on {formatDate(selectedReview.createdAt)}
                                </Typography>
                            </Box>

                            <Box mb={3}>
                                <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700 }}>Your Rating</Typography>
                                <Rating
                                    value={selectedReview.rating}
                                    readOnly
                                    size="large"
                                    sx={{
                                        '& .MuiRating-iconFilled': {
                                            color: '#ffc107'
                                        },
                                        '& .MuiRating-iconEmpty': {
                                            color: '#DEE2E6'
                                        }
                                    }}
                                />
                            </Box>

                            <Box mb={3}>
                                <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700 }}>Your Review</Typography>
                                <Paper
                                    sx={{
                                        p: 2,
                                        bgcolor: '#F8F9FA',
                                        border: '1px solid #DEE2E6',
                                        borderRadius: '8px'
                                    }}
                                >
                                    <Typography sx={{ color: '#212529', whiteSpace: 'pre-wrap', fontWeight: 600 }}>
                                        {selectedReview.comment}
                                    </Typography>
                                </Paper>
                            </Box>

                            {selectedReview.images && selectedReview.images.length > 0 && (
                                <Box mb={3}>
                                    <Typography sx={{ color: '#212529', mb: 2, fontWeight: 700 }}>📸 Photos</Typography>
                                    <ImageList cols={3} gap={8}>
                                        {selectedReview.images.map((img, index) => (
                                            <ImageListItem key={index} sx={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #DEE2E6' }}>
                                                <img
                                                    src={img.url}
                                                    alt={`Review ${index + 1}`}
                                                    loading="lazy"
                                                    style={{ 
                                                        height: 100, 
                                                        objectFit: 'cover',
                                                        cursor: 'pointer',
                                                        transition: 'transform 0.3s ease'
                                                    }}
                                                    onClick={() => window.open(img.url, '_blank')}
                                                    onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                                                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                                                />
                                            </ImageListItem>
                                        ))}
                                    </ImageList>
                                </Box>
                            )}
                        </>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <Button
                        onClick={() => setViewReviewDialogOpen(false)}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.3px',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                            }
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default ListOrders

