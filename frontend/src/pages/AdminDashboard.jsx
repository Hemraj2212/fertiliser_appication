import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit2, FiTrash2, FiPackage, FiDollarSign, FiUsers, FiShoppingBag } from 'react-icons/fi';

const categoryOptions = ['Nitrogen Fertilizer', 'Phosphorus Fertilizer', 'Potassium Fertilizer', 'Organic Fertilizer', 'Bio Fertilizer', 'Micronutrient', 'Pesticide', 'Seed', 'Growth Promoter', 'Other'];

export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [toast, setToast] = useState('');
    const [form, setForm] = useState({
        name: '', description: '', price: '', originalPrice: '', category: 'Other',
        image: '', brand: '', weight: '', stock: '', featured: false
    });

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        try {
            const [prodRes, ordRes] = await Promise.all([
                api.get('/products?limit=100'),
                api.get('/orders')
            ]);
            setProducts(prodRes.data.products || []);
            setOrders(ordRes.data || []);
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
            if (form.originalPrice) payload.originalPrice = Number(form.originalPrice);

            if (editId) {
                await api.put(`/products/${editId}`, payload);
                setToast('Product updated!');
            } else {
                await api.post('/products', payload);
                setToast('Product added!');
            }
            setShowForm(false);
            setEditId(null);
            setForm({ name: '', description: '', price: '', originalPrice: '', category: 'Other', image: '', brand: '', weight: '', stock: '', featured: false });
            fetchData();
            setTimeout(() => setToast(''), 3000);
        } catch (err) {
            setToast('Error: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleEdit = (product) => {
        setForm({
            name: product.name, description: product.description, price: product.price,
            originalPrice: product.originalPrice || '', category: product.category,
            image: product.image, brand: product.brand, weight: product.weight,
            stock: product.stock, featured: product.featured
        });
        setEditId(product._id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchData();
            setToast('Product deleted!');
            setTimeout(() => setToast(''), 3000);
        } catch (err) {
            setToast('Error deleting product');
        }
    };

    const handleStatusUpdate = async (orderId, status) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status });
            fetchData();
            setToast(`Order status updated to ${status}`);
            setTimeout(() => setToast(''), 3000);
        } catch (err) {
            setToast('Error updating order status');
        }
    };

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    if (loading) return <div className="loading" style={{ minHeight: '60vh' }}><div className="spinner"></div></div>;

    return (
        <div className="admin-page">
            <div className="container">
                <h1>⚙️ Admin Dashboard</h1>
                <p>Manage products, orders, and store data</p>

                {/* Stats */}
                <div className="admin-stats">
                    <div className="admin-stat-card">
                        <FiPackage style={{ fontSize: '1.5rem', color: 'var(--primary-400)', marginBottom: '8px' }} />
                        <div className="admin-stat-value">{products.length}</div>
                        <div className="admin-stat-label">Products</div>
                    </div>
                    <div className="admin-stat-card">
                        <FiShoppingBag style={{ fontSize: '1.5rem', color: 'var(--accent-amber)', marginBottom: '8px' }} />
                        <div className="admin-stat-value">{orders.length}</div>
                        <div className="admin-stat-label">Orders</div>
                    </div>
                    <div className="admin-stat-card">
                        <FiDollarSign style={{ fontSize: '1.5rem', color: 'var(--accent-orange)', marginBottom: '8px' }} />
                        <div className="admin-stat-value">₹{totalRevenue.toLocaleString()}</div>
                        <div className="admin-stat-label">Revenue</div>
                    </div>
                    <div className="admin-stat-card">
                        <FiUsers style={{ fontSize: '1.5rem', color: 'var(--accent-blue)', marginBottom: '8px' }} />
                        <div className="admin-stat-value">{new Set(orders.map(o => o.user?._id || o.user)).size}</div>
                        <div className="admin-stat-label">Customers</div>
                    </div>
                </div>

                {/* Products Management */}
                <div className="admin-section">
                    <div className="admin-section-header">
                        <h2>📦 Products</h2>
                        <button className="btn btn-primary btn-sm" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', description: '', price: '', originalPrice: '', category: 'Other', image: '', brand: '', weight: '', stock: '', featured: false }); }}>
                            <FiPlus /> {showForm ? 'Cancel' : 'Add Product'}
                        </button>
                    </div>

                    {showForm && (
                        <form className="admin-form" onSubmit={handleSubmit}>
                            <h3>{editId ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Product Name *</label>
                                    <input className="form-input" name="name" value={form.name} onChange={handleChange} required placeholder="e.g., Urea (N-46)" />
                                </div>
                                <div className="form-group">
                                    <label>Brand *</label>
                                    <input className="form-input" name="brand" value={form.brand} onChange={handleChange} required placeholder="e.g., IFFCO" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Description *</label>
                                <textarea className="form-input" name="description" value={form.description} onChange={handleChange} required rows={3} placeholder="Product description..." style={{ resize: 'vertical' }} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <input type="number" className="form-input" name="price" value={form.price} onChange={handleChange} required min="0" />
                                </div>
                                <div className="form-group">
                                    <label>Original Price (₹)</label>
                                    <input type="number" className="form-input" name="originalPrice" value={form.originalPrice} onChange={handleChange} min="0" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Category *</label>
                                    <select className="form-input" name="category" value={form.category} onChange={handleChange}>
                                        {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Weight</label>
                                    <input className="form-input" name="weight" value={form.weight} onChange={handleChange} placeholder="e.g., 50 kg" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Stock *</label>
                                    <input type="number" className="form-input" name="stock" value={form.stock} onChange={handleChange} required min="0" />
                                </div>
                                <div className="form-group">
                                    <label>Image URL</label>
                                    <input className="form-input" name="image" value={form.image} onChange={handleChange} placeholder="https://..." />
                                </div>
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} id="featured" />
                                <label htmlFor="featured" style={{ margin: 0 }}>Featured Product</label>
                            </div>
                            <button type="submit" className="btn btn-primary">{editId ? 'Update Product' : 'Add Product'}</button>
                        </form>
                    )}

                    <div style={{ overflowX: 'auto' }}>
                        <table className="admin-products-table">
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
                                {products.map((p) => (
                                    <tr key={p._id}>
                                        <td>
                                            <div className="admin-product-name">
                                                <img src={p.image} alt={p.name} className="admin-product-thumb" />
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.brand}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontSize: '0.85rem' }}>{p.category}</td>
                                        <td style={{ fontWeight: 700, color: 'var(--primary-400)' }}>₹{p.price}</td>
                                        <td>
                                            <span style={{ color: p.stock > 10 ? 'var(--primary-400)' : 'var(--accent-red)' }}>{p.stock}</span>
                                        </td>
                                        <td>
                                            <div className="admin-actions">
                                                <button className="btn btn-outline btn-sm" onClick={() => handleEdit(p)}><FiEdit2 /></button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}><FiTrash2 /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Orders Management */}
                <div className="admin-section">
                    <h2 style={{ marginBottom: '24px' }}>🛍️ Recent Orders</h2>
                    <div className="orders-list">
                        {orders.slice(0, 10).map((order) => (
                            <div className="order-card" key={order._id}>
                                <div className="order-card-header">
                                    <div>
                                        <div className="order-id">Order #{order._id.slice(-8).toUpperCase()}</div>
                                        <div className="order-date">
                                            {new Date(order.createdAt).toLocaleDateString('en-IN')} • {order.user?.name || 'Customer'}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <select
                                            className="filter-select"
                                            value={order.status}
                                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                            style={{ padding: '6px 30px 6px 12px', fontSize: '0.8rem' }}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Confirmed">Confirmed</option>
                                            <option value="Shipped">Shipped</option>
                                            <option value="Delivered">Delivered</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="order-card-body">
                                    <div className="order-items">
                                        {order.items.map((item, idx) => (
                                            <div className="order-item" key={idx}>
                                                <span className="order-item-name">{item.name}</span>
                                                <span className="order-item-qty">x{item.quantity} — ₹{item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="order-total">
                                        <span>Total</span>
                                        <span>₹{order.totalAmount}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {toast && <div className="toast">✅ {toast}</div>}
        </div>
    );
}
