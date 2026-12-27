import React, { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom';
import MetaData from '../Layout/MetaData'
import Loader from '../Layout/Loader'
import Sidebar from './Layout/SideBar'
import { getToken } from '../Utils/helpers';
import axios from 'axios'
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Box, Button, TextField, FormControl, InputLabel, Select, MenuItem, Checkbox, FormControlLabel, Paper, Typography, Grid } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Dashboard = () => {
    const [products, setProducts] = useState([])
    const [error, setError] = useState('')
    const [orders, setOrders] = useState([])
    const [users, setUsers] = useState([])
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [totalAmount, setTotalAmount] = useState(0)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Date range filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    
    // Chart selection for PDF export
    const [selectedCharts, setSelectedCharts] = useState({
        sales: true,
        yearlySales: true,
        products: true,
        categories: true,
        orderStatus: true
    });
    
    // Chart refs for PDF export
    const salesChartRef = useRef(null);
    const yearlySalesChartRef = useRef(null);
    const productsChartRef = useRef(null);
    const categoriesChartRef = useRef(null);
    const orderStatusChartRef = useRef(null);

    // Chart data from API
    const [monthlySalesData, setMonthlySalesData] = useState([]);
    const [yearlySalesData, setYearlySalesData] = useState([]);
    const [topProductsData, setTopProductsData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [orderStatusData, setOrderStatusData] = useState([]);
    const [outOfStockCount, setOutOfStockCount] = useState(0);

    // Fetch all dashboard data from the new API endpoint
    const fetchDashboardData = async () => {
        try {
            const params = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const { data } = await axios.get(
                `${import.meta.env.VITE_API}/admin/dashboard`,
                { 
                    params,
                    headers: {
                        'Authorization': `Bearer ${getToken()}`
                    }
                }
            );

            if (data.success) {
                // Set stats
                const stats = data.data.stats;
                setTotalAmount(stats.totalSales || 0);
                
                // Set counts for cards
                setProducts(Array(stats.totalProducts).fill({})); // Create dummy array for count
                setOrders(Array(stats.totalOrders).fill({}));
                setUsers(Array(stats.totalUsers).fill({}));
                
                // Store the actual chart data
                setMonthlySalesData(data.data.monthlySales || []);
                setYearlySalesData(data.data.yearlySales || []); // NEW: Yearly sales data
                setTopProductsData(data.data.topProducts || []);
                setCategoryData(data.data.categoryDistribution || []);
                setOrderStatusData(data.data.orderStatusDistribution || []);
                
                // Store out of stock count
                setOutOfStockCount(stats.outOfStock || 0);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            toast.error('Error loading dashboard data');
        }
    }

    // Chart data functions now return data from API
    const getSalesChartData = () => {
        return monthlySalesData;
    }

    const getYearlySalesChartData = () => {
        return yearlySalesData;
    }

    const getMostOrderedProductsData = () => {
        return topProductsData;
    }

    const getCategoryChartData = () => {
        return categoryData;
    }

    const getOrderStatusChartData = () => {
        return orderStatusData;
    }

    // Colors for pie charts
    const COLORS = ['#495057', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40'];

    // Export charts to PDF
    const exportToPDF = async () => {
        const pdf = new jsPDF('p', 'mm', 'a4');
        let yPosition = 20;
        
        pdf.setFontSize(18);
        pdf.text('Dashboard Report', 105, yPosition, { align: 'center' });
        yPosition += 10;
        
        pdf.setFontSize(11);
        pdf.text(`Generated: ${new Date().toLocaleString()}`, 105, yPosition, { align: 'center' });
        yPosition += 5;
        
        if (startDate || endDate) {
            const dateRange = `Date Range: ${startDate || 'Start'} to ${endDate || 'End'}`;
            pdf.text(dateRange, 105, yPosition, { align: 'center' });
            yPosition += 10;
        } else {
            yPosition += 10;
        }
        
        const charts = [
            { ref: salesChartRef, selected: selectedCharts.sales, title: 'Monthly Sales' },
            { ref: yearlySalesChartRef, selected: selectedCharts.yearlySales, title: 'Yearly Sales' },
            { ref: productsChartRef, selected: selectedCharts.products, title: 'Most Ordered Products' },
            { ref: categoriesChartRef, selected: selectedCharts.categories, title: 'Product Categories' },
            { ref: orderStatusChartRef, selected: selectedCharts.orderStatus, title: 'Order Status' }
        ];
        
        for (const chart of charts) {
            if (chart.selected && chart.ref.current) {
                const canvas = await html2canvas(chart.ref.current);
                const imgData = canvas.toDataURL('image/png');
                
                if (yPosition > 250) {
                    pdf.addPage();
                    yPosition = 20;
                }
                
                pdf.setFontSize(14);
                pdf.text(chart.title, 105, yPosition, { align: 'center' });
                yPosition += 10;
                
                const imgWidth = 170;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight);
                yPosition += imgHeight + 15;
            }
        }
        
        pdf.save(`dashboard_report_${new Date().toISOString().split('T')[0]}.pdf`);
        toast.success('Dashboard exported to PDF');
    }

    // Auto-open sidebar on desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 992) {
                setIsSidebarOpen(true);
            } else {
                setIsSidebarOpen(false);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);
            await fetchDashboardData();
            setLoading(false);
        };
        
        loadDashboard();
    }, [startDate, endDate])

    return (
        <>
            <MetaData title={'Admin Dashboard'} />
            
            <div className="admin-layout">
                {/* Hamburger menu button */}
                <button 
                    className="sidebar-toggle-btn"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <i className="fa fa-bars"></i>
                </button>

                {/* Sidebar */}
                <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

                {/* Main Content */}
                <div className={`admin-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
                    <Box sx={{
                        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                        minHeight: '100vh',
                        p: { xs: 2, md: 3 }
                    }}>
                        <div className="container-fluid">
                            <Typography variant="h4" sx={{ mb: 4, fontWeight: 800, color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📊 Dashboard</Typography>

                        {loading ? <Loader /> : (
                            <>
                                {/* Stats Cards */}
                                <Grid container spacing={3} sx={{ mb: 4 }}>
                                    <Grid item xs={12}>
                                        <Paper sx={{
                                            background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                            p: 3,
                                            borderRadius: '14px',
                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                                transform: 'translateY(-3px)'
                                            }
                                        }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h6" sx={{ color: '#DEE2E6', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase', mb: 1 }}>💰 Total Sales</Typography>
                                                <Typography variant="h3" sx={{ color: '#ffffff', fontWeight: 800 }}>₱{totalAmount.toFixed ? totalAmount.toFixed(2) : '0.00'}</Typography>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                </Grid>

                                <Grid container spacing={3} sx={{ mb: 4 }}>
                                    {/* Products Card */}
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Paper sx={{
                                            bgcolor: '#ffffff',
                                            border: '1px solid #DEE2E6',
                                            borderRadius: '14px',
                                            p: 3,
                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                                transform: 'translateY(-3px)'
                                            }
                                        }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h5" sx={{ color: '#495057', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase', mb: 1 }}>📦 Products</Typography>
                                                <Typography variant="h3" sx={{ color: '#28a745', fontWeight: 800, mb: 2 }}>{products.length}</Typography>
                                                <Button 
                                                    component={Link} 
                                                    to="/admin/products" 
                                                    variant="outlined" 
                                                    size="small"
                                                    sx={{
                                                        color: '#495057',
                                                        borderColor: '#495057',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            background: '#495057',
                                                            color: '#ffffff',
                                                            transform: 'translateY(-2px)'
                                                        }
                                                    }}
                                                >
                                                    View Details →
                                                </Button>
                                            </Box>
                                        </Paper>
                                    </Grid>

                                    {/* Orders Card */}
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Paper sx={{
                                            bgcolor: '#ffffff',
                                            border: '1px solid #DEE2E6',
                                            borderRadius: '14px',
                                            p: 3,
                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                                transform: 'translateY(-3px)'
                                            }
                                        }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h5" sx={{ color: '#495057', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase', mb: 1 }}>📋 Orders</Typography>
                                                <Typography variant="h3" sx={{ color: '#dc3545', fontWeight: 800, mb: 2 }}>{orders.length}</Typography>
                                                <Button 
                                                    component={Link} 
                                                    to="/admin/orders" 
                                                    variant="outlined" 
                                                    size="small"
                                                    sx={{
                                                        color: '#495057',
                                                        borderColor: '#495057',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            background: '#495057',
                                                            color: '#ffffff',
                                                            transform: 'translateY(-2px)'
                                                        }
                                                    }}
                                                >
                                                    View Details →
                                                </Button>
                                            </Box>
                                        </Paper>
                                    </Grid>

                                    {/* Users Card */}
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Paper sx={{
                                            bgcolor: '#ffffff',
                                            border: '1px solid #DEE2E6',
                                            borderRadius: '14px',
                                            p: 3,
                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                                transform: 'translateY(-3px)'
                                            }
                                        }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h5" sx={{ color: '#495057', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase', mb: 1 }}>👥 Users</Typography>
                                                <Typography variant="h3" sx={{ color: '#17a2b8', fontWeight: 800, mb: 2 }}>{users.length}</Typography>
                                                <Button 
                                                    component={Link} 
                                                    to="/admin/users" 
                                                    variant="outlined" 
                                                    size="small"
                                                    sx={{
                                                        color: '#495057',
                                                        borderColor: '#495057',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            background: '#495057',
                                                            color: '#ffffff',
                                                            transform: 'translateY(-2px)'
                                                        }
                                                    }}
                                                >
                                                    View Details →
                                                </Button>
                                            </Box>
                                        </Paper>
                                    </Grid>

                                    {/* Out of Stock Card */}
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Paper sx={{
                                            bgcolor: '#ffffff',
                                            border: '1px solid #DEE2E6',
                                            borderRadius: '14px',
                                            p: 3,
                                            boxShadow: '0 2px 8px rgba(73, 80, 87, 0.08)',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                boxShadow: '0 12px 32px rgba(73, 80, 87, 0.15)',
                                                transform: 'translateY(-3px)'
                                            }
                                        }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h5" sx={{ color: '#495057', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase', mb: 1 }}>⚠️ Out of Stock</Typography>
                                                <Typography variant="h3" sx={{ color: '#ffc107', fontWeight: 800 }}>{outOfStockCount}</Typography>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                </Grid>

                                {/* Date Range Filter & Export */}
                                <Paper sx={{ p: 3, mb: 4, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} md={3}>
                                            <TextField
                                                label="📅 Start Date"
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                InputLabelProps={{ shrink: true }}
                                                fullWidth
                                                size="small"
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: '#1a1a1a',
                                                        borderRadius: '8px',
                                                        '& fieldset': { borderColor: '#3d3d3d' },
                                                        '&:hover fieldset': { borderColor: '#555' },
                                                        '&.Mui-focused fieldset': { borderColor: '#888' },
                                                        color: '#ffffff'
                                                    },
                                                    '& .MuiInputLabel-root': { color: '#999', fontWeight: 700 },
                                                    '& .MuiOutlinedInput-input': { color: '#ffffff' }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={3}>
                                            <TextField
                                                label="📅 End Date"
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                InputLabelProps={{ shrink: true }}
                                                fullWidth
                                                size="small"
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        bgcolor: '#1a1a1a',
                                                        borderRadius: '8px',
                                                        '& fieldset': { borderColor: '#3d3d3d' },
                                                        '&:hover fieldset': { borderColor: '#555' },
                                                        '&.Mui-focused fieldset': { borderColor: '#888' },
                                                        color: '#ffffff'
                                                    },
                                                    '& .MuiInputLabel-root': { color: '#999', fontWeight: 700 },
                                                    '& .MuiOutlinedInput-input': { color: '#ffffff' }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => { setStartDate(''); setEndDate(''); }}
                                                    sx={{
                                                        color: '#495057',
                                                        borderColor: '#495057',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        fontSize: '0.75rem',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            background: '#495057',
                                                            color: '#ffffff',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 4px 12px rgba(73, 80, 87, 0.2)'
                                                        }
                                                    }}
                                                >
                                                    🔄 Clear Filters
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    startIcon={<PictureAsPdfIcon />}
                                                    onClick={exportToPDF}
                                                    size="small"
                                                    sx={{
                                                        background: 'linear-gradient(135deg, #495057 0%, #343A40 100%)',
                                                        color: '#ffffff',
                                                        fontWeight: 700,
                                                        textTransform: 'uppercase',
                                                        fontSize: '0.75rem',
                                                        transition: 'all 0.3s ease',
                                                        '&:hover': {
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 4px 12px rgba(73, 80, 87, 0.3)'
                                                        }
                                                    }}
                                                >
                                                    📄 Export PDF
                                                </Button>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Typography variant="subtitle2" sx={{ mb: 2, color: '#ffffff', fontWeight: 700, letterSpacing: '0.3px', textTransform: 'uppercase' }}>📊 Select Charts to Export:</Typography>
                                            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                                <FormControlLabel
                                                    control={<Checkbox checked={selectedCharts.sales} onChange={(e) => setSelectedCharts({...selectedCharts, sales: e.target.checked})} />}
                                                    label={<Typography sx={{ fontWeight: 600, color: '#ccc' }}>📈 Monthly Sales</Typography>}
                                                />
                                                <FormControlLabel
                                                    control={<Checkbox checked={selectedCharts.yearlySales} onChange={(e) => setSelectedCharts({...selectedCharts, yearlySales: e.target.checked})} />}
                                                    label={<Typography sx={{ fontWeight: 600, color: '#ccc' }}>📊 Yearly Sales</Typography>}
                                                />
                                                <FormControlLabel
                                                    control={<Checkbox checked={selectedCharts.products} onChange={(e) => setSelectedCharts({...selectedCharts, products: e.target.checked})} />}
                                                    label={<Typography sx={{ fontWeight: 600, color: '#ccc' }}>🛍️ Products Chart</Typography>}
                                                />
                                                <FormControlLabel
                                                    control={<Checkbox checked={selectedCharts.categories} onChange={(e) => setSelectedCharts({...selectedCharts, categories: e.target.checked})} />}
                                                    label={<Typography sx={{ fontWeight: 600, color: '#ccc' }}>🏷️ Categories Chart</Typography>}
                                                />
                                                <FormControlLabel
                                                    control={<Checkbox checked={selectedCharts.orderStatus} onChange={(e) => setSelectedCharts({...selectedCharts, orderStatus: e.target.checked})} />}
                                                    label={<Typography sx={{ fontWeight: 600, color: '#ccc' }}>📋 Order Status Chart</Typography>}
                                                />
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Paper>

                                {/* Charts */}
                                <Grid container spacing={3}>
                                    {/* Monthly Sales Chart */}
                                    <Grid item xs={12}>
                                        <Paper ref={salesChartRef} sx={{ p: 3, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                                                📈 Monthly Sales
                                            </Typography>
                                            <ResponsiveContainer width="100%" height={500}>
                                                <LineChart data={getSalesChartData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#3d3d3d" />
                                                    <XAxis dataKey="month" stroke="#888" />
                                                    <YAxis stroke="#888" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #3d3d3d', borderRadius: '8px', color: '#fff' }}
                                                        labelStyle={{ color: '#fff' }}
                                                    />
                                                    <Legend wrapperStyle={{ color: '#888', fontWeight: 700 }} />
                                                    <Line 
                                                        type="monotone" 
                                                        dataKey="sales" 
                                                        stroke="#64b5f6" 
                                                        strokeWidth={3}
                                                        fill="#64b5f6"
                                                        name="Sales (₱)"
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </Paper>
                                    </Grid>

                                    {/* Yearly Sales Chart */}
                                    <Grid item xs={12}>
                                        <Paper ref={yearlySalesChartRef} sx={{ p: 3, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                                                📊 Yearly Sales
                                            </Typography>
                                            <ResponsiveContainer width="100%" height={500}>
                                                <BarChart data={getYearlySalesChartData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#3d3d3d" />
                                                    <XAxis dataKey="year" stroke="#888" />
                                                    <YAxis stroke="#888" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #3d3d3d', borderRadius: '8px', color: '#fff' }}
                                                        labelStyle={{ color: '#fff' }}
                                                    />
                                                    <Legend wrapperStyle={{ color: '#888', fontWeight: 700 }} />
                                                    <Bar 
                                                        dataKey="sales" 
                                                        fill="#81c784" 
                                                        name="Sales (₱)"
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </Paper>
                                    </Grid>

                                    {/* Most Ordered Products Chart */}
                                    <Grid item xs={12}>
                                        <Paper ref={productsChartRef} sx={{ p: 3, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                                                🛍️ Most Ordered Products (Top 10)
                                            </Typography>
                                            <ResponsiveContainer width="100%" height={500}>
                                                <BarChart data={getMostOrderedProductsData()}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#3d3d3d" />
                                                    <XAxis 
                                                        dataKey="name" 
                                                        stroke="#888" 
                                                        angle={-45}
                                                        textAnchor="end"
                                                        height={100}
                                                    />
                                                    <YAxis stroke="#888" />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #3d3d3d', borderRadius: '8px', color: '#fff' }}
                                                        labelStyle={{ color: '#fff' }}
                                                    />
                                                    <Legend wrapperStyle={{ color: '#888', fontWeight: 700 }} />
                                                    <Bar dataKey="units" fill="#ffa726" name="Units Sold" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </Paper>
                                    </Grid>

                                    {/* Product Categories Chart */}
                                    <Grid item xs={12}>
                                        <Paper ref={categoriesChartRef} sx={{ p: 3, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                                                🏷️ Product Categories Distribution
                                            </Typography>
                                            <ResponsiveContainer width="100%" height={500}>
                                                <PieChart>
                                                    <Pie
                                                        data={getCategoryChartData()}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={120}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {getCategoryChartData().map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #3d3d3d', borderRadius: '8px', color: '#fff' }}
                                                    />
                                                    <Legend wrapperStyle={{ color: '#888', fontWeight: 700 }} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Paper>
                                    </Grid>

                                    {/* Order Status Chart */}
                                    <Grid item xs={12}>
                                        <Paper ref={orderStatusChartRef} sx={{ p: 3, bgcolor: '#252525', border: '1px solid #3d3d3d', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>
                                            <Typography variant="h6" gutterBottom sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                                                📋 Order Status Distribution
                                            </Typography>
                                            <ResponsiveContainer width="100%" height={500}>
                                                <PieChart>
                                                    <Pie
                                                        data={getOrderStatusChartData()}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={120}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {getOrderStatusChartData().map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #3d3d3d', borderRadius: '8px', color: '#fff' }}
                                                    />
                                                    <Legend wrapperStyle={{ color: '#888', fontWeight: 700 }} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </>
                        )}
                        </div>
                    </Box>
                </div>
            </div>
        </>
    )
}

export default Dashboard

