import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import MetaData from '../Layout/MetaData'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import { getUser } from '../Utils/helpers';
import ImageGallery from './ImageGallery';
import Rating from '@mui/material/Rating';

const ProductDetails = ({ addItemToCart, cartItems, loggedUser: user }) => {
    const loggedUser = user || getUser();
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [quantity, setQuantity] = useState(1)
    const [selectedImage, setSelectedImage] = useState(0)
    const [activeTab, setActiveTab] = useState('description')
    const [galleryImages, setGalleryImages] = useState(null)
    const [galleryStartIndex, setGalleryStartIndex] = useState(0)
    const [reviews, setReviews] = useState([])
    const [loadingReviews, setLoadingReviews] = useState(false)
    const [ratingCounts, setRatingCounts] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })

    const openImageGallery = (images, startIndex) => {
        setGalleryImages(images);
        setGalleryStartIndex(startIndex);
    };

    const closeImageGallery = () => {
        setGalleryImages(null);
    };

    let { id } = useParams()
    let navigate = useNavigate()

    const increaseQty = () => {
        if (quantity >= product.stock) return;
        setQuantity(quantity + 1)
    }

    const decreaseQty = () => {
        if (quantity <= 1) return;
        setQuantity(quantity - 1)
    }

    const fetchReviews = async (productId) => {
        setLoadingReviews(true)
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/review?product=${productId}`)
            if (data.success && data.data) {
                setReviews(data.data)
                
                const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
                data.data.forEach(review => {
                    if (review.rating) {
                        counts[Math.floor(review.rating)]++
                    }
                })
                setRatingCounts(counts)
            }
        } catch (err) {
            console.error('Error fetching reviews:', err)
            toast.error('Failed to load reviews')
        } finally {
            setLoadingReviews(false)
        }
    }

    const getProductDetails = async (id) => {
        setLoading(true)
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/getproduct/${id}`)
            setProduct(data.data)
            setError('')
            await fetchReviews(id);
        } catch (err) {
            console.error('Error fetching product:', err)
            setError('Product not found or server error')
            toast.error('Failed to load product details')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getProductDetails(id)
    }, [id])

    const addToCart = async () => {
        if (!loggedUser) {
            toast.error('Please login to add items to cart');
            navigate('/login');
            return;
        }
        
        if (!product) {
            toast.error('Product information not available');
            return;
        }
        
        try {
            if (addItemToCart) {
                await addItemToCart(id, quantity);
            } else {
                const cartItem = {
                    product: id, 
                    name: product.name,
                    price: product.price,
                    image: product.images && product.images[0] ? product.images[0].url : '/images/default_product.png',
                    stock: product.stock,
                    quantity: quantity
                };
                
                const existingCart = JSON.parse(localStorage.getItem('cartItems') || '[]');
                const existingItemIndex = existingCart.findIndex(item => item.product === id);
                
                if (existingItemIndex > -1) {
                    existingCart[existingItemIndex].quantity = quantity;
                } else {
                    existingCart.push(cartItem);
                }
                
                localStorage.setItem('cartItems', JSON.stringify(existingCart));
            }
            
            toast.success('Item added to cart');
            navigate('/cart');
        } catch (error) {
            console.error('Error adding to cart:', error);
            toast.error('Failed to add item to cart');
        }
    }

    if (loggedUser && cartItems) {
        localStorage.setItem('cartItems', JSON.stringify(cartItems))
    }

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.spinner}></div>
            </div>
        )
    }

    if (error || !product) {
        return (
            <div style={styles.container}>
                <div style={styles.errorAlert}>
                    {error || 'Product not found'}
                </div>
            </div>
        )
    }

    const productImages = product.images && product.images.length > 0
        ? product.images
        : [{ url: '/images/default_product.png', public_id: 'default' }]

    return (
        <>
            <MetaData title={product.name} />
            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .hover-lift:hover {
                    transform: translateY(-2px);
                }
            `}</style>
            
            <div style={styles.pageWrapper}>
                {/* Breadcrumb Navigation */}
                <nav style={styles.breadcrumbNav}>
                    <div style={styles.breadcrumbContainer}>
                        <span style={styles.breadcrumbLink}>Home</span>
                        <span style={styles.breadcrumbSep}>›</span>
                        <span style={styles.breadcrumbLink}>{product.category?.name || 'Products'}</span>
                        <span style={styles.breadcrumbSep}>›</span>
                        <span style={styles.breadcrumbCurrent}>{product.name}</span>
                    </div>
                </nav>

                <div style={styles.mainContainer}>
                    {/* Product Showcase Section */}
                    <div style={styles.productCard}>
                        <div style={styles.showcaseGrid}>
                            {/* Left Column - Images */}
                            <div style={styles.galleryColumn}>
                                {/* Main Image Display */}
                                <div style={styles.mainImageWrapper}>
                                    <img
                                        src={productImages[selectedImage]?.url || '/images/default_product.png'}
                                        alt={product.name}
                                        style={styles.heroImage}
                                        onClick={() => openImageGallery(productImages, selectedImage)}
                                    />
                                    {product.stock === 0 && (
                                        <div style={styles.stockBadge}>OUT OF STOCK</div>
                                    )}
                                    {product.stock > 0 && product.stock < 10 && (
                                        <div style={styles.limitedBadge}>ONLY {product.stock} LEFT</div>
                                    )}
                                </div>
                                
                                {/* Thumbnail Carousel */}
                                {productImages.length > 1 && (
                                    <div style={styles.thumbnailCarousel}>
                                        {productImages.map((image, index) => (
                                            <button
                                                key={image?.public_id || `thumb-${index}`}
                                                style={{
                                                    ...styles.thumbButton,
                                                    ...(selectedImage === index ? styles.thumbButtonActive : {})
                                                }}
                                                onClick={() => setSelectedImage(index)}
                                            >
                                                <img
                                                    src={image?.url || '/images/default_product.png'}
                                                    alt={`View ${index + 1}`}
                                                    style={styles.thumbImage}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Product Info */}
                            <div style={styles.infoColumn}>
                                {/* Category Tag */}
                                <span style={styles.categoryTag}>
                                    {product.category?.name || 'Uncategorized'}
                                </span>
                                
                                {/* Product Title */}
                                <h1 style={styles.productName}>{product.name}</h1>
                                
                                {/* Rating Display */}
                                <div style={styles.ratingDisplay}>
                                    <Rating
                                        value={product.ratings || 0}
                                        precision={0.5}
                                        readOnly
                                        size="small"
                                        sx={{
                                            '& .MuiRating-iconFilled': { color: '#495057' },
                                            '& .MuiRating-iconEmpty': { color: '#DEE2E6' },
                                        }}
                                    />
                                    <span style={styles.ratingScore}>
                                        {product.ratings ? product.ratings.toFixed(1) : '0.0'}
                                    </span>
                                    <span style={styles.ratingDivider}>|</span>
                                    <span style={styles.reviewLink}>
                                        {product.numOfReviews || 0} Reviews
                                    </span>
                                </div>

                                {/* Price Display */}
                                <div style={styles.pricingBlock}>
                                    <div style={styles.currentPrice}>₱{product.price.toLocaleString()}</div>
                                    {product.originalPrice && (
                                        <div style={styles.strikePrice}>₱{product.originalPrice.toLocaleString()}</div>
                                    )}
                                </div>

                                {/* Stock Indicator */}
                                <div style={styles.stockIndicator}>
                                    <span style={styles.stockText}>
                                        {product.stock > 0 
                                            ? `${product.stock} units in stock` 
                                            : 'Currently unavailable'}
                                    </span>
                                    <div style={styles.stockBar}>
                                        <div style={{
                                            ...styles.stockBarFill,
                                            width: `${Math.min((product.stock / 50) * 100, 100)}%`,
                                            backgroundColor: product.stock > 20 ? '#495057' : product.stock > 5 ? '#6C757D' : '#ADB5BD'
                                        }}></div>
                                    </div>
                                </div>

                                <div style={styles.separator}></div>

                                {/* Quantity Selector */}
                                <div style={styles.quantitySection}>
                                    <label style={styles.quantityLabel}>Quantity</label>
                                    <div style={styles.quantityWidget}>
                                        <button
                                            style={{
                                                ...styles.quantityBtn,
                                                ...(quantity <= 1 ? styles.quantityBtnInactive : {})
                                            }}
                                            onClick={decreaseQty}
                                            disabled={quantity <= 1}
                                        >
                                            −
                                        </button>
                                        <span style={styles.quantityValue}>{quantity}</span>
                                        <button
                                            style={{
                                                ...styles.quantityBtn,
                                                ...(quantity >= product.stock ? styles.quantityBtnInactive : {})
                                            }}
                                            onClick={increaseQty}
                                            disabled={quantity >= product.stock}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {/* Action Button */}
                                <button
                                    style={{
                                        ...styles.cartButton,
                                        ...(!loggedUser || product.stock === 0 ? styles.cartButtonInactive : {})
                                    }}
                                    className="hover-lift"
                                    disabled={!loggedUser || product.stock === 0}
                                    onClick={addToCart}
                                >
                                    {product.stock === 0
                                        ? 'OUT OF STOCK'
                                        : !loggedUser
                                            ? 'LOGIN TO PURCHASE'
                                            : 'ADD TO CART'
                                    }
                                </button>

                                {/* Features List */}
                                <div style={styles.featuresList}>
                                    <div style={styles.featureRow}>
                                        <span style={styles.featureIcon}>🚚</span>
                                        <div style={styles.featureContent}>
                                            <div style={styles.featureTitle}>Free Shipping</div>
                                            <div style={styles.featureSubtitle}>On orders over ₱1,000</div>
                                        </div>
                                    </div>
                                    <div style={styles.featureRow}>
                                        <span style={styles.featureIcon}>🔒</span>
                                        <div style={styles.featureContent}>
                                            <div style={styles.featureTitle}>Secure Payment</div>
                                            <div style={styles.featureSubtitle}>100% protected transactions</div>
                                        </div>
                                    </div>
                                    <div style={styles.featureRow}>
                                        <span style={styles.featureIcon}>↩️</span>
                                        <div style={styles.featureContent}>
                                            <div style={styles.featureTitle}>Easy Returns</div>
                                            <div style={styles.featureSubtitle}>30-day return policy</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={styles.dividerFull}></div>

                        {/* Product Details Tabs */}
                        <div style={styles.detailsSection}>
                            {/* Tab Navigation */}
                            <div style={styles.tabNav}>
                                <button
                                    style={{
                                        ...styles.tabButton,
                                        ...(activeTab === 'description' ? styles.tabButtonActive : {})
                                    }}
                                    onClick={() => setActiveTab('description')}
                                >
                                    Overview
                                </button>
                                <button
                                    style={{
                                        ...styles.tabButton,
                                        ...(activeTab === 'details' ? styles.tabButtonActive : {})
                                    }}
                                    onClick={() => setActiveTab('details')}
                                >
                                    Specifications
                                </button>
                                <button
                                    style={{
                                        ...styles.tabButton,
                                        ...(activeTab === 'reviews' ? styles.tabButtonActive : {})
                                    }}
                                    onClick={() => setActiveTab('reviews')}
                                >
                                    Reviews ({reviews.length})
                                </button>
                            </div>

                            {/* Tab Content */}
                            <div style={styles.tabPanel}>
                                {activeTab === 'description' && (
                                    <div style={styles.overviewPanel}>
                                        <h2 style={styles.panelHeading}>Product Overview</h2>
                                        <p style={styles.descriptionText}>{product.description}</p>
                                    </div>
                                )}

                                {activeTab === 'details' && (
                                    <div style={styles.specsPanel}>
                                        <h2 style={styles.panelHeading}>Technical Specifications</h2>
                                        <div style={styles.specsGrid}>
                                            <div style={styles.specItem}>
                                                <span style={styles.specKey}>Category</span>
                                                <span style={styles.specVal}>{product.category?.name || 'N/A'}</span>
                                            </div>
                                            <div style={styles.specItem}>
                                                <span style={styles.specKey}>Available Stock</span>
                                                <span style={styles.specVal}>{product.stock} units</span>
                                            </div>
                                            <div style={styles.specItem}>
                                                <span style={styles.specKey}>Product ID</span>
                                                <span style={styles.specVal}>{product._id}</span>
                                            </div>
                                            <div style={styles.specItem}>
                                                <span style={styles.specKey}>Average Rating</span>
                                                <span style={styles.specVal}>{product.ratings ? product.ratings.toFixed(1) : '0.0'} / 5.0</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'reviews' && (
                                    <div style={styles.reviewsPanel}>
                                        {/* Rating Summary */}
                                        <div style={styles.ratingSummary}>
                                            <div style={styles.ratingCard}>
                                                <div style={styles.ratingNumber}>{product.ratings ? product.ratings.toFixed(1) : '0.0'}</div>
                                                <Rating
                                                    value={product.ratings || 0}
                                                    precision={0.1}
                                                    readOnly
                                                    sx={{
                                                        '& .MuiRating-iconFilled': { color: '#495057' },
                                                        '& .MuiRating-iconEmpty': { color: '#DEE2E6' },
                                                    }}
                                                />
                                                <div style={styles.reviewCount}>{reviews.length} reviews</div>
                                            </div>
                                            
                                            <div style={styles.ratingBreakdown}>
                                                {[5, 4, 3, 2, 1].map(stars => {
                                                    const cnt = ratingCounts[stars] || 0;
                                                    const pct = reviews.length > 0 ? (cnt / reviews.length) * 100 : 0;
                                                    return (
                                                        <div key={stars} style={styles.breakdownRow}>
                                                            <span style={styles.starsLabel}>{stars}★</span>
                                                            <div style={styles.progressBar}>
                                                                <div style={{...styles.progressFill, width: `${pct}%`}}></div>
                                                            </div>
                                                            <span style={styles.countText}>{cnt}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Reviews List */}
                                        {loadingReviews ? (
                                            <div style={styles.loadingContainer}>
                                                <div style={styles.spinner}></div>
                                            </div>
                                        ) : reviews.length === 0 ? (
                                            <div style={styles.emptyState}>
                                                <div style={styles.emptyIcon}>📝</div>
                                                <div style={styles.emptyTitle}>No reviews yet</div>
                                                <div style={styles.emptySubtitle}>Be the first to share your thoughts</div>
                                            </div>
                                        ) : (
                                            <div style={styles.reviewsGrid}>
                                                {reviews.map((review, idx) => (
                                                    <div key={review?._id || `rev-${idx}`} style={styles.reviewBox}>
                                                        <div style={styles.reviewTop}>
                                                            <img
                                                                src={review?.user?.avatar?.[0]?.url || '/images/default_avatar.jpg'}
                                                                alt={review?.user?.first_name || 'User'}
                                                                style={styles.userAvatar}
                                                            />
                                                            <div style={styles.userInfo}>
                                                                <div style={styles.userName}>
                                                                    {review?.user?.first_name || 'Anonymous'}
                                                                </div>
                                                                <div style={styles.reviewTime}>
                                                                    {new Date(review?.createdAt).toLocaleDateString('en-US', {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        year: 'numeric'
                                                                    })}
                                                                </div>
                                                            </div>
                                                            <Rating
                                                                value={review?.rating || 0}
                                                                precision={0.5}
                                                                readOnly
                                                                size="small"
                                                                sx={{
                                                                    '& .MuiRating-iconFilled': { color: '#495057' },
                                                                    '& .MuiRating-iconEmpty': { color: '#DEE2E6' },
                                                                }}
                                                            />
                                                        </div>
                                                        <div style={styles.reviewText}>
                                                            {review?.comment || 'No comment provided'}
                                                        </div>
                                                        {review?.images && review.images.length > 0 && (
                                                            <div style={styles.reviewPhotos}>
                                                                {review.images.map((img, i) => (
                                                                    <img
                                                                        key={`img-${i}`}
                                                                        src={img.url}
                                                                        alt={`Review ${i + 1}`}
                                                                        style={styles.reviewPhoto}
                                                                        onClick={() => openImageGallery(review.images, i)}
                                                                    />
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {galleryImages && (
                <ImageGallery
                    images={galleryImages}
                    startIndex={galleryStartIndex}
                    onClose={closeImageGallery}
                />
            )}
        </>
    )
}

const styles = {
    pageWrapper: {
        backgroundColor: '#F8F9FA',
        minHeight: '100vh',
        fontFamily: "'Inter', -apple-system, system-ui, sans-serif"
    },
    breadcrumbNav: {
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E9ECEF',
        padding: '1rem 0'
    },
    breadcrumbContainer: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontSize: '0.875rem'
    },
    breadcrumbLink: {
        color: '#6C757D',
        cursor: 'pointer',
        fontWeight: '500',
        transition: 'color 0.2s'
    },
    breadcrumbSep: {
        color: '#CED4DA',
        userSelect: 'none'
    },
    breadcrumbCurrent: {
        color: '#212529',
        fontWeight: '600'
    },
    mainContainer: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem'
    },
    productCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E9ECEF',
        overflow: 'hidden',
        animation: 'slideUp 0.5s ease-out'
    },
    showcaseGrid: {
        display: 'grid',
        gridTemplateColumns: '45% 1fr',
        gap: '3rem',
        padding: '2.5rem'
    },
    galleryColumn: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    mainImageWrapper: {
        position: 'relative',
        backgroundColor: '#F8F9FA',
        borderRadius: '8px',
        padding: '2.5rem',
        border: '1px solid #E9ECEF',
        aspectRatio: '1/1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    heroImage: {
        maxWidth: '100%',
        maxHeight: '100%',
        objectFit: 'contain',
        cursor: 'zoom-in'
    },
    stockBadge: {
        position: 'absolute',
        top: '1rem',
        left: '1rem',
        backgroundColor: '#ADB5BD',
        color: '#FFFFFF',
        padding: '0.5rem 0.875rem',
        borderRadius: '4px',
        fontSize: '0.6875rem',
        fontWeight: '700',
        letterSpacing: '0.5px'
    },
    limitedBadge: {
        position: 'absolute',
        top: '1rem',
        left: '1rem',
        backgroundColor: '#343A40',
        color: '#FFFFFF',
        padding: '0.5rem 0.875rem',
        borderRadius: '4px',
        fontSize: '0.6875rem',
        fontWeight: '700',
        letterSpacing: '0.5px'
    },
    thumbnailCarousel: {
        display: 'flex',
        gap: '0.75rem',
        overflowX: 'auto',
        paddingBottom: '0.5rem'
    },
    thumbButton: {
        minWidth: '80px',
        width: '80px',
        height: '80px',
        borderRadius: '6px',
        border: '2px solid #E9ECEF',
        backgroundColor: '#F8F9FA',
        padding: '0.5rem',
        cursor: 'pointer',
        transition: 'all 0.2s',
        overflow: 'hidden'
    },
    thumbButtonActive: {
        border: '2px solid #343A40',
        boxShadow: '0 0 0 1px #343A40'
    },
    thumbImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    infoColumn: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    categoryTag: {
        display: 'inline-block',
        width: 'fit-content',
        backgroundColor: '#E9ECEF',
        color: '#495057',
        padding: '0.375rem 0.75rem',
        borderRadius: '4px',
        fontSize: '0.75rem',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    productName: {
        fontSize: '1.75rem',
        fontWeight: '700',
        color: '#212529',
        margin: '0',
        lineHeight: '1.3',
        letterSpacing: '-0.5px'
    },
    ratingDisplay: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
    },
    ratingScore: {
        fontSize: '0.875rem',
        fontWeight: '700',
        color: '#495057'
    },
    ratingDivider: {
        color: '#DEE2E6',
        fontSize: '0.875rem'
    },
    reviewLink: {
        fontSize: '0.875rem',
        color: '#6C757D',
        fontWeight: '500'
    },
    pricingBlock: {
        display: 'flex',
        alignItems: 'baseline',
        gap: '1rem',
        paddingTop: '0.5rem'
    },
    currentPrice: {
        fontSize: '2rem',
        fontWeight: '800',
        color: '#212529',
        letterSpacing: '-0.5px'
    },
    strikePrice: {
        fontSize: '1.125rem',
        color: '#ADB5BD',
        textDecoration: 'line-through',
        fontWeight: '500'
    },
    stockIndicator: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
    },
    stockText: {
        fontSize: '0.875rem',
        fontWeight: '600',
        color: '#495057'
    },
    stockBar: {
        height: '6px',
        backgroundColor: '#E9ECEF',
        borderRadius: '3px',
        overflow: 'hidden'
    },
    stockBarFill: {
        height: '100%',
        transition: 'width 0.4s ease'
    },
    separator: {
        height: '1px',
        backgroundColor: '#E9ECEF',
        margin: '0.5rem 0'
    },
    dividerFull: {
        height: '1px',
        backgroundColor: '#E9ECEF',
        margin: '0'
    },
    quantitySection: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
    },
    quantityLabel: {
        fontSize: '0.875rem',
        fontWeight: '600',
        color: '#495057',
        minWidth: '70px'
    },
    quantityWidget: {
        display: 'flex',
        alignItems: 'center',
        border: '1px solid #DEE2E6',
        borderRadius: '6px',
        overflow: 'hidden',
        backgroundColor: '#F8F9FA'
    },
    quantityBtn: {
        width: '38px',
        height: '38px',
        border: 'none',
        backgroundColor: '#343A40',
        color: '#FFFFFF',
        fontSize: '1.125rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
    },
    quantityBtnInactive: {
        backgroundColor: '#E9ECEF',
        color: '#ADB5BD',
        cursor: 'not-allowed'
    },
    quantityValue: {
        minWidth: '50px',
        textAlign: 'center',
        fontSize: '0.9375rem',
        fontWeight: '600',
        color: '#212529'
    },
    cartButton: {
        width: '100%',
        padding: '0.875rem',
        backgroundColor: '#343A40',
        color: '#FFFFFF',
        border: 'none',
        borderRadius: '6px',
        fontSize: '0.9375rem',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.2s',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginTop: '0.5rem'
    },
    cartButtonInactive: {
        backgroundColor: '#E9ECEF',
        color: '#ADB5BD',
        cursor: 'not-allowed'
    },
    featuresList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.875rem',
        marginTop: '0.5rem'
    },
    featureRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem',
        backgroundColor: '#F8F9FA',
        borderRadius: '6px',
        border: '1px solid #E9ECEF'
    },
    featureIcon: {
        fontSize: '1.25rem'
    },
    featureContent: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.125rem'
    },
    featureTitle: {
        fontSize: '0.8125rem',
        fontWeight: '700',
        color: '#343A40'
    },
    featureSubtitle: {
        fontSize: '0.6875rem',
        color: '#6C757D',
        fontWeight: '500'
    },
    detailsSection: {
        padding: '0'
    },
    tabNav: {
        display: 'flex',
        borderBottom: '1px solid #E9ECEF',
        backgroundColor: '#F8F9FA',
        padding: '0 2rem'
    },
    tabButton: {
        padding: '1rem 1.5rem',
        border: 'none',
        backgroundColor: 'transparent',
        fontSize: '0.9375rem',
        fontWeight: '600',
        color: '#6C757D',
        cursor: 'pointer',
        transition: 'all 0.2s',
        borderBottom: '3px solid transparent',
        marginBottom: '-1px'
    },
    tabButtonActive: {
        color: '#212529',
        backgroundColor: '#FFFFFF',
        borderBottom: '3px solid #343A40'
    },
    tabPanel: {
        padding: '2rem 2.5rem'
    },
    overviewPanel: {
        maxWidth: '900px'
    },
    panelHeading: {
        fontSize: '1.25rem',
        fontWeight: '700',
        color: '#212529',
        marginBottom: '1rem',
        marginTop: '0'
    },
    descriptionText: {
        fontSize: '0.9375rem',
        lineHeight: '1.75',
        color: '#495057',
        margin: '0'
    },
    specsPanel: {
        maxWidth: '900px'
    },
    specsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '1rem'
    },
    specItem: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '1rem',
        backgroundColor: '#F8F9FA',
        borderRadius: '6px',
        border: '1px solid #E9ECEF'
    },
    specKey: {
        fontSize: '0.875rem',
        fontWeight: '700',
        color: '#495057'
    },
    specVal: {
        fontSize: '0.875rem',
        fontWeight: '500',
        color: '#6C757D'
    },
    reviewsPanel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
    },
    ratingSummary: {
        display: 'grid',
        gridTemplateColumns: '200px 1fr',
        gap: '2rem',
        padding: '1.5rem',
        backgroundColor: '#F8F9FA',
        borderRadius: '8px',
        border: '1px solid #E9ECEF'
    },
    ratingCard: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.75rem',
        padding: '1.5rem',
        backgroundColor: '#FFFFFF',
        borderRadius: '6px',
        border: '1px solid #E9ECEF'
    },
    ratingNumber: {
        fontSize: '3rem',
        fontWeight: '800',
        color: '#212529',
        lineHeight: '1'
    },
    reviewCount: {
        fontSize: '0.8125rem',
        color: '#6C757D',
        fontWeight: '600'
    },
    ratingBreakdown: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        justifyContent: 'center'
    },
    breakdownRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem'
    },
    starsLabel: {
        fontSize: '0.8125rem',
        fontWeight: '700',
        color: '#495057',
        minWidth: '30px'
    },
    progressBar: {
        flex: 1,
        height: '8px',
        backgroundColor: '#E9ECEF',
        borderRadius: '4px',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#495057',
        transition: 'width 0.4s ease'
    },
    countText: {
        fontSize: '0.8125rem',
        fontWeight: '600',
        color: '#6C757D',
        minWidth: '30px',
        textAlign: 'right'
    },
    emptyState: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '3rem 2rem',
        backgroundColor: '#F8F9FA',
        borderRadius: '8px',
        border: '2px dashed #DEE2E6'
    },
    emptyIcon: {
        fontSize: '3rem',
        opacity: 0.4,
        marginBottom: '1rem'
    },
    emptyTitle: {
        fontSize: '1.125rem',
        fontWeight: '700',
        color: '#495057',
        marginBottom: '0.5rem'
    },
    emptySubtitle: {
        fontSize: '0.875rem',
        color: '#6C757D'
    },
    reviewsGrid: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    reviewBox: {
        padding: '1.5rem',
        backgroundColor: '#F8F9FA',
        borderRadius: '8px',
        border: '1px solid #E9ECEF'
    },
    reviewTop: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.875rem',
        marginBottom: '1rem'
    },
    userAvatar: {
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        objectFit: 'cover',
        border: '2px solid #DEE2E6'
    },
    userInfo: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.25rem'
    },
    userName: {
        fontSize: '0.9375rem',
        fontWeight: '700',
        color: '#212529'
    },
    reviewTime: {
        fontSize: '0.75rem',
        color: '#6C757D',
        fontWeight: '500'
    },
    reviewText: {
        fontSize: '0.9375rem',
        lineHeight: '1.65',
        color: '#495057',
        padding: '1rem',
        backgroundColor: '#FFFFFF',
        borderRadius: '6px',
        border: '1px solid #E9ECEF',
        marginBottom: '1rem'
    },
    reviewPhotos: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
        gap: '0.625rem'
    },
    reviewPhoto: {
        width: '100%',
        height: '90px',
        objectFit: 'cover',
        borderRadius: '6px',
        cursor: 'pointer',
        border: '1px solid #DEE2E6',
        transition: 'transform 0.2s'
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '300px'
    },
    spinner: {
        width: '48px',
        height: '48px',
        border: '4px solid #E9ECEF',
        borderTop: '4px solid #343A40',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
    },
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem'
    },
    errorAlert: {
        padding: '2rem',
        backgroundColor: '#F8F9FA',
        color: '#495057',
        borderRadius: '8px',
        textAlign: 'center',
        fontSize: '1rem',
        fontWeight: '600',
        border: '2px solid #DEE2E6'
    }
}

export default ProductDetails

