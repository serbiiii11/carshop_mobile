import React, { Fragment, useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import Loader from '../Layout/Loader'
import MetaData from '../Layout/MetaData'
import { FaRegUser, FaCamera, FaCheck, FaTimes } from "react-icons/fa";
import { MdOutlineShoppingBag, MdSettings, MdEdit } from "react-icons/md";
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getToken } from '../Utils/helpers';

const Profile = () => {
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState('')
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const fileInputRef = useRef(null);

    const handleAvatarUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file', {
                position: 'bottom-center'
            });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB', {
                position: 'bottom-center'
            });
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        const config = {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            const { data } = await axios.put(`${import.meta.env.VITE_API}/me/update`, formData, config);
            
            if (data.success) {
                toast.success('Avatar updated successfully', {
                    position: 'bottom-center'
                });
                if (data.user.avatar && data.user.avatar.length > 0) {
                    setAvatarUrl(data.user.avatar[0].url);
                }
                getProfile();
            } else {
                toast.error(data.message || 'Failed to upload avatar', {
                    position: 'bottom-center'
                });
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to upload avatar';
            toast.error(errorMessage, {
                position: 'bottom-center'
            });
        }
    };

    const handleImageClick = () => {
        fileInputRef.current.click();
    };

    const getProfile = async () => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_API}/me`, config)
            setUser(data.user)

            if (data.user.avatar && Array.isArray(data.user.avatar) && data.user.avatar.length > 0) {
                setAvatarUrl(data.user.avatar[0].url)
            } else {
                const displayName = data.user.first_name
                    ? `${data.user.first_name} ${data.user.last_name}`.trim()
                    : data.user.email.split('@')[0];
                setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=512&background=6C757D&color=fff`)
            }
            setLoading(false)
        } catch (error) {
            toast.error("Failed to load profile", {
                position: 'bottom-center'
            })
            setLoading(false)
        }
    }

    useEffect(() => {
        getProfile()
    }, [])

    return (
        <>
            {loading ? <Loader /> : (
                <>
                    <MetaData title={'Your Profile'} />
                    <div className="profile-page">
                        {/* Header Section with Avatar */}
                        <div className="profile-header">
                            <div className="header-content">
                                <div className="avatar-section">
                                    <div className="avatar-wrapper" onClick={handleImageClick}>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleAvatarUpload}
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                        />
                                        <img
                                            className='avatar-image'
                                            src={avatarUrl}
                                            alt="User Avatar"
                                        />
                                        <div className="avatar-overlay">
                                            <FaCamera size={24} />
                                        </div>
                                    </div>
                                </div>
                                <div className="user-info">
                                    <h2 className="user-name">
                                        {user.first_name && user.last_name
                                            ? `${user.first_name} ${user.last_name}`
                                            : user.email?.split('@')[0] || 'User'}
                                    </h2>
                                    <p className="user-email">{user.email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="profile-tabs-container">
                            <div className="profile-tabs">
                                <button
                                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('overview')}
                                >
                                    <FaRegUser />
                                    <span>Profile</span>
                                </button>
                                <button
                                    className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('settings')}
                                >
                                    <MdSettings />
                                    <span>Settings</span>
                                </button>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="profile-content-area">
                            <div className="content-wrapper">
                                {activeTab === 'overview' ? (
                                    <AccountOverview user={user} getProfile={getProfile} />
                                ) : (
                                    <Settings user={user} getProfile={getProfile} />
                                )}
                            </div>
                        </div>
                    </div>

                    <style>{`
                        * {
                            box-sizing: border-box;
                        }

                        .profile-page {
                            min-height: 100vh;
                            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
                            padding-bottom: 60px;
                        }

                        .profile-header {
                            background: linear-gradient(135deg, #6C757D 0%, #8a9399 100%);
                            padding: 100px 20px 40px;
                            position: relative;
                            overflow: hidden;
                        }

                        .profile-header::before {
                            content: '';
                            position: absolute;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background: radial-gradient(circle at top right, rgba(255,255,255,0.1) 0%, transparent 50%);
                            pointer-events: none;
                        }

                        .header-content {
                            max-width: 1200px;
                            margin: 0 auto;
                            display: flex;
                            align-items: center;
                            gap: 30px;
                            position: relative;
                            z-index: 1;
                        }

                        .avatar-section {
                            flex-shrink: 0;
                        }

                        .avatar-wrapper {
                            width: 140px;
                            height: 140px;
                            border-radius: 50%;
                            position: relative;
                            cursor: pointer;
                            overflow: hidden;
                            border: 4px solid rgba(255, 255, 255, 0.2);
                            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                            transition: transform 0.3s ease;
                        }

                        .avatar-wrapper:hover {
                            transform: scale(1.05);
                        }

                        .avatar-wrapper:hover .avatar-overlay {
                            opacity: 1;
                        }

                        .avatar-image {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }

                        .avatar-overlay {
                            position: absolute;
                            top: 0;
                            left: 0;
                            right: 0;
                            bottom: 0;
                            background: rgba(0, 0, 0, 0.6);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            opacity: 0;
                            transition: opacity 0.3s ease;
                            color: white;
                        }

                        .user-info {
                            color: white;
                        }

                        .user-name {
                            font-size: 2rem;
                            font-weight: 700;
                            margin: 0 0 8px 0;
                            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                        }

                        .user-email {
                            font-size: 1.1rem;
                            opacity: 0.9;
                            margin: 0;
                        }

                        .profile-tabs-container {
                            background: #252525;
                            border-bottom: 2px solid #3a3a3a;
                            position: sticky;
                            top: 0;
                            z-index: 10;
                        }

                        .profile-tabs {
                            max-width: 1200px;
                            margin: 0 auto;
                            display: flex;
                            gap: 8px;
                            padding: 0 20px;
                        }

                        .tab-btn {
                            background: transparent;
                            border: none;
                            color: #ADB5BD;
                            padding: 18px 28px;
                            font-size: 1rem;
                            font-weight: 600;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            border-bottom: 3px solid transparent;
                            transition: all 0.3s ease;
                            position: relative;
                        }

                        .tab-btn:hover {
                            color: #DEE2E6;
                            background: rgba(173, 181, 189, 0.1);
                        }

                        .tab-btn.active {
                            color: white;
                            border-bottom-color: #6C757D;
                        }

                        .tab-btn svg {
                            font-size: 1.2rem;
                        }

                        .profile-content-area {
                            max-width: 1200px;
                            margin: 0 auto;
                            padding: 40px 20px;
                        }

                        .content-wrapper {
                            background: #2d2d2d;
                            border-radius: 16px;
                            padding: 40px;
                            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
                        }

                        .info-card {
                            display: flex;
                            flex-direction: column;
                            gap: 24px;
                        }

                        .info-row {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                            padding: 20px;
                            background: rgba(108, 117, 125, 0.1);
                            border-radius: 12px;
                            border-left: 4px solid #6C757D;
                            transition: all 0.3s ease;
                        }

                        .info-row:hover {
                            background: rgba(108, 117, 125, 0.15);
                            transform: translateX(4px);
                        }

                        .info-label {
                            font-size: 0.95rem;
                            color: #ADB5BD;
                            font-weight: 600;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                        }

                        .info-value {
                            font-size: 1.05rem;
                            color: #F8F9FA;
                            font-weight: 500;
                        }

                        .edit-btn-container {
                            margin-top: 32px;
                            display: flex;
                            justify-content: center;
                        }

                        .edit-btn {
                            background: linear-gradient(135deg, #6C757D 0%, #8a9399 100%);
                            color: white;
                            border: none;
                            padding: 14px 36px;
                            font-size: 1rem;
                            font-weight: 600;
                            border-radius: 12px;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            transition: all 0.3s ease;
                            box-shadow: 0 4px 16px rgba(108, 117, 125, 0.3);
                        }

                        .edit-btn:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 6px 24px rgba(108, 117, 125, 0.4);
                        }

                        .edit-form {
                            display: flex;
                            flex-direction: column;
                            gap: 24px;
                        }

                        .form-group {
                            display: flex;
                            flex-direction: column;
                            gap: 8px;
                        }

                        .form-label {
                            font-size: 0.95rem;
                            color: #DEE2E6;
                            font-weight: 600;
                            letter-spacing: 0.3px;
                        }

                        .form-input {
                            background: rgba(108, 117, 125, 0.1);
                            border: 2px solid #495057;
                            color: #F8F9FA;
                            padding: 14px 16px;
                            font-size: 1rem;
                            border-radius: 10px;
                            transition: all 0.3s ease;
                        }

                        .form-input:focus {
                            outline: none;
                            border-color: #6C757D;
                            background: rgba(108, 117, 125, 0.15);
                        }

                        .form-input:disabled {
                            opacity: 0.5;
                            cursor: not-allowed;
                        }

                        .form-input::placeholder {
                            color: #6C757D;
                        }

                        .error-message {
                            color: #fca5a5;
                            font-size: 0.875rem;
                            margin-top: 4px;
                        }

                        .form-buttons {
                            display: flex;
                            gap: 16px;
                            margin-top: 16px;
                        }

                        .save-btn {
                            flex: 1;
                            background: linear-gradient(135deg, #6C757D 0%, #8a9399 100%);
                            color: white;
                            border: none;
                            padding: 14px 24px;
                            font-size: 1rem;
                            font-weight: 600;
                            border-radius: 10px;
                            cursor: pointer;
                            transition: all 0.3s ease;
                            box-shadow: 0 4px 16px rgba(108, 117, 125, 0.3);
                        }

                        .save-btn:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 6px 24px rgba(108, 117, 125, 0.4);
                        }

                        .cancel-btn {
                            flex: 1;
                            background: transparent;
                            color: #ADB5BD;
                            border: 2px solid #495057;
                            padding: 14px 24px;
                            font-size: 1rem;
                            font-weight: 600;
                            border-radius: 10px;
                            cursor: pointer;
                            transition: all 0.3s ease;
                        }

                        .cancel-btn:hover {
                            border-color: #6C757D;
                            color: #DEE2E6;
                            background: rgba(108, 117, 125, 0.1);
                        }

                        .settings-card {
                            display: flex;
                            flex-direction: column;
                            gap: 16px;
                        }

                        .settings-action-btn {
                            background: rgba(108, 117, 125, 0.1);
                            border: 2px solid #495057;
                            border-left: 4px solid #6C757D;
                            color: #F8F9FA;
                            padding: 20px 24px;
                            font-size: 1rem;
                            font-weight: 600;
                            border-radius: 12px;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            gap: 14px;
                            transition: all 0.3s ease;
                            text-align: left;
                        }

                        .settings-action-btn:hover {
                            background: rgba(108, 117, 125, 0.15);
                            border-color: #6C757D;
                            transform: translateX(4px);
                        }

                        .settings-action-btn.danger {
                            border-left-color: #ef4444;
                            color: #fca5a5;
                        }

                        .settings-action-btn.danger:hover {
                            background: rgba(239, 68, 68, 0.1);
                        }

                        .warning-box {
                            background: rgba(239, 68, 68, 0.1);
                            border: 2px solid #ef4444;
                            border-radius: 12px;
                            padding: 20px;
                            margin-bottom: 24px;
                        }

                        .warning-title {
                            color: #fca5a5;
                            font-size: 1.1rem;
                            font-weight: 700;
                            margin: 0 0 10px 0;
                            display: flex;
                            align-items: center;
                            gap: 8px;
                        }

                        .warning-text {
                            color: #fca5a5;
                            font-size: 0.95rem;
                            margin: 0;
                            line-height: 1.6;
                        }

                        .helper-text {
                            color: #ADB5BD;
                            font-size: 0.875rem;
                            margin-top: 6px;
                        }

                        @media (max-width: 768px) {
                            .profile-header {
                                padding: 40px 20px 30px;
                            }

                            .header-content {
                                flex-direction: column;
                                text-align: center;
                            }

                            .avatar-wrapper {
                                width: 120px;
                                height: 120px;
                            }

                            .user-name {
                                font-size: 1.5rem;
                            }

                            .user-email {
                                font-size: 1rem;
                            }

                            .content-wrapper {
                                padding: 24px 20px;
                            }

                            .info-row {
                                flex-direction: column;
                                align-items: flex-start;
                                gap: 8px;
                            }

                            .form-buttons {
                                flex-direction: column;
                            }

                            .tab-btn span {
                                display: none;
                            }

                            .tab-btn {
                                padding: 18px 24px;
                            }
                        }

                        @media (max-width: 480px) {
                            .profile-header {
                                padding: 30px 15px 20px;
                            }

                            .avatar-wrapper {
                                width: 100px;
                                height: 100px;
                            }

                            .user-name {
                                font-size: 1.25rem;
                            }

                            .content-wrapper {
                                padding: 20px 16px;
                            }

                            .tab-btn {
                                padding: 16px 20px;
                            }
                        }
                    `}</style>
                </>
            )}
        </>
    )
}

const AccountOverview = ({ user, getProfile }) => {
    const [isEditing, setIsEditing] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
        defaultValues: {
            first_name: '',
            last_name: '',
            email: '',
            birthday: '',
            gender: ''
        }
    });

    useEffect(() => {
        if (user) {
            setValue('first_name', user.first_name || '');
            setValue('last_name', user.last_name || '');
            setValue('email', user.email || '');
            setValue('birthday', user.birthday || '');
            setValue('gender', user.gender || '');
        }
    }, [user, setValue]);

    const onSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }
        try {
            const { data } = await axios.put(`${import.meta.env.VITE_API}/me/update`, formData, config);
            toast.success('Profile updated successfully', {
                position: 'bottom-center'
            });
            setIsEditing(false);
            getProfile();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating profile', {
                position: 'bottom-center'
            });
        }
    };

    const handleCancel = () => {
        reset({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            birthday: user.birthday || '',
            gender: user.gender || ''
        });
        setIsEditing(false);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not set';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    return (
        <>
            {!isEditing ? (
                <div className="info-card">
                    <div className="info-row">
                        <span className="info-label">First Name</span>
                        <span className="info-value">{user.first_name || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Last Name</span>
                        <span className="info-value">{user.last_name || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Email Address</span>
                        <span className="info-value">{user.email}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Birthday</span>
                        <span className="info-value">{user.birthday || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Gender</span>
                        <span className="info-value">{user.gender || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Account Status</span>
                        <span className="info-value">{user.status}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Joined On</span>
                        <span className="info-value">{formatDate(user.createdAt)}</span>
                    </div>
                    <div className="edit-btn-container">
                        <button className="edit-btn" onClick={() => setIsEditing(true)}>
                            <MdEdit size={20} /> Edit Profile
                        </button>
                    </div>
                </div>
            ) : (
                <form className="edit-form" onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-group">
                        <label className="form-label">First Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Enter your first name"
                            {...register('first_name', {
                                minLength: {
                                    value: 2,
                                    message: 'First name must be at least 2 characters'
                                },
                                maxLength: {
                                    value: 50,
                                    message: 'First name must not exceed 50 characters'
                                },
                                pattern: {
                                    value: /^[a-zA-Z\s'-]+$/,
                                    message: 'First name can only contain letters, spaces, hyphens and apostrophes'
                                }
                            })}
                        />
                        {errors.first_name && (
                            <span className="error-message">{errors.first_name.message}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Last Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Enter your last name"
                            {...register('last_name', {
                                minLength: {
                                    value: 2,
                                    message: 'Last name must be at least 2 characters'
                                },
                                maxLength: {
                                    value: 50,
                                    message: 'Last name must not exceed 50 characters'
                                },
                                pattern: {
                                    value: /^[a-zA-Z\s'-]+$/,
                                    message: 'Last name can only contain letters, spaces, hyphens and apostrophes'
                                }
                            })}
                        />
                        {errors.last_name && (
                            <span className="error-message">{errors.last_name.message}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input
                            type="email"
                            className="form-input"
                            disabled
                            {...register('email')}
                        />
                        <small className="helper-text">Email cannot be changed</small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Birthday</label>
                        <input
                            type="date"
                            className="form-input"
                            {...register('birthday', {
                                validate: {
                                    notFuture: (value) => {
                                        if (!value) return true;
                                        return new Date(value) <= new Date() || 'Birthday cannot be in the future';
                                    },
                                    validAge: (value) => {
                                        if (!value) return true;
                                        const birthDate = new Date(value);
                                        const today = new Date();
                                        const age = today.getFullYear() - birthDate.getFullYear();
                                        return age >= 13 || 'You must be at least 13 years old';
                                    }
                                }
                            })}
                        />
                        {errors.birthday && (
                            <span className="error-message">{errors.birthday.message}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Gender</label>
                        <select
                            className="form-input"
                            {...register('gender')}
                        >
                            <option value="">Select gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                            <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                    </div>

                    <div className="form-buttons">
                        <button type="submit" className="save-btn">
                            <FaCheck /> Save Changes
                        </button>
                        <button type="button" className="cancel-btn" onClick={handleCancel}>
                            <FaTimes /> Cancel
                        </button>
                    </div>
                </form>
            )}
        </>
    )
}

const Settings = ({ user, getProfile }) => {
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [showDeactivateForm, setShowDeactivateForm] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
        defaultValues: {
            oldPassword: '',
            password: '',
            confirmPassword: ''
        }
    });

    const { register: registerDeactivate, handleSubmit: handleSubmitDeactivate, formState: { errors: deactivateErrors }, reset: resetDeactivate } = useForm({
        defaultValues: {
            currentPassword: ''
        }
    });

    const needsPasswordSetup = !user.password && user.authProvider === 'google';
    const password = watch('password');

    const onSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            let endpoint;
            let payload;

            if (needsPasswordSetup) {
                const { getAuth } = await import('firebase/auth');
                const auth = getAuth();
                const currentUser = auth.currentUser;
                
                if (!currentUser) {
                    toast.error('Please login again to set password', {
                        position: 'bottom-center'
                    });
                    return;
                }
                
                const firebaseToken = await currentUser.getIdToken();
                
                endpoint = `${import.meta.env.VITE_API}/password/set`;
                payload = { 
                    password: formData.password,
                    token: firebaseToken
                };
            } else {
                endpoint = `${import.meta.env.VITE_API}/password/update`;
                payload = {
                    oldPassword: formData.oldPassword,
                    password: formData.password
                };
            }

            const { data } = await axios.put(endpoint, payload, config);

            toast.success(data.message || 'Password updated successfully', {
                position: 'bottom-center'
            });
            
            reset();
            setShowPasswordForm(false);
            getProfile();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating password', {
                position: 'bottom-center'
            });
        }
    };

    const onDeactivateSubmit = async (formData) => {
        const config = {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        }

        try {
            const { data } = await axios.put(
                `${import.meta.env.VITE_API}/me/deactivate`,
                { currentPassword: formData.currentPassword },
                config
            );

            toast.success(data.message || 'Account deactivated successfully', {
                position: 'bottom-center'
            });
            
            resetDeactivate();
            setShowDeactivateForm(false);
            
            setTimeout(() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }, 2000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deactivating account', {
                position: 'bottom-center'
            });
        }
    };

    return (
        <>
            {!showPasswordForm && !showDeactivateForm ? (
                <div className="settings-card">
                    <button
                        className="settings-action-btn"
                        onClick={() => setShowPasswordForm(true)}
                    >
                        <MdSettings size={20} />
                        <span>{needsPasswordSetup ? 'Set Password' : 'Change Password'}</span>
                    </button>
                    
                    <button
                        className="settings-action-btn danger"
                        onClick={() => setShowDeactivateForm(true)}
                    >
                        <MdSettings size={20} />
                        <span>Deactivate Account</span>
                    </button>
                </div>
            ) : showPasswordForm ? (
                <form className="edit-form" onSubmit={handleSubmit(onSubmit)}>
                    {!needsPasswordSetup && (
                        <div className="form-group">
                            <label className="form-label">Current Password *</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="Enter your current password"
                                {...register('oldPassword', {
                                    required: 'Current password is required'
                                })}
                            />
                            {errors.oldPassword && (
                                <span className="error-message">{errors.oldPassword.message}</span>
                            )}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">New Password *</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter new password (min 6 characters)"
                            {...register('password', {
                                required: 'New password is required',
                                minLength: {
                                    value: 6,
                                    message: 'Password must be at least 6 characters'
                                },
                                maxLength: {
                                    value: 128,
                                    message: 'Password must not exceed 128 characters'
                                },
                                pattern: {
                                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                                    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
                                }
                            })}
                        />
                        {errors.password && (
                            <span className="error-message">{errors.password.message}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm New Password *</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Confirm your new password"
                            {...register('confirmPassword', {
                                required: 'Please confirm your password',
                                validate: (value) => value === password || 'Passwords do not match'
                            })}
                        />
                        {errors.confirmPassword && (
                            <span className="error-message">{errors.confirmPassword.message}</span>
                        )}
                    </div>

                    <div className="form-buttons">
                        <button type="submit" className="save-btn">
                            <FaCheck /> {needsPasswordSetup ? 'Set Password' : 'Update Password'}
                        </button>
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => {
                                setShowPasswordForm(false);
                                reset();
                            }}
                        >
                            <FaTimes /> Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <form className="edit-form" onSubmit={handleSubmitDeactivate(onDeactivateSubmit)}>
                    <div className="warning-box">
                        <h4 className="warning-title">
                            ⚠️ Warning: Account Deactivation
                        </h4>
                        <p className="warning-text">
                            Deactivating your account will permanently disable your access. To reactivate, you must contact the administrator.
                        </p>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Enter Current Password to Confirm *</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter your current password"
                            {...registerDeactivate('currentPassword', {
                                required: 'Password is required to deactivate your account'
                            })}
                        />
                        {deactivateErrors.currentPassword && (
                            <span className="error-message">{deactivateErrors.currentPassword.message}</span>
                        )}
                    </div>

                    <div className="form-buttons">
                        <button 
                            type="submit" 
                            className="save-btn"
                            style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}
                        >
                            <FaCheck /> Deactivate Account
                        </button>
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => {
                                setShowDeactivateForm(false);
                                resetDeactivate();
                            }}
                        >
                            <FaTimes /> Cancel
                        </button>
                    </div>
                </form>
            )}
        </>
    )
}

export default Profile

