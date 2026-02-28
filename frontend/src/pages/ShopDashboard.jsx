import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import {
    FiPackage, FiPlus, FiEdit2, FiTrash2, FiBell,
    FiAlertTriangle, FiCheckCircle, FiRefreshCw, FiUpload
} from 'react-icons/fi';


const CATEGORIES = [
    'Nitrogen Fertilizer', 'Phosphorus Fertilizer', 'Potassium Fertilizer',
    'Organic Fertilizer', 'Bio Fertilizer', 'Micronutrient', 'Pesticide',
    'Seed', 'Growth Promoter', 'Other'
];

const EMPTY_PRODUCT = {
    name: '', description: '', price: '', originalPrice: '',
    category: 'Nitrogen Fertilizer', brand: '', weight: '',
    stock: '', featured: false, image: ''
};

export default function ShopDashboard() {
    const { user, isShop, isAdmin } = useAuth();
    const navigate = useNavigate();

    const [tab, setTab] = useState('orders'); // orders | products | notify | store
    const [store, setStore] = useState(null);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Product modal state
    const [showProductModal, setShowProductModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
    const [savingProduct, setSavingProduct] = useState(false);

    // Notify modal state
    const [showNotifyModal, setShowNotifyModal] = useState(false);
    const [notifyForm, setNotifyForm] = useState({ customerId: '', message: '', productName: '' });
    const [sendingNotif, setSendingNotif] = useState(false);
    const [uploadingImg, setUploadingImg] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!user || (!isShop && !isAdmin && !(user.role === 'consumer' && user.storeId))) {
            navigate('/login');
            return;
        }
        fetchAll();
    }, [user]);

    const fetchAll = async () => {
        setLoading(true);
        setError('');
        try {
            const [storeRes, ordersRes, productsRes] = await Promise.all([
                api.get('/stores/my'),
                api.get('/orders/store'),
                api.get('/products/my')
            ]);
            setStore(storeRes.data);
            setOrders(ordersRes.data);
            setProducts(productsRes.data.products || productsRes.data);

            // Build unique customers from orders
            const custMap = {};
            (ordersRes.data || []).forEach(o => {
                if (o.user && o.user._id) {
                    custMap[o.user._id] = o.user;
                }
            });
            setCustomers(Object.values(custMap));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load shop data');
        } finally {
            setLoading(false);
        }
    };

    /* ---- Product Management ---- */
    const openAddProduct = () => {
        setEditProduct(null);
        setProductForm(EMPTY_PRODUCT);
        setShowProductModal(true);
    };

    const openEditProduct = (p) => {
        setEditProduct(p);
        setProductForm({
            name: p.name, description: p.description, price: p.price,
            originalPrice: p.originalPrice || '', category: p.category,
            brand: p.brand || '', weight: p.weight || '',
            stock: p.stock, featured: p.featured, image: p.image || ''
        });
        setShowProductModal(true);
    };

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        setSavingProduct(true);
        setError('');
        try {
            const payload = {
                ...productForm,
                price: Number(productForm.price),
                originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
                stock: Number(productForm.stock)
            };
            if (editProduct) {
                await api.put(`/products/${editProduct._id}`, payload);
                setSuccess('Product updated successfully!');
            } else {
                await api.post('/products', payload);
                setSuccess('Product added successfully!');
            }
            setShowProductModal(false);
            fetchAll();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save product');
        } finally {
            setSavingProduct(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingImg(true);
        try {
            const formData = new FormData();
            formData.append('image', file);
            const { data } = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // Always build a full absolute URL so customers can load the image from the backend
            const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            const backendBase = rawBase.replace(/\/api$/, '');
            const fullUrl = data.url.startsWith('http') ? data.url : backendBase + data.url;
            setProductForm(prev => ({ ...prev, image: fullUrl }));
            setSuccess('Image uploaded!');
        } catch (err) {
            setError('Image upload failed — try pasting a URL instead.');
        } finally {
            setUploadingImg(false);
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!confirm('Delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            setSuccess('Product deleted');
            fetchAll();
        } catch (err) {
            setError(err.response?.data?.message || 'Delete failed');
        }
    };

    /* ---- Order Status ---- */
    const handleStatusChange = async (orderId, status) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status });
            setSuccess('Order status updated!');
            fetchAll();
        } catch (err) {
            setError('Failed to update order status');
        }
    };

    /* ---- Notify Customer ---- */
    const handleSendNotif = async (e) => {
        e.preventDefault();
        setSendingNotif(true);
        setError('');
        try {
            await api.post('/orders/notify-customer', notifyForm);
            setSuccess('Notification sent!');
            setShowNotifyModal(false);
            setNotifyForm({ customerId: '', message: '', productName: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send notification');
        } finally {
            setSendingNotif(false);
        }
    };

    const lowStock = products.filter(p => p.stock <= 5);
    const pendingOrders = orders.filter(o => o.status === 'Pending');
    const todayRevenue = orders
        .filter(o => {
            const d = new Date(o.createdAt);
            const today = new Date();
            return d.toDateString() === today.toDateString();
        })
        .reduce((sum, o) => sum + o.totalAmount, 0);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', flexDirection: 'column', gap: '16px' }}>
                <div className="spinner" />
                <p>Loading your shop...</p>
            </div>
        );
    }

    const STATUS_COLORS = {
        Pending: '#f59e0b', Confirmed: '#3b82f6', Shipped: '#8b5cf6',
        Delivered: '#10b981', Cancelled: '#ef4444'
    };

    return (
        <div className="admin-page">
            <div className="container">

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '4px' }}>
                            🏪 {store?.name || 'My Shop'}
                        </h1>
                        <p style={{ color: 'var(--text-muted)' }}>
                            📍 {store?.address?.city}, {store?.address?.state} • 📞 {store?.phone}
                        </p>
                    </div>
                    <button className="btn btn-primary" onClick={() => { setShowNotifyModal(true); }}>
                        <FiBell /> Notify Customer
                    </button>
                </div>

                {error && <div className="form-error" style={{ marginBottom: '16px' }}>{error}</div>}
                {success && (
                    <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '16px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiCheckCircle /> {success}
                    </div>
                )}

                {/* Stats Cards */}
                <div className="admin-stats-grid" style={{ gap: '16px', marginBottom: '32px' }}>
                    {[
                        { label: 'Total Orders', value: orders.length, icon: '📦', color: '#3b82f6' },
                        { label: 'Pending Orders', value: pendingOrders.length, icon: '⏳', color: '#f59e0b' },
                        { label: "Today's Revenue", value: `₹${todayRevenue}`, icon: '💰', color: '#10b981' },
                        { label: 'Low Stock Items', value: lowStock.length, icon: '⚠️', color: '#ef4444' },
                    ].map((s, i) => (
                        <div key={i} className="admin-stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
                            <div className="stat-icon" style={{ fontSize: '1.5rem' }}>{s.icon}</div>
                            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Low Stock Alert */}
                {lowStock.length > 0 && (
                    <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '24px' }}>
                        <div style={{ fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                            <FiAlertTriangle /> Low Stock Alert
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {lowStock.map(p => (
                                <span key={p._id} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>
                                    {p.name} — {p.stock} left
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                    {[
                        { key: 'orders', label: '📦 Orders' },
                        { key: 'products', label: '🌿 Products' },
                        { key: 'customers', label: '👥 Customers' },
                    ].map(t => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`btn ${tab === t.key ? 'btn-primary' : 'btn-outline'}`}
                            style={{ padding: '8px 20px' }}
                        >
                            {t.label}
                        </button>
                    ))}
                    <button className="btn btn-outline" onClick={fetchAll} style={{ marginLeft: 'auto', padding: '8px 16px' }}>
                        <FiRefreshCw /> Refresh
                    </button>
                </div>

                {/* ===== ORDERS TAB ===== */}
                {tab === 'orders' && (
                    <div>
                        <h2 style={{ marginBottom: '16px' }}>All Orders</h2>
                        {orders.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📦</div>
                                <p>No orders yet. Customers haven't ordered from your store.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {orders.map(order => (
                                    <div key={order._id} className="admin-section" style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                                            <div>
                                                <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                                                    Order #{order._id.slice(-6).toUpperCase()}
                                                </div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                                    👤 {order.user?.name} • {order.user?.phone || order.user?.email}
                                                </div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                                    📅 {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                                {order.expectedDeliveryDate && (
                                                    <div style={{ color: '#10b981', fontSize: '0.83rem', fontWeight: 600 }}>
                                                        🚚 Expected Delivery: {new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} (Same Day / Next Day)
                                                    </div>
                                                )}
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary-400)' }}>₹{order.totalAmount}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                    {order.paymentMethod}
                                                    {order.paymentMethod === 'EMI' && order.emiDetails && (
                                                        <span> • ₹{order.emiDetails.monthlyAmount}/mo × {order.emiDetails.months}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                            {order.items.map(item => (
                                                <span key={item._id} style={{ background: 'var(--bg-tertiary)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.85rem' }}>
                                                    {item.name} × {item.quantity}
                                                </span>
                                            ))}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                            <span style={{
                                                padding: '4px 14px', borderRadius: '20px', fontSize: '0.83rem', fontWeight: 700,
                                                background: `${STATUS_COLORS[order.status]}22`, color: STATUS_COLORS[order.status]
                                            }}>
                                                {order.status}
                                            </span>
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                className="form-input"
                                                style={{ padding: '4px 10px', fontSize: '0.85rem', flex: 'none', width: 'auto', background: 'var(--bg-secondary)' }}
                                            >
                                                {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ===== PRODUCTS TAB ===== */}
                {tab === 'products' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h2>My Products ({products.length})</h2>
                            <button className="btn btn-primary" onClick={openAddProduct}><FiPlus /> Add Product</button>
                        </div>
                        {products.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🌿</div>
                                <p>No products yet. Add your first product!</p>
                                <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={openAddProduct}><FiPlus /> Add Product</button>
                            </div>
                        ) : (
                            <div className="admin-table-wrapper">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>Category</th>
                                            <th>Price</th>
                                            <th>Stock</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map(p => (
                                            <tr key={p._id}>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <img src={p.image || 'https://via.placeholder.com/40x40?text=F'} alt={p.name} style={{ width: 40, height: 40, borderRadius: '8px', objectFit: 'cover' }} />
                                                        <div>
                                                            <div style={{ fontWeight: 600 }}>{p.name}</div>
                                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.brand}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ fontSize: '0.85rem' }}>{p.category}</td>
                                                <td style={{ fontWeight: 700, color: 'var(--primary-400)' }}>₹{p.price}</td>
                                                <td>
                                                    <span style={{
                                                        fontWeight: 700,
                                                        color: p.stock <= 5 ? '#ef4444' : p.stock <= 15 ? '#f59e0b' : '#10b981'
                                                    }}>
                                                        {p.stock} {p.stock <= 5 && '⚠️'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => openEditProduct(p)}>
                                                            <FiEdit2 />
                                                        </button>
                                                        <button
                                                            style={{ padding: '6px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-md)', color: '#ef4444', cursor: 'pointer' }}
                                                            onClick={() => handleDeleteProduct(p._id)}
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ===== CUSTOMERS TAB ===== */}
                {tab === 'customers' && (
                    <div>
                        <h2 style={{ marginBottom: '16px' }}>Customers ({customers.length})</h2>
                        {customers.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>👥</div>
                                <p>No customers yet. Customers who order from your store will appear here.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {customers.map(c => (
                                    <div key={c._id} className="admin-section" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                        <div>
                                            <div style={{ fontWeight: 700 }}>{c.name}</div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{c.email} {c.phone && `• ${c.phone}`}</div>
                                        </div>
                                        <button
                                            className="btn btn-outline"
                                            style={{ padding: '6px 16px', fontSize: '0.85rem' }}
                                            onClick={() => {
                                                setNotifyForm({ customerId: c._id, message: '', productName: '' });
                                                setShowNotifyModal(true);
                                            }}
                                        >
                                            <FiBell /> Notify
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>

            {/* ====== ADD/EDIT PRODUCT MODAL ====== */}
            {showProductModal && (
                <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 style={{ marginBottom: '20px' }}>{editProduct ? '✏️ Edit Product' : '✅ Add New Product'}</h2>
                        {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}
                        <form onSubmit={handleSaveProduct}>
                            <div className="form-group">
                                <label>Product Name *</label>
                                <input className="form-input" placeholder="e.g. Urea Fertilizer 50kg" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Description *</label>
                                <textarea className="form-input" rows={3} placeholder="Product description" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} required style={{ resize: 'vertical' }} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <input type="number" className="form-input" placeholder="0" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} required min={0} />
                                </div>
                                <div className="form-group">
                                    <label>Original Price (₹)</label>
                                    <input type="number" className="form-input" placeholder="MRP" value={productForm.originalPrice} onChange={e => setProductForm({ ...productForm, originalPrice: e.target.value })} min={0} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Category *</label>
                                <select className="form-input" value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })}>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Brand</label>
                                    <input className="form-input" placeholder="Brand name" value={productForm.brand} onChange={e => setProductForm({ ...productForm, brand: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Weight/Size</label>
                                    <input className="form-input" placeholder="e.g. 50 kg" value={productForm.weight} onChange={e => setProductForm({ ...productForm, weight: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Stock Quantity *</label>
                                    <input type="number" className="form-input" placeholder="Available units" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} required min={0} />
                                </div>
                                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                                    <label>Product Photo</label>
                                    {/* Hidden file input */}
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={handleImageUpload}
                                    />
                                    <button
                                        type="button"
                                        className="img-upload-btn"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploadingImg}
                                    >
                                        <FiUpload style={{ display: 'inline', marginRight: '8px' }} />
                                        {uploadingImg ? 'Uploading...' : '📷 Upload Photo from your device'}
                                    </button>
                                    {productForm.image && (
                                        <img src={productForm.image} alt="Preview" className="img-upload-preview" />
                                    )}
                                    <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>— or paste an image URL —</div>
                                    <input
                                        className="form-input"
                                        placeholder="https://... (optional)"
                                        value={productForm.image}
                                        onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                                        style={{ marginTop: '6px' }}
                                    />
                                </div>
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', cursor: 'pointer' }}>
                                <input type="checkbox" checked={productForm.featured} onChange={e => setProductForm({ ...productForm, featured: e.target.checked })} />
                                <span>Mark as Featured Product</span>
                            </label>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowProductModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={savingProduct}>
                                    {savingProduct ? 'Saving...' : (editProduct ? '✅ Update Product' : '✅ Add Product')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ====== NOTIFY CUSTOMER MODAL ====== */}
            {showNotifyModal && (
                <div className="modal-overlay" onClick={() => setShowNotifyModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
                        <h2 style={{ marginBottom: '20px' }}>🔔 Notify Customer</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
                            Send a stock update or important message to a customer.
                        </p>
                        {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}
                        <form onSubmit={handleSendNotif}>
                            <div className="form-group">
                                <label>Select Customer *</label>
                                <select
                                    className="form-input"
                                    value={notifyForm.customerId}
                                    onChange={e => setNotifyForm({ ...notifyForm, customerId: e.target.value })}
                                    required
                                >
                                    <option value="">Choose a customer...</option>
                                    {customers.map(c => (
                                        <option key={c._id} value={c._id}>{c.name} — {c.email}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Product Name (optional)</label>
                                <input
                                    className="form-input"
                                    placeholder="e.g. Urea Fertilizer"
                                    value={notifyForm.productName}
                                    onChange={e => setNotifyForm({ ...notifyForm, productName: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Message *</label>
                                <textarea
                                    className="form-input"
                                    rows={3}
                                    placeholder="e.g. Your requested product is now back in stock! Visit our store to purchase."
                                    value={notifyForm.message}
                                    onChange={e => setNotifyForm({ ...notifyForm, message: e.target.value })}
                                    required
                                    style={{ resize: 'vertical' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                                {[
                                    'Your product is back in stock! Visit us to collect.',
                                    'Sorry, the item you requested is currently unavailable.',
                                    'New stock has arrived! Order now for same-day delivery.',
                                ].map(msg => (
                                    <button
                                        type="button"
                                        key={msg}
                                        onClick={() => setNotifyForm({ ...notifyForm, message: msg })}
                                        style={{
                                            background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                                            borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem',
                                            cursor: 'pointer', color: 'var(--text-secondary)', textAlign: 'left'
                                        }}
                                    >
                                        {msg.length > 40 ? msg.slice(0, 40) + '…' : msg}
                                    </button>
                                ))}
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={() => setShowNotifyModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={sendingNotif}>
                                    {sendingNotif ? 'Sending...' : '📤 Send Notification'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
