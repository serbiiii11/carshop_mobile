import React from 'react'
import { Link } from 'react-router-dom'
import Rating from '@mui/material/Rating';
import Typography from '@mui/material/Typography';

const Product = ({ product, lastProductRef }) => {
    return (
        <div 
            ref={lastProductRef} 
            className="group relative rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
            style={{ backgroundColor: '#F8F9FA', borderColor: '#DEE2E6', borderWidth: '1px', fontFamily: "'Lato', sans-serif" }}
        >
            {/* Image Container */}
            <Link to={`/product/${product._id}`} className="block relative overflow-hidden">
                <div className="relative aspect-square" style={{ backgroundColor: '#E9ECEF' }}>
                    <img 
                        src={product.images && product.images[0] ? product.images[0].url : 'https://placehold.co/200x200'} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.stock === 0 && (
                        <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#6C757D', color: '#F8F9FA' }}>
                            OUT OF STOCK
                        </div>
                    )}
                    {product.stock > 0 && product.stock < 10 && (
                        <div className="absolute top-3 left-3 bg-orange-500 px-3 py-1 rounded-full text-xs font-semibold" style={{ color: '#F8F9FA' }}>
                            Only {product.stock} left
                        </div>
                    )}
                </div>
            </Link>

            {/* Content Container */}
            <div className="p-4 space-y-3">
                {/* Category */}
                <div className="text-xs font-medium uppercase tracking-wide" style={{ color: '#6C757D', fontFamily: "'Lato', sans-serif" }}>
                    {product.category?.name || 'Uncategorized'}
                </div>

                {/* Product Title */}
                <Link to={`/product/${product._id}`}>
                    <h3 className="font-bold line-clamp-2 hover:opacity-80 transition-colors min-h-[3rem]" style={{ color: '#212529', fontFamily: "'Playfair Display', serif", fontSize: '1.25rem', fontWeight: '700' }}>
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                <div className="flex items-center gap-2">
                    <Rating
                        value={product.ratings || 0}
                        precision={0.5}
                        readOnly
                        size="small"
                        sx={{
                            '& .MuiRating-iconFilled': {
                                color: '#495057',
                            },
                            '& .MuiRating-iconEmpty': {
                                color: '#CED4DA',
                            },
                        }}
                    />
                    <span className="text-sm font-semibold" style={{ color: '#495057' }}>
                        {product.ratings ? product.ratings.toFixed(1) : '0.0'}
                    </span>
                    <span className="text-xs" style={{ color: '#ADB5BD' }}>
                        ({product.numOfReviews || 0})
                    </span>
                </div>

                {/* Price and Button */}
                <div className="flex items-center justify-between pt-2" style={{ borderTopColor: '#DEE2E6', borderTopWidth: '1px' }}>
                    <div className="text-2xl font-bold" style={{ color: '#212529', fontFamily: "'Playfair Display', serif", fontSize: '1.75rem' }}>
                        ₱{product.price.toLocaleString()}
                    </div>
                </div>

                <Link to={`/product/${product._id}`} className="block">
                    <button 
                        className="w-full font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                        style={{ 
                            backgroundColor: '#495057', 
                            color: '#F8F9FA',
                            fontFamily: "'Lato', sans-serif",
                            fontWeight: '600'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#343A40'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#495057'}
                    >
                        View Details
                    </button>
                </Link>
            </div>
        </div>
    )
}

export default Product

