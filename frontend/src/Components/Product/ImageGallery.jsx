import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const ImageGallery = ({ images, startIndex, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(startIndex);

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    return (
        <Modal
            open={true}
            onClose={onClose}
            aria-labelledby="image-gallery-modal"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <div style={{
                position: 'relative',
                width: '95vw',
                height: '95vh',
                backgroundColor: '#212529',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            }}>
                {/* Header Bar */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '64px',
                    backgroundColor: '#343A40',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 24px',
                    zIndex: 2,
                    borderBottom: '1px solid #495057',
                }}>
                    <div style={{
                        color: '#F8F9FA',
                        fontSize: '16px',
                        fontWeight: 600,
                    }}>
                        Image Gallery
                    </div>
                    
                    {images.length > 1 && (
                        <div style={{
                            color: '#ADB5BD',
                            fontSize: '14px',
                            fontWeight: 500,
                        }}>
                            {currentIndex + 1} of {images.length}
                        </div>
                    )}
                    
                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: '#F8F9FA',
                            backgroundColor: '#495057',
                            '&:hover': {
                                backgroundColor: '#6C757D',
                            },
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </div>

                {/* Main Image Area */}
                <div style={{
                    position: 'absolute',
                    top: '64px',
                    left: 0,
                    right: 0,
                    bottom: images.length > 1 ? '120px' : 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '24px',
                }}>
                    <img
                        src={images[currentIndex].url}
                        alt={`Gallery image ${currentIndex + 1}`}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            display: 'block',
                            borderRadius: '8px',
                        }}
                    />
                </div>

                {/* Navigation Arrows */}
                {images.length > 1 && (
                    <>
                        <IconButton
                            onClick={handlePrevious}
                            sx={{
                                position: 'absolute',
                                left: 24,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#F8F9FA',
                                backgroundColor: '#495057',
                                width: '56px',
                                height: '56px',
                                '&:hover': {
                                    backgroundColor: '#6C757D',
                                },
                                '&:disabled': {
                                    backgroundColor: '#343A40',
                                    color: '#6C757D',
                                },
                            }}
                        >
                            <NavigateBeforeIcon fontSize="large" />
                        </IconButton>
                        <IconButton
                            onClick={handleNext}
                            sx={{
                                position: 'absolute',
                                right: 24,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#F8F9FA',
                                backgroundColor: '#495057',
                                width: '56px',
                                height: '56px',
                                '&:hover': {
                                    backgroundColor: '#6C757D',
                                },
                                '&:disabled': {
                                    backgroundColor: '#343A40',
                                    color: '#6C757D',
                                },
                            }}
                        >
                            <NavigateNextIcon fontSize="large" />
                        </IconButton>
                    </>
                )}

                {/* Thumbnail Strip */}
                {images.length > 1 && (
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '120px',
                        backgroundColor: '#343A40',
                        borderTop: '1px solid #495057',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        padding: '0 24px',
                        overflowX: 'auto',
                        overflowY: 'hidden',
                    }}>
                        {images.map((image, index) => (
                            <div
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                style={{
                                    minWidth: '80px',
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    border: currentIndex === index 
                                        ? '3px solid #F8F9FA' 
                                        : '3px solid #495057',
                                    opacity: currentIndex === index ? 1 : 0.6,
                                    transition: 'all 0.2s ease',
                                    backgroundColor: '#495057',
                                }}
                                onMouseEnter={(e) => {
                                    if (currentIndex !== index) {
                                        e.currentTarget.style.opacity = '0.8';
                                        e.currentTarget.style.borderColor = '#6C757D';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (currentIndex !== index) {
                                        e.currentTarget.style.opacity = '0.6';
                                        e.currentTarget.style.borderColor = '#495057';
                                    }
                                }}
                            >
                                <img
                                    src={image.url}
                                    alt={`Thumbnail ${index + 1}`}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default ImageGallery;

