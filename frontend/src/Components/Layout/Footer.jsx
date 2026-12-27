import React from 'react'
import { getUser } from '../Utils/helpers'

const Footer = () => {
    const user = getUser();
    const isAdmin = user?.role === 'admin';

    if (isAdmin) {
        return null;
    }

    return (
        <>
            <footer className="py-5 mt-5" style={{
                background: 'linear-gradient(135deg, #212529 0%, #343A40 100%)',
                borderTop: '3px solid #495057',
                boxShadow: '0 -5px 20px rgba(73, 80, 87, 0.2)'
            }}>
                <div className="container">
                    <div className="row">
                        {/* Brand Section - Left */}
                        <div className="col-lg-4 col-md-6 mb-4">
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '1rem'
                            }}>
                                <img src="/images/car.png" alt="CarMaster Pro" style={{
                                    height: '50px',
                                    width: '50px',
                                    marginRight: '15px',
                                }} />
                                <h4 style={{
                                    color: '#DEE2E6',
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 'bold',
                                    textTransform: 'uppercase',
                                    letterSpacing: '2px',
                                    margin: 0,
                                    fontSize: '1.5rem'
                                }}>
                                    CarMaster Pro
                                </h4>
                            </div>
                            <p style={{ 
                                color: '#CED4DA', 
                                fontFamily: "'Lato', sans-serif",
                                lineHeight: '1.8',
                                fontSize: '0.95rem',
                                marginBottom: '1.5rem'
                            }}>
                                A crafted automotive sanctuary for passionate drivers, discerning buyers, and seekers of seamless car care.
                            </p>
                            
                        </div>

                        {/* Quick Links - Center */}
                        <div className="col-lg-2 col-md-6 mb-4">
                            <h5 style={{
                                color: '#F8F9FA',
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '1.5rem',
                                fontSize: '1rem',
                                borderBottom: '2px solid #495057',
                                paddingBottom: '0.5rem'
                            }}>Quick Links</h5>
                            <ul style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: 0
                            }}>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        About Us
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Shop
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Contact
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        FAQ
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Categories - Center */}
                        <div className="col-lg-2 col-md-6 mb-4">
                            <h5 style={{
                                color: '#F8F9FA',
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '1.5rem',
                                fontSize: '1rem',
                                borderBottom: '2px solid #495057',
                                paddingBottom: '0.5rem'
                            }}>Categories</h5>
                            <ul style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: 0
                            }}>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Car
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Trucks
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Van
                                    </a>
                                </li>
                                <li style={{ marginBottom: '0.8rem' }}>
                                    <a href="#" style={{
                                        color: '#CED4DA',
                                        fontFamily: "'Lato', sans-serif",
                                        textDecoration: 'none',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.3s ease',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }} onMouseOver={(e) => {
                                        e.target.style.color = '#DEE2E6';
                                        e.target.style.paddingLeft = '5px';
                                    }} onMouseOut={(e) => {
                                        e.target.style.color = '#CED4DA';
                                        e.target.style.paddingLeft = '0';
                                    }}>
                                        <i className="fa fa-angle-right" style={{ marginRight: '8px', color: '#ADB5BD' }}></i>
                                        Garage
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Contact Info - Right */}
                        <div className="col-lg-4 col-md-6 mb-4">
                            <h5 style={{
                                color: '#F8F9FA',
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '1.5rem',
                                fontSize: '1rem',
                                borderBottom: '2px solid #495057',
                                paddingBottom: '0.5rem'
                            }}>Contact Info</h5>
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    marginBottom: '1rem'
                                }}>
                                    <i className="fa fa-map-marker-alt" style={{
                                        color: '#ADB5BD',
                                        fontSize: '1.1rem',
                                        marginRight: '15px',
                                        marginTop: '3px'
                                    }}></i>
                                    <div style={{ color: '#CED4DA', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem' }}>
                                        Hot Wheels Tower<br />
                                        Metro Manila, Philippines
                                    </div>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginBottom: '1rem'
                                }}>
                                    <i className="fa fa-phone" style={{
                                        color: '#ADB5BD',
                                        fontSize: '1.1rem',
                                        marginRight: '15px'
                                    }}></i>
                                    <div style={{ color: '#CED4DA', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem' }}>
                                        +1 (555) CarMaster-Pro
                                    </div>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginBottom: '1rem'
                                }}>
                                    <i className="fa fa-envelope" style={{
                                        color: '#ADB5BD',
                                        fontSize: '1.1rem',
                                        marginRight: '15px'
                                    }}></i>
                                    <div style={{ color: '#CED4DA', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem' }}>
                                        info@carmaster.com
                                    </div>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    <i className="fa fa-clock" style={{
                                        color: '#ADB5BD',
                                        fontSize: '1.1rem',
                                        marginRight: '15px'
                                    }}></i>
                                    <div style={{ color: '#CED4DA', fontFamily: "'Lato', sans-serif", fontSize: '0.95rem' }}>
                                        Mon - Sat: 8:00 AM - 8:00 PM
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div style={{
                        height: '2px',
                        background: 'linear-gradient(90deg, transparent 0%, #495057 50%, transparent 100%)',
                        margin: '2rem 0 1.5rem 0'
                    }}></div>
                </div>
            </footer>
        </>
    )
}

export default Footer

