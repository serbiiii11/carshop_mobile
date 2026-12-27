import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import Product from './Product/Product'
import MetaData from './Layout/MetaData'
import Loader from './Layout/Loader'
import Box from '@mui/material/Box'
import Slider from '@mui/material/Slider'
import Skeleton from '@mui/material/Skeleton'

const Store = () => {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [price, setPrice] = useState([1, 20000])
    const [minPriceInput, setMinPriceInput] = useState('1')
    const [maxPriceInput, setMaxPriceInput] = useState('20000')
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState("")
    const [rating, setRating] = useState(0)
    const [showFilters, setShowFilters] = useState(true)
    const [priceDebounce, setPriceDebounce] = useState([1, 20000])

    let { keyword } = useParams()
    const observer = useRef()

    const lastProductRef = useCallback(node => {
        if (loadingMore) return
        if (observer.current) observer.current.disconnect()

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setCurrentPage(prevPage => prevPage + 1)
            }
        })

        if (node) observer.current.observe(node)
    }, [loadingMore, hasMore])

    const handlePriceChange = (e, newValue) => {
        setPrice(newValue)
        setMinPriceInput(newValue[0].toString())
        setMaxPriceInput(newValue[1].toString())
    }

    const handlePriceCommit = (e, newValue) => {
        setPriceDebounce(newValue)
    }

    const handleMinPriceInput = (e) => {
        const value = e.target.value
        setMinPriceInput(value)
        
        const numValue = parseFloat(value)
        if (!isNaN(numValue) && numValue >= 1 && numValue <= price[1]) {
            setPrice([numValue, price[1]])
            setPriceDebounce([numValue, price[1]])
        }
    }

    const handleMaxPriceInput = (e) => {
        const value = e.target.value
        setMaxPriceInput(value)
        
        const numValue = parseFloat(value)
        if (!isNaN(numValue) && numValue >= price[0] && numValue <= 20000) {
            setPrice([price[0], numValue])
            setPriceDebounce([price[0], numValue])
        }
    }

    const handleCategoryChange = (categoryId) => {
        setSelectedCategory(categoryId)
    }

    const handleRatingChange = (value) => {
        setRating(value === rating ? 0 : value)
    }

    const handleResetFilters = () => {
        setPrice([1, 20000])
        setPriceDebounce([1, 20000])
        setMinPriceInput('1')
        setMaxPriceInput('20000')
        setSelectedCategory("")
        setRating(0)
    }

    const fetchCategories = async () => {
        try {
            const res = await axios.get(`${import.meta.env. VITE_API}/category`)
            setCategories(res.data.data)
        } catch (error) {
            console.error("Failed to load categories", error)
        }
    }

    const getProducts = async (keyword = "", page = 1, price, category, rating, isNewSearch = false) => {
        try {
            if (page === 1) {
                setLoading(true)
            } else {
                setLoadingMore(true)
            }

            let link = `${import.meta.env.VITE_API}/search?keyword=${keyword}&page=${page}&limit=9&minPrice=${price[0]}&maxPrice=${price[1]}`

            if (category) link += `&category=${category}`
            if (rating) link += `&rating=${rating}`

            console.log("Fetching products from:", link)
            const res = await axios.get(link)
            
            console.log("API Response:", res.data)
            const newProducts = res.data.data || []
            const total = res.data.pagination?.total || 0
            const limit = res.data.pagination?.limit || 9

            console.log("Products received:", newProducts.length)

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
            console.error("Error fetching products:", error.message)
            console.error("Full error:", error)
            setLoading(false)
            setLoadingMore(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    useEffect(() => {
        setLoading(true)
        const timer = setTimeout(() => {
            setProducts([])
            setCurrentPage(1)
            setHasMore(true)
            getProducts(keyword, 1, priceDebounce, selectedCategory, rating, true)
        }, 300)
        
        return () => clearTimeout(timer)
    }, [keyword, priceDebounce, selectedCategory, rating])

    useEffect(() => {
        if (currentPage > 1) {
            getProducts(keyword, currentPage, priceDebounce, selectedCategory, rating, false)
        }
    }, [currentPage])

    return (
        <>
            <MetaData title="CarMaster Pro | Car Shop" />
            
            <style>{`
                * {
                    box-sizing: border-box;
                }

                .store-layout {
                    display: flex;
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
                    font-family: 'Lato', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                }

                /* LEFT SIDEBAR */
                .filters-sidebar {
                    width: 320px;
                    background: linear-gradient(to bottom, #2a2a2a, #1a1a1a);
                    padding: 2rem 1.5rem;
                    box-shadow: 4px 0 30px rgba(0, 0, 0, 0.25);
                    overflow-y: auto;
                    position: sticky;
                    top: 0;
                    height: 100vh;
                    order: 1;
                    transition: all 0.3s ease;
                }

                .filters-sidebar.closed {
                    width: 0;
                    padding: 0;
                    overflow: hidden;
                }

                .filters-sidebar::-webkit-scrollbar {
                    width: 6px;
                }

                .filters-sidebar::-webkit-scrollbar-track {
                    background: #1a1a1a;
                }

                .filters-sidebar::-webkit-scrollbar-thumb {
                    background: #404040;
                    border-radius: 3px;
                }

                .filters-sidebar::-webkit-scrollbar-thumb:hover {
                    background: #505050;
                }

                .filters-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    padding-bottom: 1.5rem;
                    border-bottom: 2px solid #404040;
                }

                .filters-main-title {
                    font-size: 1.5rem;
                    font-weight: 800;
                    color: #ffffff;
                    margin: 0;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }

                .filter-close-btn {
                    background: #404040;
                    color: #ffffff;
                    border: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1.1rem;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                }

                .filter-close-btn:hover {
                    background: #505050;
                    transform: rotate(90deg);
                }

                .filters-content {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .filter-section {
                    background: rgba(255, 255, 255, 0.05);
                    padding: 1.5rem;
                    border-radius: 12px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    transition: all 0.3s ease;
                }

                .filter-section:hover {
                    background: rgba(255, 255, 255, 0.08);
                    border-color: rgba(255, 255, 255, 0.2);
                }

                .filter-section-title {
                    font-size: 0.95rem;
                    font-weight: 700;
                    color: #ffffff;
                    margin: 0 0 1.25rem 0;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .filter-section-title::before {
                    content: '';
                    width: 3px;
                    height: 14px;
                    background: #ffffff;
                    border-radius: 2px;
                }

                .price-inputs {
                    display: flex;
                    align-items: flex-end;
                    gap: 0.75rem;
                    margin-bottom: 1rem;
                }

                .price-input-group {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .price-input-group label {
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: #b0b0b0;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .price-input {
                    padding: 0.7rem;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    font-size: 0.95rem;
                    background: rgba(255, 255, 255, 0.1);
                    color: #ffffff;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }

                .price-input:focus {
                    outline: none;
                    border-color: #ffffff;
                    background: rgba(255, 255, 255, 0.15);
                }

                .price-separator {
                    color: #808080;
                    font-weight: 700;
                    margin-bottom: 0.5rem;
                    font-size: 1.2rem;
                }

                .category-list, .rating-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .category-item, .rating-item {
                    padding: 0.9rem 1.1rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    color: #d0d0d0;
                    font-weight: 600;
                    font-size: 0.9rem;
                    position: relative;
                    overflow: hidden;
                }

                .category-item::before, .rating-item::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    height: 100%;
                    width: 3px;
                    background: #ffffff;
                    transform: scaleY(0);
                    transition: transform 0.3s ease;
                }

                .category-item:hover, .rating-item:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 255, 255, 0.3);
                    transform: translateX(4px);
                    color: #ffffff;
                }

                .category-item:hover::before, .rating-item:hover::before {
                    transform: scaleY(1);
                }

                .category-item.active, .rating-item.active {
                    background: linear-gradient(135deg, #ffffff, #e0e0e0);
                    color: #1a1a1a;
                    border-color: #ffffff;
                    box-shadow: 0 4px 16px rgba(255, 255, 255, 0.2);
                    transform: translateX(4px);
                }

                @keyframes starPulse {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.15); }
                    100% { transform: scale(1); }
                }

                @keyframes indicatorGrow {
                    from { width: 0; }
                    to { width: 100%; }
                }

                .rating-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .rating-item {
                    padding: 1rem 1.1rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    color: #d0d0d0;
                    font-weight: 600;
                    font-size: 0.9rem;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                }

                .rating-item::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    height: 100%;
                    width: 3px;
                    background: #ffd700;
                    transform: scaleY(0);
                    transition: transform 0.3s ease;
                }

                .rating-item:hover {
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 215, 0, 0.5);
                    transform: translateX(4px);
                    color: #ffffff;
                }

                .rating-item:hover::before {
                    transform: scaleY(1);
                }

                .rating-content {
                    display: flex;
                    align-items: center;
                    width: 100%;
                    gap: 0.75rem;
                    position: relative;
                    z-index: 1;
                }

                .rating-stars-container {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    flex: 1;
                }

                .stars {
                    display: flex;
                    gap: 0.25rem;
                    align-items: center;
                }

                .star {
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    display: inline-block;
                }

                .rating-item:hover .star {
                    transform: scale(1.15);
                }

                .star.filled {
                    color: #d0d0d0;
                    text-shadow: 0 0 4px rgba(255, 215, 0, 0.3);
                }

                .rating-item.active .star.filled {
                    color: #ffd700;
                    text-shadow: 0 0 8px rgba(255, 215, 0, 0.6);
                    animation: starPulse 0.6s ease-out;
                }

                .star.empty {
                    color: rgba(255, 255, 255, 0.15);
                }

                .rating-label {
                    font-size: 0.8rem;
                    font-weight: 700;
                    color: #b0b0b0;
                    white-space: nowrap;
                    letter-spacing: 0.05em;
                }

                .rating-item.active .rating-label {
                    color: #ffd700;
                    font-size: 0.85rem;
                }

                .rating-indicator {
                    height: 3px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 2px;
                    min-width: 30px;
                    transition: all 0.3s ease;
                    position: relative;
                }

                .rating-indicator.active {
                    background: linear-gradient(90deg, #ffd700, #ffed4e);
                    box-shadow: 0 0 8px rgba(255, 215, 0, 0.6);
                    animation: indicatorGrow 0.4s ease-out;
                }

                .rating-item.active {
                    background: linear-gradient(135deg, rgba(255, 215, 0, 0.1), rgba(255, 215, 0, 0.05));
                    border-color: rgba(255, 215, 0, 0.3);
                    box-shadow: 0 4px 16px rgba(255, 215, 0, 0.15);
                    color: #ffffff;
                }

                .rating-item.active::before {
                    transform: scaleY(1);
                    background: linear-gradient(180deg, #ffd700, #ffed4e);
                    box-shadow: 0 0 8px rgba(255, 215, 0, 0.6);
                }

                @media (max-width: 768px) {
                    .rating-item {
                        padding: 0.85rem 1rem;
                        font-size: 0.85rem;
                    }

                    .star {
                        font-size: 0.9rem;
                    }

                    .rating-label {
                        font-size: 0.75rem;
                    }
                }

                

                .reset-filters-btn {
                    width: 100%;
                    padding: 1rem;
                    background: linear-gradient(135deg, #ffffff, #e0e0e0);
                    color: #1a1a1a;
                    border: none;
                    border-radius: 10px;
                    cursor: pointer;
                    font-weight: 700;
                    font-size: 0.95rem;
                    transition: all 0.3s ease;
                    margin-top: 0.5rem;
                    box-shadow: 0 4px 12px rgba(255, 255, 255, 0.15);
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }

                .reset-filters-btn:hover {
                    background: linear-gradient(135deg, #e0e0e0, #c0c0c0);
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(255, 255, 255, 0.25);
                }

                /* MAIN CONTENT - RIGHT SIDE */
                .store-main {
                    flex: 1;
                    padding: 2rem;
                    max-width: calc(100% - 320px);
                    transition: max-width 0.3s ease;
                    order: 2;
                }

                .store-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    margin-top: 4rem;
                    padding: 2rem;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    border: 1px solid #e0e0e0;
                }

                .store-title {
                    font-size: 2rem;
                    font-weight: 800;
                    color: #1a1a1a;
                    margin: 0;
                    letter-spacing: -0.5px;
                }

                .mobile-filter-toggle {
                    display: none;
                    background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
                    color: white;
                    border: none;
                    padding: 0.85rem 1.5rem;
                    border-radius: 10px;
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 0.9rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                }

                .mobile-filter-toggle:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
                }

                .active-filters {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                    padding: 1.25rem;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                    border: 1px solid #e0e0e0;
                }

                .active-filters-label {
                    font-weight: 700;
                    color: #606060;
                    margin-right: 0.5rem;
                    font-size: 0.9rem;
                    align-self: center;
                }

                .filter-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
                    color: #ffffff;
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .filter-tag button {
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    color: #ffffff;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.75rem;
                    transition: all 0.2s ease;
                    font-weight: bold;
                }

                .filter-tag button:hover {
                    background: #ffffff;
                    color: #1a1a1a;
                }

                .products-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .no-products {
                    grid-column: 1 / -1;
                    text-align: center;
                    padding: 5rem 2rem;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    border: 1px solid #e0e0e0;
                }

                .no-products p {
                    font-size: 1.2rem;
                    color: #606060;
                    margin-bottom: 1.5rem;
                    font-weight: 500;
                }

                .reset-btn-inline {
                    background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
                    color: white;
                    border: none;
                    padding: 0.85rem 2rem;
                    border-radius: 10px;
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                }

                .reset-btn-inline:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
                }

                .end-message {
                    text-align: center;
                    padding: 2rem;
                    color: #606060;
                    font-weight: 600;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                    border: 1px solid #e0e0e0;
                }

                @media (max-width: 1024px) {
                    .store-main {
                        max-width: 100%;
                    }

                    .filters-sidebar {
                        position: fixed;
                        left: 0;
                        top: 0;
                        z-index: 1000;
                        transform: translateX(-100%);
                        box-shadow: 4px 0 32px rgba(0, 0, 0, 0.3);
                    }

                    .filters-sidebar.open {
                        transform: translateX(0);
                    }

                    .mobile-filter-toggle {
                        display: block;
                    }
                }

                @media (max-width: 768px) {
                    .store-main {
                        padding: 1rem;
                    }

                    .store-header {
                        flex-direction: column;
                        gap: 1rem;
                        padding: 1.5rem;
                    }

                    .store-title {
                        font-size: 1.5rem;
                    }

                    .products-grid {
                        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                        gap: 1rem;
                    }

                    .filters-sidebar {
                        width: 100%;
                        max-width: 320px;
                    }
                }
            `}</style>

            {loading && currentPage === 1 ? <Loader /> : (
                <div className="store-layout">
                    {/* LEFT SIDEBAR */}
                    <aside className={`filters-sidebar ${showFilters ? 'open' : 'closed'}`}>
                        <div className="filters-header">
                            <h2 className="filters-main-title">Filters</h2>
                            <button 
                                className="filter-close-btn"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                {showFilters ? '✕' : '☰'}
                            </button>
                        </div>

                        <div className="filters-content">
                            {/* Price Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Price Range</h3>
                                <div className="price-inputs">
                                    <div className="price-input-group">
                                        <label>Min</label>
                                        <input
                                            type="number"
                                            className="price-input"
                                            value={minPriceInput}
                                            onChange={handleMinPriceInput}
                                            min="1"
                                            max={price[1]}
                                        />
                                    </div>
                                    <span className="price-separator">—</span>
                                    <div className="price-input-group">
                                        <label>Max</label>
                                        <input
                                            type="number"
                                            className="price-input"
                                            value={maxPriceInput}
                                            onChange={handleMaxPriceInput}
                                            min={price[0]}
                                            max="20000"
                                        />
                                    </div>
                                </div>
                                <Box sx={{ width: '100%', px: 1, mt: 1 }}>
                                    <Slider
                                        value={price}
                                        onChange={handlePriceChange}
                                        onChangeCommitted={handlePriceCommit}
                                        valueLabelDisplay="auto"
                                        min={1}
                                        max={20000}
                                        sx={{
                                            color: '#ffffff',
                                            '& .MuiSlider-thumb': {
                                                backgroundColor: '#ffffff',
                                                border: '3px solid #2a2a2a',
                                                boxShadow: '0 2px 8px rgba(51, 49, 49, 0.3)',
                                                '&:hover': {
                                                    boxShadow: '0 4px 12px rgba(206, 185, 185, 0.76)',
                                                }
                                            },
                                            '& .MuiSlider-track': {
                                                backgroundColor: '#ffffff',
                                                border: 'none',
                                            },
                                            '& .MuiSlider-rail': {
                                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                            },
                                            '& .MuiSlider-valueLabel': {
                                                backgroundColor: '#ffffff',
                                                color: '#1a1a1a',
                                            }
                                        }}
                                    />
                                </Box>
                            </div>

                            {/* Category Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Category</h3>
                                <div className="category-list">
                                    <div 
                                        className={`category-item ${selectedCategory === "" ? 'active' : ''}`}
                                        onClick={() => handleCategoryChange("")}
                                    >
                                        All Categories
                                    </div>
                                    {categories.map(cat => (
                                        <div 
                                            key={cat._id}
                                            className={`category-item ${selectedCategory === cat._id ? 'active' : ''}`}
                                            onClick={() => handleCategoryChange(cat._id)}
                                        >
                                            {cat.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Rating Filter */}
                            <div className="filter-section">
                                <h3 className="filter-section-title">Rating</h3>
                                <div className="rating-list">
                                    {[5, 4, 3, 2, 1].map(r => (
                                        <div 
                                            key={r}
                                            className={`rating-item ${rating === r ? 'active' : ''}`}
                                            onClick={() => handleRatingChange(r)}
                                        >
                                            <div className="rating-content">
                                                <div className="rating-stars-container">
                                                    <span className="stars">
                                                        {Array.from({ length: 5 }).map((_, i) => (
                                                            <span 
                                                                key={i} 
                                                                className={`star ${i < r ? 'filled' : 'empty'}`}
                                                                style={{
                                                                    animation: rating === r ? `starPulse 0.6s ease-out` : 'none'
                                                                }}
                                                            >
                                                            </span>
                                                        ))}
                                                    </span>
                                                    <span className="rating-label">{r}★</span>
                                                </div>
                                                <div className={`rating-indicator ${rating === r ? 'active' : ''}`}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Reset Button */}
                            <button 
                                className="reset-filters-btn"
                                onClick={handleResetFilters}
                            >
                                Reset Filters
                            </button>
                        </div>
                    </aside>

                    {/* MAIN CONTENT */}
                    <main className="store-main">
                        <div className="store-header">
                            <h1 className="store-title">
                                {keyword ? `Search Results for "${keyword}"` : 'Latest Products'}
                            </h1>
                            <button 
                                className="mobile-filter-toggle"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                {showFilters ? '✕ Hide Filters' : '☰ Show Filters'}
                            </button>
                        </div>

                        {/* Active Filters */}
                        {(selectedCategory || rating > 0 || priceDebounce[0] !== 1 || priceDebounce[1] !== 20000) && (
                            <div className="active-filters">
                                <span className="active-filters-label">Active Filters:</span>
                                {priceDebounce[0] !== 1 || priceDebounce[1] !== 20000 ? (
                                    <span className="filter-tag">
                                        Price: ₱{priceDebounce[0]} - ₱{priceDebounce[1]}
                                        <button onClick={() => {
                                            setPrice([1, 20000])
                                            setPriceDebounce([1, 20000])
                                            setMinPriceInput('1')
                                            setMaxPriceInput('20000')
                                        }}>✕</button>
                                    </span>
                                ) : null}
                                {selectedCategory && (
                                    <span className="filter-tag">
                                        {categories.find(c => c._id === selectedCategory)?.name}
                                        <button onClick={() => handleCategoryChange("")}>✕</button>
                                    </span>
                                )}
                                {rating > 0 && (
                                    <span className="filter-tag">
                                        {rating} Star{rating !== 1 ? 's' : ''} Only
                                        <button onClick={() => handleRatingChange(0)}>✕</button>
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Products Grid */}
                        <div className="products-grid">
                            {products && products.length > 0 ? (
                                products.map((product, index) => (
                                    <Product 
                                        key={product._id}
                                        product={product}
                                        lastProductRef={products.length === index + 1 ? lastProductRef : null}
                                    />
                                ))
                            ) : (
                                <div className="no-products">
                                    <p>No products found matching your filters</p>
                                    <button onClick={handleResetFilters} className="reset-btn-inline">
                                        Clear All Filters
                                    </button>
                                </div>
                            )}

                            {loadingMore && (
                                <>
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 0, 0, 0.1)' }} />
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 0, 0, 0.1)' }} />
                                    <Skeleton variant="rounded" width="100%" height={420} sx={{ bgcolor: 'rgba(0, 0, 0, 0.1)' }} />
                                </>
                            )}
                        </div>

                        {!hasMore && products.length > 0 && (
                            <div className="end-message">
                                No more products to load
                            </div>
                        )}
                    </main>
                </div>
            )}
        </>
    )
}

export default Store