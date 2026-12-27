import React, { useState, useEffect } from 'react'
import '../../App.css'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { getUser, logout } from '../Utils/helpers'
import { toast } from 'react-toastify'
import { FaSearch, FaShoppingBag, FaUser, FaSignInAlt, FaBars, FaTimes } from "react-icons/fa";
import Sidebar from '../Admin/Layout/SideBar';

const Header = ({ cartItems }) => {
    const [user, setUser] = useState({})
    const [isScrolled, setIsScrolled] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const navigate = useNavigate()
    const location = useLocation()

    const logoutHandler = () => {
        logout(navigate('/'));
        toast.success('Logged out successfully', { position: 'bottom-right' });
    }

    const handleScroll = () => setIsScrolled(window.scrollY >= 100);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            navigate(`/search/${encodeURIComponent(searchQuery)}`);
            setMobileMenuOpen(false);
        }
    }

    useEffect(() => {
        setUser(getUser())
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        if (location.pathname === '/') {
            setSearchQuery('')
        }
    }, [location.pathname])

    if (user?.role === 'admin') {
        return <Sidebar />
    }

    return (
        <div id="navbar" className={`client-header ${isScrolled ? 'scrolled' : 'not-scrolled'}`}>
            <nav className='client-navigation'>
                {/* Logo */}
                <div className="logo-container">
                    <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                        <img src="/images/logo.png" alt="CarMaster Pro" />
                    </Link>
                </div>

                {/* Left Navigation */}
                <div className="nav-left">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/store" className="nav-link">Store</Link>
                    <Link to="/about" className="nav-link">About Us</Link>
                </div>

                {/* Center Search */}
                <div className="search-wrapper-center">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                </div>

                {/* Right Actions */}
                <div className="nav-right">
                    {user && (
                        <Link to="/cart" className="action-icon cart-icon">
                            <FaShoppingBag />
                            {cartItems && cartItems.length > 0 && (
                                <span className="cart-badge">{cartItems.length}</span>
                            )}
                        </Link>
                    )}

                    {user ? (
                        <div className="user-menu">
                            <button
                                className="action-icon user-icon"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                <FaUser />
                            </button>
                            {dropdownOpen && (
                                <div className="user-dropdown">
                                    <div className="dropdown-header">
                                        <div className="user-avatar">
                                            {user.avatar?.url ? (
                                                <img src={user.avatar.url} alt={user.name} />
                                            ) : (
                                                <FaUser />
                                            )}
                                        </div>
                                        <div className="user-info">
                                            <div className="user-name">{user.name}</div>
                                            <div className="user-email">{user.email}</div>
                                        </div>
                                    </div>
                                    <div className="dropdown-divider"></div>
                                    <Link to="/me" onClick={() => setDropdownOpen(false)} className="dropdown-link">
                                        <i className="fa fa-user"></i> Profile
                                    </Link>
                                    <Link to="/orders/me" onClick={() => setDropdownOpen(false)} className="dropdown-link">
                                        <i className="fa fa-shopping-bag"></i> My Orders
                                    </Link>
                                    <Link to="/reviews/me" onClick={() => setDropdownOpen(false)} className="dropdown-link">
                                        <i className="fa fa-star"></i> My Reviews
                                    </Link>
                                    <div className="dropdown-divider"></div>
                                    <button onClick={() => { logoutHandler(); setDropdownOpen(false); }} className="dropdown-link logout-link">
                                        <i className="fa fa-sign-out-alt"></i> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="login-button" title="Login">
                            <img src="/images/enter.png" alt="Login" />
                        </Link>
                    )}

                    {/* Mobile Menu Toggle */}
                    <button 
                        className="mobile-menu-toggle"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="mobile-menu">
                        <div className="mobile-search-wrapper">
                            <FaSearch className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="search-input"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                        </div>
                        <Link to="/" onClick={() => setMobileMenuOpen(false)} className="mobile-link">Home</Link>
                        <Link to="/store" onClick={() => setMobileMenuOpen(false)} className="mobile-link">Store</Link>
                        <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="mobile-link">About Us</Link>
                    </div>
                )}
            </nav>

            <style>{`
                :root {
                    --primary-gray: #495057;
                    --dark-gray: #343A40;
                    --light-gray: #6C757D;
                    --accent-gray: #ADB5BD;
                    --navy: #212529;
                    --slate: #343A40;
                }

                .client-header {
                    width: 100%;
                    background: linear-gradient(135deg, var(--dark-gray) 0%, var(--navy) 100%);
                    position: fixed;
                    top: 0;
                    left: 0;
                    z-index: 1000;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 4px 20px rgba(73, 80, 87, 0.15);
                }

                .client-header.scrolled {
                    background: linear-gradient(135deg, var(--navy) 0%, #000000 100%);
                    box-shadow: 0 8px 32px rgba(73, 80, 87, 0.25);
                }

                .client-navigation {
                    max-width: 1600px;
                    margin: 0 auto;
                    padding: 1rem 2rem;
                    display: flex;
                    align-items: center;
                    gap: 2rem;
                    position: relative;
                }

                /* Logo */
                .logo-container {
                    flex-shrink: 0;
                    z-index: 10;
                }

                .logo-container img {
                    height: 50px;
                    width: auto;
                    filter: drop-shadow(0 0 12px rgba(173, 181, 189, 0.4));
                    transition: transform 0.3s ease;
                }

                .logo-container img:hover {
                    transform: scale(1.05);
                }

                /* Left Navigation */
                .nav-left {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-left: 1rem;
                }

                .nav-link {
                    color: #DEE2E6;
                    text-decoration: none;
                    font-size: 15px;
                    font-weight: 600;
                    padding: 0.75rem 1.25rem;
                    border-radius: 8px;
                    position: relative;
                    transition: all 0.3s ease;
                    letter-spacing: 0.5px;
                }

                .nav-link:hover {
                    color: #F8F9FA;
                    background: rgba(173, 181, 189, 0.1);
                }

                /* Center Search */
                .search-wrapper-center {
                    position: relative;
                    display: flex;
                    align-items: center;
                    flex: 1;
                    max-width: 600px;
                    margin: 0 auto;
                }

                .search-icon {
                    position: absolute;
                    left: 16px;
                    color: #ADB5BD;
                    font-size: 16px;
                    z-index: 1;
                }

                .search-input {
                    padding: 0.75rem 1.25rem 0.75rem 3rem;
                    border-radius: 12px;
                    border: 2px solid rgba(173, 181, 189, 0.2);
                    outline: none;
                    background: rgba(52, 58, 64, 0.4);
                    color: #F8F9FA;
                    font-size: 15px;
                    transition: all 0.3s ease;
                    width: 100%;
                    backdrop-filter: blur(10px);
                }

                .search-input::placeholder {
                    color: #ADB5BD;
                }

                .search-input:focus {
                    border-color: var(--accent-gray);
                    box-shadow: 0 0 0 3px rgba(173, 181, 189, 0.15);
                    background: rgba(52, 58, 64, 0.6);
                }

                /* Right Actions */
                .nav-right {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    flex-shrink: 0;
                }

                /* Action Icons */
                .action-icon {
                    color: #DEE2E6;
                    background: transparent;
                    font-size: 20px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    padding: 0.6rem;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: none;
                }

                .action-icon:hover {
                    color: #F8F9FA;
                    background: rgba(173, 181, 189, 0.15);
                    transform: translateY(-2px);
                }

                /* Cart */
                .cart-icon {
                    position: relative;
                }

                .cart-badge {
                    position: absolute;
                    top: 0;
                    right: 0;
                    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
                    color: white;
                    border-radius: 50%;
                    width: 18px;
                    height: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 10px;
                    font-weight: 700;
                    border: 2px solid var(--navy);
                    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
                }

                /* User Menu */
                .user-menu {
                    position: relative;
                }

                .user-dropdown {
                    position: absolute;
                    top: calc(100% + 12px);
                    right: 0;
                    background: linear-gradient(135deg, var(--slate) 0%, var(--navy) 100%);
                    border: 1px solid rgba(173, 181, 189, 0.2);
                    border-radius: 12px;
                    min-width: 280px;
                    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
                    overflow: hidden;
                    z-index: 1001;
                    backdrop-filter: blur(20px);
                }

                .dropdown-header {
                    padding: 1.25rem;
                    background: rgba(173, 181, 189, 0.05);
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .user-avatar {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, var(--primary-gray) 0%, var(--light-gray) 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 20px;
                    overflow: hidden;
                    border: 2px solid rgba(173, 181, 189, 0.3);
                }

                .user-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .user-info {
                    flex: 1;
                }

                .user-name {
                    color: #F8F9FA;
                    font-weight: 600;
                    font-size: 15px;
                    margin-bottom: 0.25rem;
                }

                .user-email {
                    color: #ADB5BD;
                    font-size: 12px;
                }

                .dropdown-link {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.875rem 1.25rem;
                    color: #DEE2E6;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    font-size: 14px;
                    font-weight: 500;
                    background: transparent;
                    border: none;
                    width: 100%;
                    text-align: left;
                    cursor: pointer;
                }

                .dropdown-link i {
                    width: 18px;
                    color: #ADB5BD;
                }

                .dropdown-link:hover {
                    background: rgba(173, 181, 189, 0.1);
                    color: #F8F9FA;
                    padding-left: 1.5rem;
                }

                .dropdown-link:hover i {
                    color: var(--accent-gray);
                }

                .dropdown-divider {
                    height: 1px;
                    background: rgba(173, 181, 189, 0.1);
                    margin: 0.5rem 0;
                }

                .logout-link {
                    color: #fca5a5 !important;
                }

                .logout-link:hover {
                    background: rgba(239, 68, 68, 0.1) !important;
                }

                /* Login Button */
                .login-button {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 42px;
                    height: 42px;
                    border-radius: 10px;
                    overflow: hidden;
                    transition: all 0.3s ease;
                    background: rgba(173, 181, 189, 0.1);
                    border: 1px solid rgba(173, 181, 189, 0.2);
                    text-decoration: none;
                    cursor: pointer;
                }

                .login-button img {
                    width: 32px;
                    height: 32px;
                    object-fit: contain;
                    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
                }

                .login-button:hover {
                    background: rgba(173, 181, 189, 0.2);
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(173, 181, 189, 0.3);
                    border-color: rgba(173, 181, 189, 0.4);
                }

                /* Mobile Menu */
                .mobile-menu-toggle {
                    display: none;
                    background: transparent;
                    border: none;
                    color: #DEE2E6;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0.5rem;
                }

                .mobile-menu {
                    display: none;
                }

                .mobile-search-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                    width: 100%;
                    margin-bottom: 1rem;
                }

                .mobile-search-wrapper .search-icon {
                    position: absolute;
                    left: 14px;
                    color: #ADB5BD;
                    font-size: 14px;
                    z-index: 1;
                }

                .mobile-search-wrapper .search-input {
                    width: 100%;
                }

                /* Responsive Design */
                @media (max-width: 1200px) {
                    .search-wrapper-center {
                        max-width: 400px;
                    }
                }

                @media (max-width: 992px) {
                    .nav-left {
                        display: none;
                    }

                    .search-wrapper-center {
                        display: none;
                    }

                    .mobile-menu-toggle {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .mobile-menu {
                        display: flex;
                        flex-direction: column;
                        position: absolute;
                        top: 100%;
                        left: 0;
                        right: 0;
                        background: linear-gradient(135deg, var(--slate) 0%, var(--navy) 100%);
                        border-top: 1px solid rgba(173, 181, 189, 0.2);
                        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                        padding: 1rem;
                        gap: 0.5rem;
                    }

                    .mobile-link {
                        color: #DEE2E6;
                        text-decoration: none;
                        padding: 1rem;
                        border-radius: 8px;
                        font-weight: 600;
                        transition: all 0.2s ease;
                    }

                    .mobile-link:hover {
                        background: rgba(173, 181, 189, 0.1);
                        color: #F8F9FA;
                    }
                }

                @media (max-width: 768px) {
                    .client-navigation {
                        padding: 1rem 1.5rem;
                        gap: 1rem;
                    }

                    .nav-right {
                        gap: 0.75rem;
                    }

                    .logo-container img {
                        height: 40px;
                    }

                    .action-icon {
                        font-size: 18px;
                        padding: 0.5rem;
                    }
                }

                @media (max-width: 576px) {
                    .client-navigation {
                        padding: 0.75rem 1rem;
                    }

                    .user-dropdown {
                        right: -1rem;
                        min-width: 260px;
                    }
                }
            `}</style>
        </div>
    )
}

export default Header

