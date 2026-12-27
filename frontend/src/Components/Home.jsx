import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import MetaData from './Layout/MetaData'
import Loader from './Layout/Loader'
import Product from './Product/Product'
import Skeleton from '@mui/material/Skeleton';
import { FaFacebookSquare, FaInstagram, FaTwitterSquare, FaBook, FaStar, FaTrophy, FaShieldAlt } from "react-icons/fa";
import '../Styles/home.css'

const Home = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [isSearchMode, setIsSearchMode] = useState(false)

    let { keyword } = useParams();

    const observer = useRef()
    const lastProductRef = useCallback(node => {
        if (loadingMore) return
        if (observer.current) observer.current.disconnect()
        
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !isSearchMode) {
                setCurrentPage(prevPage => prevPage + 1)
            }
        })
        
        if (node) observer.current.observe(node)
    }, [loadingMore, hasMore, isSearchMode])

    const getProducts = async (keyword = '', page = 1, isNewSearch = false) => {
        try {
            if (page === 1) {
                setLoading(true)
            } else {
                setLoadingMore(true)
            }

            let link = `${import.meta.env.VITE_API}/product?keyword=${keyword}&page=${page}&limit=9`

            let res = await axios.get(link)
            console.log('API Response:', res.data)
            
            const newProducts = res.data.data || []
            const total = res.data.pagination?.total || 0
            const limit = res.data.pagination?.limit || 9
            
            if (page === 1 || isNewSearch) {
                setProducts(newProducts)
            } else {
                setProducts(prevProducts => [...prevProducts, ...newProducts])
            }
            
            const totalPages = Math.ceil(total / limit)
            setHasMore(page < totalPages)
            
            setLoading(false)
            setLoadingMore(false)
        } catch (error) {
            console.error('Error fetching products:', error)
            setLoading(false)
            setLoadingMore(false)
        }
    }

    const searchProducts = async (keyword) => {
        try {
            setLoading(true)
            setIsSearchMode(true)
            
            const { data } = await axios.get(`${import.meta.env.VITE_API}/search/${keyword}`)
            console.log('Search Results:', data)
            
            setProducts(data)
            setHasMore(false) 
            setLoading(false)
        } catch (error) {
            console.error('Error searching products:', error)
            setProducts([])
            setLoading(false)
        }
    }

    useEffect(() => {
        setLoading(true)
        setTimeout(() => {
            setProducts([])
            setCurrentPage(1)
            setHasMore(true)
            
            if (keyword) {
                searchProducts(keyword)
            } else {
                setIsSearchMode(false)
                getProducts('', 1, true)
            }
        }, 500);
    }, [keyword]);

    useEffect(() => {
        if (currentPage > 1 && !isSearchMode) {
            getProducts('', currentPage, false)
        }
    }, [currentPage, isSearchMode]);
    
    return (
        <>
            <MetaData title={keyword ? `Search: ${keyword} | CarMaster Pro` : 'CarMaster Pro | Car Shop'} />
            {loading && currentPage === 1 ? <Loader /> : (
                <>
                    <section className="hero-section modern-minimal-hero">
                        <div className="hero-grid-pattern"></div>
                        
                        <div className="hero-container">
                            <div className="hero-layout">
                                <div className="hero-content">
                                    <div className="badge-wrapper">
                                        <span className="hero-badge">
                                            <FaShieldAlt className="badge-icon" />
                                            Premium Quality
                                        </span>
                                    </div>
                                    
                                    <h1 className="hero-title">
                                        {keyword ? (
                                            <>Search<br />Results</>
                                        ) : (
                                            <>CarMaster<br />Pro</>
                                        )}
                                    </h1>
                                    
                                    <p className="hero-description">
                                        {keyword 
                                            ? `Showing ${products.length} results for "${keyword}"` 
                                            : 'Driven by precision. Powered for performance. Crafted to redefine your automotive experience.'}
                                    </p>
                                    
                                    {!keyword && (
                                        <div className="hero-stats">
                                            <div className="stat-item">
                                                <div className="stat-number">1000+</div>
                                                <div className="stat-label">Costumer</div>
                                            </div>
                                            <div className="stat-divider"></div>
                                            <div className="stat-item">
                                                <div className="stat-number">500+</div>
                                                <div className="stat-label">Cars</div>
                                            </div>
                                            <div className="stat-divider"></div>
                                            <div className="stat-item">
                                                <div className="stat-number">4.9</div>
                                                <div className="stat-label">Rating</div>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div className="hero-actions">
                                        <button className="primary-btn">
                                            Explore Collection
                                            <svg className="btn-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                <path d="M4 10h12m0 0l-4-4m4 4l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                        <button className="secondary-btn">Learn More</button>
                                    </div>
                                    
                                    {!keyword && (
                                        <div className="social-proof">
                                            <div className="social-icons">
                                                <FaFacebookSquare />
                                                <FaInstagram />
                                                <FaTwitterSquare />
                                            </div>
                                            <span className="social-text">Follow us for updates</span>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="hero-visual">
                                    <div className="visual-card main-card">
                                        <img src="/images/car.jpg" alt="Featured" />
                                        <div className="card-overlay"></div>
                                    </div>
                                    <div className="floating-element element-1">
                                        <FaStar />
                                    </div>
                                    <div className="floating-element element-2">
                                        <FaTrophy />
                                    </div>
                                    <div className="floating-element element-3">
                                       <i className="fa-solid fa-car"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="hero-bottom-wave"></div>
                    </section>
                    
                    <section className='products-section'>
                        <div className="products-wrapper">
                            <div className="products-container">
                                <div className="section-header">
                                    <span className="section-tag">
                                        {keyword ? 'Search Results' : 'Premium Collection'}
                                    </span>
                                    <h2 className="section-title">
                                        {keyword ? `${products.length} Products Found` : 'Featured Products'}
                                    </h2>
                                    {!keyword && (
                                        <p className="section-subtitle">
                                            Discover our curated selection of premium automotive products
                                        </p>
                                    )}
                                </div>
                                
                                <div className="products-grid">
                                    {products && products.length > 0 ? (
                                        products.map((product, index) => (
                                            <Product 
                                                key={product._id}
                                                product={product}
                                                lastProductRef={!isSearchMode && products.length === index + 3 ? lastProductRef : null}
                                            />
                                        ))
                                    ) : (
                                        <div className="empty-state">
                                            <div className="empty-icon">
                                                <FaBook />
                                            </div>
                                            <h3 className="empty-title">No Products Found</h3>
                                            <p className="empty-text">
                                                {keyword 
                                                    ? `We couldn't find anything matching "${keyword}". Try different keywords.` 
                                                    : 'No products available at the moment.'}
                                            </p>
                                        </div>
                                    )}

                                    {loadingMore && !isSearchMode && (
                                        <>
                                            <Skeleton variant="rounded" width="100%" height={380} 
                                                sx={{ bgcolor: '#E9ECEF', borderRadius: '12px' }} />
                                            <Skeleton variant="rounded" width="100%" height={380} 
                                                sx={{ bgcolor: '#E9ECEF', borderRadius: '12px' }} />
                                            <Skeleton variant="rounded" width="100%" height={380} 
                                                sx={{ bgcolor: '#E9ECEF', borderRadius: '12px' }} />
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    <style>{`
                        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&family=Lato:wght@300;400;500;600;700&display=swap');

                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }

                        /* Hero Section */
                        .modern-minimal-hero {
                            min-height: 100vh;
                            background: linear-gradient(135deg, #F8F9FA 0%, #E9ECEF 100%);
                            position: relative;
                            overflow: hidden;
                            display: flex;
                            align-items: center;
                            padding: 140px 0 80px;
                            font-family: 'Lato', sans-serif;
                        }

                        .hero-grid-pattern {
                            position: absolute;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background-image: 
                                linear-gradient(rgba(173, 181, 189, 0.03) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(173, 181, 189, 0.03) 1px, transparent 1px);
                            background-size: 50px 50px;
                            pointer-events: none;
                        }

                        .hero-container {
                            max-width: 1400px;
                            margin: 0 auto;
                            padding: 0 3rem;
                            width: 100%;
                            position: relative;
                            z-index: 10;
                        }

                        .hero-layout {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 6rem;
                            align-items: center;
                        }

                        .hero-content {
                            animation: fadeInLeft 0.8s ease-out;
                        }

                        @keyframes fadeInLeft {
                            from {
                                opacity: 0;
                                transform: translateX(-30px);
                            }
                            to {
                                opacity: 1;
                                transform: translateX(0);
                            }
                        }

                        .badge-wrapper {
                            margin-bottom: 2rem;
                        }

                        .hero-badge {
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.75rem 1.5rem;
                            background: white;
                            border: 2px solid #DEE2E6;
                            border-radius: 50px;
                            font-size: 0.85rem;
                            font-weight: 600;
                            color: #495057;
                            letter-spacing: 0.5px;
                            box-shadow: 0 2px 8px rgba(73, 80, 87, 0.08);
                        }

                        .badge-icon {
                            color: #6C757D;
                        }

                        .hero-title {
                            font-family: 'Playfair Display', serif;
                            font-size: 5rem;
                            font-weight: 700;
                            line-height: 1.1;
                            color: #212529;
                            margin: 0 0 2rem 0;
                            letter-spacing: -1px;
                        }

                        .hero-description {
                            font-size: 1.25rem;
                            color: #6C757D;
                            line-height: 1.7;
                            margin-bottom: 3rem;
                            max-width: 540px;
                        }

                        .hero-stats {
                            display: flex;
                            align-items: center;
                            gap: 2rem;
                            margin-bottom: 3rem;
                            padding: 2rem;
                            background: white;
                            border-radius: 16px;
                            box-shadow: 0 4px 20px rgba(73, 80, 87, 0.08);
                        }

                        .stat-item {
                            text-align: center;
                        }

                        .stat-number {
                            font-size: 2.5rem;
                            font-weight: 800;
                            color: #212529;
                            margin-bottom: 0.5rem;
                        }

                        .stat-label {
                            font-size: 0.9rem;
                            color: #6C757D;
                            font-weight: 500;
                        }

                        .stat-divider {
                            width: 1px;
                            height: 40px;
                            background: #DEE2E6;
                        }

                        .hero-actions {
                            display: flex;
                            gap: 1rem;
                            margin-bottom: 3rem;
                        }

                        .primary-btn {
                            display: inline-flex;
                            align-items: center;
                            gap: 0.75rem;
                            padding: 1.25rem 2.5rem;
                            background: linear-gradient(135deg, #495057 0%, #343A40 100%);
                            color: white;
                            border: none;
                            border-radius: 12px;
                            font-size: 1rem;
                            font-weight: 700;
                            cursor: pointer;
                            transition: all 0.3s ease;
                            box-shadow: 0 8px 24px rgba(73, 80, 87, 0.25);
                        }

                        .primary-btn:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 12px 32px rgba(73, 80, 87, 0.35);
                        }

                        .btn-arrow {
                            transition: transform 0.3s ease;
                        }

                        .primary-btn:hover .btn-arrow {
                            transform: translateX(4px);
                        }

                        .secondary-btn {
                            padding: 1.25rem 2.5rem;
                            background: white;
                            color: #495057;
                            border: 2px solid #DEE2E6;
                            border-radius: 12px;
                            font-size: 1rem;
                            font-weight: 700;
                            cursor: pointer;
                            transition: all 0.3s ease;
                        }

                        .secondary-btn:hover {
                            background: #F8F9FA;
                            border-color: #ADB5BD;
                        }

                        .social-proof {
                            display: flex;
                            align-items: center;
                            gap: 1.5rem;
                        }

                        .social-icons {
                            display: flex;
                            gap: 1rem;
                            font-size: 1.5rem;
                            color: #6C757D;
                        }

                        .social-icons svg {
                            cursor: pointer;
                            transition: all 0.3s ease;
                        }

                        .social-icons svg:hover {
                            color: #495057;
                            transform: translateY(-3px);
                        }

                        .social-text {
                            font-size: 0.9rem;
                            color: #ADB5BD;
                            font-weight: 500;
                        }

                        .hero-visual {
                            position: relative;
                            height: 600px;
                            animation: fadeInRight 0.8s ease-out;
                        }

                        @keyframes fadeInRight {
                            from {
                                opacity: 0;
                                transform: translateX(30px);
                            }
                            to {
                                opacity: 1;
                                transform: translateX(0);
                            }
                        }

                        .visual-card {
                            position: relative;
                            border-radius: 24px;
                            overflow: hidden;
                            box-shadow: 0 20px 60px rgba(73, 80, 87, 0.15);
                        }

                        .main-card {
                            width: 100%;
                            height: 100%;
                            background: white;
                            border: 3px solid #E9ECEF;
                        }

                        .main-card img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }

                        .card-overlay {
                            position: absolute;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background: linear-gradient(135deg, rgba(73, 80, 87, 0.1) 0%, transparent 100%);
                        }

                        .floating-element {
                            position: absolute;
                            width: 80px;
                            height: 80px;
                            background: white;
                            border-radius: 20px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 2rem;
                            color: #495057;
                            box-shadow: 0 8px 24px rgba(73, 80, 87, 0.15);
                            animation: float 3s ease-in-out infinite;
                        }

                        .element-1 {
                            top: 10%;
                            right: -40px;
                            animation-delay: 0s;
                        }

                        .element-2 {
                            bottom: 30%;
                            right: -30px;
                            animation-delay: 0.7s;
                        }

                        .element-3 {
                            bottom: 10%;
                            left: -40px;
                            animation-delay: 1.4s;
                        }

                        @keyframes float {
                            0%, 100% {
                                transform: translateY(0);
                            }
                            50% {
                                transform: translateY(-20px);
                            }
                        }

                        .hero-bottom-wave {
                            position: absolute;
                            bottom: 0;
                            left: 0;
                            width: 100%;
                            height: 60px;
                            background: #F8F9FA;
                        }

                        /* Products Section - Redesigned */
                        .products-section {
                            background: #F8F9FA;
                            padding: 4rem 0;
                            min-height: 60vh;
                        }

                        .products-wrapper {
                            max-width: 1600px;
                            margin: 0 auto;
                            padding: 0 2rem;
                        }

                        .products-container {
                            background: #FFFFFF;
                            border-radius: 16px;
                            padding: 3rem;
                            border: 1px solid #E9ECEF;
                            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
                        }

                        .section-header {
                            text-align: center;
                            margin-bottom: 3rem;
                            padding-bottom: 2rem;
                            border-bottom: 1px solid #E9ECEF;
                        }

                        .section-tag {
                            display: inline-block;
                            padding: 0.5rem 1.25rem;
                            background: #E9ECEF;
                            border-radius: 50px;
                            color: #495057;
                            font-size: 0.8125rem;
                            font-weight: 700;
                            letter-spacing: 1px;
                            text-transform: uppercase;
                            margin-bottom: 1rem;
                        }

                        .section-title {\n                            font-family: 'Playfair Display', serif;\n                            font-size: 2.5rem;\n                            font-weight: 700;\n                            color: #212529;\n                            margin: 0.5rem 0;\n                            letter-spacing: -0.5px;\n                        }                        .section-subtitle {
                            font-size: 1.0625rem;
                            color: #6C757D;
                            max-width: 600px;
                            margin: 0.75rem auto 0;
                            line-height: 1.6;
                        }

                        .products-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                            gap: 1.5rem;
                        }

                        .empty-state {
                            grid-column: 1 / -1;
                            text-align: center;
                            padding: 4rem 2rem;
                            background: #F8F9FA;
                            border-radius: 12px;
                            border: 2px dashed #DEE2E6;
                        }

                        .empty-icon {
                            font-size: 4rem;
                            color: #ADB5BD;
                            margin-bottom: 1.5rem;
                            opacity: 0.5;
                        }

                        .empty-title {
                            font-size: 1.75rem;
                            font-weight: 700;
                            color: #495057;
                            margin-bottom: 0.75rem;
                        }

                        .empty-text {
                            font-size: 1rem;
                            color: #6C757D;
                            max-width: 500px;
                            margin: 0 auto;
                            line-height: 1.6;
                        }

                        /* Responsive Design */
                        @media (max-width: 1400px) {
                            .products-wrapper {
                                max-width: 1400px;
                            }
                            
                            .products-container {
                                padding: 2.5rem;
                            }
                        }

                        @media (max-width: 1200px) {
                            .hero-layout {
                                gap: 4rem;
                            }

                            .hero-title {
                                font-size: 4rem;
                            }

                            .products-grid {
                                grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                            }
                        }

                        @media (max-width: 992px) {
                            .hero-layout {
                                grid-template-columns: 1fr;
                                gap: 4rem;
                            }

                            .hero-visual {
                                height: 500px;
                            }

                            .section-title {
                                font-size: 2.2rem;
                            }

                            .products-container {
                                padding: 2rem;
                            }
                        }

                        @media (max-width: 768px) {
                            .hero-container {
                                padding: 0 2rem;
                            }

                            .hero-title {
                                font-size: 3rem;
                            }

                            .hero-description {
                                font-size: 1.1rem;
                            }

                            .hero-stats {
                                flex-direction: column;
                                gap: 1.5rem;
                            }

                            .stat-divider {
                                display: none;
                            }

                            .hero-actions {
                                flex-direction: column;
                            }

                            .primary-btn,
                            .secondary-btn {
                                width: 100%;
                                justify-content: center;
                            }

                            .products-wrapper {
                                padding: 0 1.5rem;
                            }

                            .products-container {
                                padding: 1.5rem;
                                border-radius: 12px;
                            }

                            .section-title {
                                font-size: 1.875rem;
                            }

                            .products-grid {
                                grid-template-columns: 1fr;
                                gap: 1.25rem;
                            }
                        }

                        @media (max-width: 480px) {
                            .hero-title {
                                font-size: 2.5rem;
                            }

                            .hero-visual {
                                height: 400px;
                            }

                            .floating-element {
                                display: none;
                            }

                            .section-title {
                                font-size: 1.625rem;
                            }

                            .hero-badge {
                                font-size: 0.75rem;
                                padding: 0.6rem 1.2rem;
                            }

                            .products-container {
                                padding: 1.25rem;
                            }
                        }
                    `}</style>
                </>
            )}
        </>
    )
}

export default Home

