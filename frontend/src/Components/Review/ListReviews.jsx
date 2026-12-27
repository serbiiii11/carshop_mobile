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
    Button,
    Chip,
    Avatar,
    Paper,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Rating,
    TextField,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar,
    Grid,
    Divider,
} from '@mui/material'

import {
    RateReview,
    Edit,
    Delete,
    Close,
    CloudUpload,
    ShoppingBag,
    CalendarToday,
    ChevronLeft,
    ChevronRight,
} from '@mui/icons-material'

const MyReviews = () => {
    const [loading, setLoading] = useState(true)
    const [reviews, setReviews] = useState([])
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedReview, setSelectedReview] = useState(null)
    const [editData, setEditData] = useState({
        rating: 0,
        comment: '',
        images: []
    })
    const [imagePreview, setImagePreview] = useState([])
    const [newImages, setNewImages] = useState([])
    const [carouselIndexes, setCarouselIndexes] = useState({})

    const fetchMyReviews = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }
            const { data } = await axios.get(`${import.meta.env.VITE_API}/reviews/me`, config)
            setReviews(data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch reviews', {
                position: 'bottom-right'
            })
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMyReviews()
    }, [])

    const openEditDialog = (review) => {
        setSelectedReview(review)
        setEditData({
            rating: review.rating,
            comment: review.comment,
            images: review.images || []
        })
        setImagePreview(review.images?.map(img => img.url) || [])
        setNewImages([])
        setEditDialogOpen(true)
    }

    const openDeleteDialog = (review) => {
        setSelectedReview(review)
        setDeleteDialogOpen(true)
    }

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files)
        
        const totalImages = imagePreview.length + files.length
        if (totalImages > 5) {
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

        setNewImages(prev => [...prev, ...validFiles])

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
        
        const existingImagesCount = editData.images.length
        if (index < existingImagesCount) {
            setEditData(prev => ({
                ...prev,
                images: prev.images.filter((_, i) => i !== index)
            }))
        } else {
            const newImageIndex = index - existingImagesCount
            setNewImages(prev => prev.filter((_, i) => i !== newImageIndex))
        }
    }

    const handleUpdateReview = async () => {
        if (editData.rating === 0) {
            toast.error('Please select a rating', {
                position: 'bottom-right'
            })
            return
        }

        if (!editData.comment.trim()) {
            toast.error('Please write a comment', {
                position: 'bottom-right'
            })
            return
        }

        try {
            const formData = new FormData()
            formData.append('rating', editData.rating)
            formData.append('comment', editData.comment)
            
            newImages.forEach(file => {
                formData.append('images', file)
            })

            if (editData.images.length > 0) {
                formData.append('keepExistingImages', 'true')
            }

            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'multipart/form-data'
                }
            }

            await axios.put(
                `${import.meta.env.VITE_API}/review/${selectedReview._id}`,
                formData,
                config
            )

            toast.success('Review updated successfully', {
                position: 'bottom-right'
            })
            setEditDialogOpen(false)
            fetchMyReviews()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update review', {
                position: 'bottom-right'
            })
        }
    }

    const handleDeleteReview = async () => {
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            }

            await axios.delete(
                `${import.meta.env.VITE_API}/review/${selectedReview._id}`,
                config
            )

            toast.success('Review deleted successfully', {
                position: 'bottom-right'
            })
            setDeleteDialogOpen(false)
            fetchMyReviews()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete review', {
                position: 'bottom-right'
            })
        }
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const handleCarouselNext = (reviewId, maxIndex) => {
        setCarouselIndexes(prev => ({
            ...prev,
            [reviewId]: Math.min((prev[reviewId] || 0) + 1, maxIndex)
        }))
    }

    const handleCarouselPrev = (reviewId) => {
        setCarouselIndexes(prev => ({
            ...prev,
            [reviewId]: Math.max((prev[reviewId] || 0) - 1, 0)
        }))
    }

    const getOrderId = (order) => {
        if (typeof order === 'string') return order
        if (order && order._id) return order._id
        return 'N/A'
    }

    return (
        <>
            <MetaData title={'My Reviews'} />
            
            <Container maxWidth="lg" sx={{ 
                mt: { xs: 12, md: 15 }, 
                mb: 6, 
                px: { xs: 2, sm: 3, md: 4 },
                background: 'linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%)',
                minHeight: '100vh',
                borderRadius: '0'
            }}>
                <Box mb={5}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Box display="flex" alignItems="center">
                            <RateReview sx={{ fontSize: 40, color: '#495057', mr: 2 }} />
                            <Typography variant="h4" sx={{ color: '#212529', fontWeight: 700, letterSpacing: '0.5px' }}>
                                📝 My Reviews
                            </Typography>
                        </Box>
                        <Chip 
                            label={`${reviews.length} ${reviews.length === 1 ? 'Review' : 'Reviews'}`}
                            sx={{ 
                                bgcolor: '#495057',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '14px',
                                height: '36px'
                            }} 
                        />
                    </Box>
                    <Typography sx={{ color: '#6C757D', fontSize: '15px' }}>
                        View and manage all your product reviews
                    </Typography>
                </Box>

                {loading ? (
                    <Loader />
                ) : reviews.length === 0 ? (
                    <Card sx={{ 
                        bgcolor: '#ffffff', 
                        border: '1px solid #DEE2E6',
                        borderRadius: '14px',
                        boxShadow: '0 4px 12px rgba(73, 80, 87, 0.1)'
                    }}>
                        <CardContent sx={{ textAlign: 'center', py: 8 }}>
                            <RateReview sx={{ fontSize: 80, color: '#DEE2E6', mb: 3 }} />
                            <Typography variant="h5" sx={{ color: '#212529', mb: 2, fontWeight: 700 }}>
                                No reviews yet
                            </Typography>
                            <Typography sx={{ color: '#6C757D', mb: 4 }}>
                                Purchase and receive products to start writing reviews
                            </Typography>
                            <Button
                                component={Link}
                                to="/orders/me"
                                variant="contained"
                                sx={{
                                    background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                    px: 4,
                                    py: 1.5,
                                    fontWeight: 700,
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                                    }
                                }}
                            >
                                View My Orders
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <Box>
                        {reviews.map((review) => {
                            const currentImageIndex = carouselIndexes[review._id] || 0
                            const hasImages = review.images && review.images.length > 0
                            const orderId = getOrderId(review.order)
                            
                            return (
                                <Card
                                    key={review._id}
                                    sx={{
                                        bgcolor: '#ffffff',
                                        border: '1px solid #DEE2E6',
                                        borderLeft: '5px solid #ffc107',
                                        borderRadius: '14px',
                                        mb: 3,
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                            borderColor: '#ffc107'
                                        }
                                    }}
                                >
                                    <CardContent sx={{ p: 3 }}>
                                        {/* Header Row */}
                                        <Grid container spacing={2} alignItems="center" mb={3}>
                                            <Grid xs={12} sm={6} md={2.5}>
                                                <Typography variant="caption" sx={{ color: '#6C757D', display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.75rem' }}>
                                                    Product
                                                </Typography>
                                                <Box display="flex" alignItems="center" gap={1.5}>
                                                    <Avatar
                                                        src={review.product?.images?.[0]?.url}
                                                        alt={review.product?.name}
                                                        variant="rounded"
                                                        sx={{ width: 50, height: 50, border: '1px solid #DEE2E6' }}
                                                    />
                                                    <Box flex={1} minWidth={0}>
                                                        <Typography sx={{ color: '#212529', fontSize: '13px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {review.product?.name}
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: '#6C757D' }}>
                                                            ₱{review.product?.price?.toFixed(2)}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Grid>

                                            <Grid xs={12} sm={6} md={7}>
                                                <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%">
                                                    <Typography sx={{ color: '#212529', fontSize: '14px', lineHeight: 1.6, textAlign: 'center', mb: 1.5 }}>
                                                        {review.comment}
                                                    </Typography>
                                                    <Box display="flex" alignItems="center" gap={2} flexWrap="wrap" justifyContent="center">
                                                        <Box display="flex" alignItems="center" gap={0.5}>
                                                            <Rating 
                                                                value={review.rating} 
                                                                readOnly 
                                                                size="small"
                                                                sx={{
                                                                    '& .MuiRating-iconFilled': {
                                                                        color: '#ffc107'
                                                                    }
                                                                }}
                                                            />
                                                        </Box>
                                                        <Divider orientation="vertical" flexItem sx={{ borderColor: '#DEE2E6' }} />
                                                        <Box display="flex" alignItems="center" gap={0.5}>
                                                            <CalendarToday sx={{ fontSize: 13, color: '#ADB5BD' }} />
                                                            <Typography variant="caption" sx={{ color: '#212529', fontSize: '0.85rem', fontWeight: 600 }}>
                                                                {formatDate(review.createdAt)}
                                                            </Typography>
                                                        </Box>
                                                        <Divider orientation="vertical" flexItem sx={{ borderColor: '#DEE2E6' }} />
                                                        <Typography sx={{ color: '#495057', fontSize: '12px', fontWeight: 700, fontFamily: 'monospace' }}>
                                                            #{orderId.substring(orderId.length - 8).toUpperCase()}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Grid>

                                            <Grid xs={12} md={2.5} display="flex" gap={1} flexDirection="column">
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<Edit />}
                                                    fullWidth
                                                    onClick={() => openEditDialog(review)}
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
                                                    Edit
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<Delete />}
                                                    fullWidth
                                                    onClick={() => openDeleteDialog(review)}
                                                    sx={{
                                                        color: '#dc3545',
                                                        borderColor: '#dc3545',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '0.3px',
                                                        fontSize: '0.85rem',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            bgcolor: '#dc3545',
                                                            color: '#fff',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)'
                                                        }
                                                    }}
                                                >
                                                    Delete
                                                </Button>
                                            </Grid>
                                        </Grid>

                                        {/* Review Images Carousel */}
                                        {hasImages && (
                                            <Box 
                                                sx={{ 
                                                    position: 'relative',
                                                    bgcolor: '#F8F9FA',
                                                    borderRadius: '10px',
                                                    overflow: 'hidden',
                                                    border: '1px solid #DEE2E6',
                                                    mt: 2
                                                }}
                                            >
                                                    <Box
                                                        component="img"
                                                        src={review.images[currentImageIndex].url}
                                                        alt={`Review image ${currentImageIndex + 1}`}
                                                        sx={{
                                                            width: '100%',
                                                            height: 200,
                                                            objectFit: 'cover'
                                                        }}
                                                    />
                                                    
                                                    {review.images.length > 1 && (
                                                        <>
                                                            {currentImageIndex > 0 && (
                                                                <IconButton
                                                                    onClick={() => handleCarouselPrev(review._id)}
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        left: 8,
                                                                        top: '50%',
                                                                        transform: 'translateY(-50%)',
                                                                        bgcolor: 'rgba(73, 80, 87, 0.8)',
                                                                        color: '#fff',
                                                                        transition: 'all 0.3s ease',
                                                                        '&:hover': {
                                                                            bgcolor: 'rgba(73, 80, 87, 0.95)',
                                                                            transform: 'translateY(-50%) scale(1.1)'
                                                                        }
                                                                    }}
                                                                >
                                                                    <ChevronLeft />
                                                                </IconButton>
                                                            )}
                                                            
                                                            {currentImageIndex < review.images.length - 1 && (
                                                                <IconButton
                                                                    onClick={() => handleCarouselNext(review._id, review.images.length - 1)}
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        right: 8,
                                                                        top: '50%',
                                                                        transform: 'translateY(-50%)',
                                                                        bgcolor: 'rgba(73, 80, 87, 0.8)',
                                                                        color: '#fff',
                                                                        transition: 'all 0.3s ease',
                                                                        '&:hover': {
                                                                            bgcolor: 'rgba(73, 80, 87, 0.95)',
                                                                            transform: 'translateY(-50%) scale(1.1)'
                                                                        }
                                                                    }}
                                                                >
                                                                    <ChevronRight />
                                                                </IconButton>
                                                            )}
                                                            
                                                            <Box
                                                                sx={{
                                                                    position: 'absolute',
                                                                    bottom: 8,
                                                                    right: 8,
                                                                    bgcolor: 'rgba(73, 80, 87, 0.85)',
                                                                    color: '#fff',
                                                                    px: 1.5,
                                                                    py: 0.5,
                                                                    borderRadius: '8px',
                                                                    fontSize: '12px',
                                                                    fontWeight: 700
                                                                }}
                                                            >
                                                                {currentImageIndex + 1} / {review.images.length}
                                                            </Box>
                                                        </>
                                                            )}
                                                </Box>
                                            )}
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </Box>
                )}
            </Container>

            {/* Edit Review Dialog */}
            <Dialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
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
                <DialogTitle sx={{ color: '#212529', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', letterSpacing: '0.3px' }}>
                    ✏️ Edit Review
                    <IconButton onClick={() => setEditDialogOpen(false)} sx={{ color: '#6C757D' }}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box mb={3}>
                        <Typography sx={{ color: '#6C757D', mb: 1, fontWeight: 700, fontSize: '12px', letterSpacing: '0.3px' }}>
                            PRODUCT
                        </Typography>
                        <Typography sx={{ color: '#212529', fontWeight: 600 }}>
                            {selectedReview?.product?.name}
                        </Typography>
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700, fontSize: '14px', letterSpacing: '0.3px' }}>Rating *</Typography>
                        <Rating
                            value={editData.rating}
                            onChange={(event, newValue) => {
                                setEditData({ ...editData, rating: newValue })
                            }}
                            size="large"
                            sx={{
                                '& .MuiRating-iconFilled': {
                                    color: '#ffc107'
                                }
                            }}
                        />
                    </Box>

                    <Box mb={3}>
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700, fontSize: '14px', letterSpacing: '0.3px' }}>Review *</Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Share your thoughts about this product..."
                            value={editData.comment}
                            onChange={(e) => setEditData({ ...editData, comment: e.target.value })}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    color: '#212529',
                                    backgroundColor: '#F8F9FA',
                                    '& fieldset': {
                                        borderColor: '#DEE2E6'
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#BEE3F8'
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#495057',
                                        boxShadow: '0 0 0 3px rgba(73, 80, 87, 0.1)'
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
                        <Typography sx={{ color: '#212529', mb: 1, fontWeight: 700, fontSize: '14px', letterSpacing: '0.3px' }}>Photos (Optional - Max 5)</Typography>
                        <Button
                            variant="outlined"
                            component="label"
                            startIcon={<CloudUpload />}
                            disabled={imagePreview.length >= 5}
                            sx={{
                                color: '#495057',
                                borderColor: '#DEE2E6',
                                fontWeight: 700,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    borderColor: '#495057',
                                    bgcolor: '#F8F9FA'
                                },
                                '&.Mui-disabled': {
                                    color: '#ADB5BD',
                                    borderColor: '#DEE2E6'
                                }
                            }}
                        >
                            Upload Images ({imagePreview.length}/5)
                            <input
                                type="file"
                                hidden
                                accept="image/jpeg,image/jpg,image/png"
                                multiple
                                onChange={handleImageChange}
                                disabled={imagePreview.length >= 5}
                            />
                        </Button>

                        {imagePreview.length > 0 && (
                            <ImageList cols={3} gap={8} sx={{ mt: 2 }}>
                                {imagePreview.map((img, index) => (
                                    <ImageListItem key={index}>
                                        <img
                                            src={img}
                                            alt={`Preview ${index + 1}`}
                                            loading="lazy"
                                            style={{ height: 100, objectFit: 'cover', borderRadius: '8px' }}
                                        />
                                        <ImageListItemBar
                                            sx={{
                                                background: 'linear-gradient(to bottom, rgba(73, 80, 87, 0.7) 0%, rgba(73, 80, 87, 0.3) 70%, rgba(73, 80, 87, 0) 100%)',
                                                borderRadius: '8px'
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
                <DialogActions sx={{ p: 3, borderTop: '1px solid #DEE2E6' }}>
                    <Button
                        onClick={() => setEditDialogOpen(false)}
                        sx={{ color: '#6C757D', fontWeight: 700 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpdateReview}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #28a745 0%, #218838 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 20px rgba(40, 167, 69, 0.3)'
                            }
                        }}
                    >
                        Update Review
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                PaperProps={{
                    sx: {
                        bgcolor: '#ffffff',
                        border: '1px solid #DEE2E6',
                        borderRadius: '14px',
                        minWidth: '400px'
                    }
                }}
            >
                <DialogTitle sx={{ color: '#212529', fontWeight: 700, letterSpacing: '0.3px' }}>
                    🗑️ Delete Review
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ color: '#6C757D', mb: 2 }}>
                        Are you sure you want to delete this review? This action cannot be undone.
                    </Typography>
                    {selectedReview && (
                        <Paper sx={{ p: 2, bgcolor: '#F8F9FA', border: '1px solid #DEE2E6', borderRadius: '10px' }}>
                            <Typography sx={{ color: '#212529', fontSize: '14px', fontWeight: 700, mb: 1 }}>
                                {selectedReview.product?.name}
                            </Typography>
                            <Rating value={selectedReview.rating} readOnly size="small" sx={{ mb: 1 }} />
                            <Typography sx={{ color: '#6C757D', fontSize: '13px', mt: 1 }}>
                                {selectedReview.comment?.substring(0, 100)}...
                            </Typography>
                        </Paper>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3, borderTop: '1px solid #DEE2E6' }}>
                    <Button
                        onClick={() => setDeleteDialogOpen(false)}
                        sx={{ color: '#6C757D', fontWeight: 700 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteReview}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 20px rgba(73, 80, 87, 0.3)'
                            }
                        }}
                    >
                        Delete Review
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default MyReviews


