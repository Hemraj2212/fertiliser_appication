import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
    Pending: '#f59e0b', Confirmed: '#3b82f6', Shipped: '#8b5cf6',
    Delivered: '#10b981', Cancelled: '#ef4444'
};

export default function Orders() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        api.get('/orders/my')
            .then(({ data }) => setOrders(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [user, navigate]);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    if (loading) return <div className="loading" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

    return (
        <div className="orders-page">
            <div className="container">
                <h1>📦 My Orders</h1>
                {orders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📋</div>
                        <h2>No Orders Yet</h2>
                        <p>You haven't placed any orders. Start shopping now!</p>
                        <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Products</Link>
                    </div>
                ) : (
                    <div className="orders-list">
                        {orders.map((order) => (
                            <div className="order-card" key={order._id}>
                                <div className="order-card-header">
                                    <div>
                                        <div className="order-id">Order #{order._id.slice(-8).toUpperCase()}</div>
                                        <div className="order-date">{formatDate(order.createdAt)}</div>
                                        {order.store && (
                                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                                🏪 {order.store.name}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{
                                            display: 'inline-block', padding: '4px 14px', borderRadius: '20px',
                                            fontSize: '0.82rem', fontWeight: 700,
                                            background: `${STATUS_COLORS[order.status] || '#888'}22`,
                                            color: STATUS_COLORS[order.status] || '#888'
                                        }}>{order.status}</span>
                                        <div style={{ marginTop: '6px' }}>
                                            <span style={{
                                                fontSize: '0.78rem', padding: '2px 10px', background: 'var(--bg-tertiary)',
                                                borderRadius: '12px', color: 'var(--text-muted)'
                                            }}>
                                                {order.paymentMethod}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="order-card-body">
                                    {/* 1-day delivery badge */}
                                    {order.expectedDeliveryDate && order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                                        <div style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', marginBottom: '12px', fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                                            🚚 Expected Delivery: {formatDate(order.expectedDeliveryDate)} (Next Day)
                                        </div>
                                    )}
                                    <div className="order-items">
                                        {order.items.map((item, idx) => (
                                            <div className="order-item" key={idx}>
                                                <span className="order-item-name">{item.name}</span>
                                                <span className="order-item-qty">x{item.quantity} — ₹{item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="order-total">
                                        <span>Total Amount</span>
                                        <span>₹{order.totalAmount}</span>
                                    </div>
                                    {/* EMI details */}
                                    {order.paymentMethod === 'EMI' && order.emiDetails && (
                                        <div style={{ marginTop: '10px', padding: '10px 14px', background: 'rgba(139,92,246,0.07)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 'var(--radius-sm)' }}>
                                            <div style={{ fontWeight: 700, color: '#8b5cf6', marginBottom: '4px', fontSize: '0.85rem' }}>💳 EMI Plan</div>
                                            <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                                                ₹{order.emiDetails.monthlyAmount}/month × {order.emiDetails.months} months
                                                &nbsp;•&nbsp; Total: ₹{order.emiDetails.totalWithInterest}
                                                &nbsp;•&nbsp; Interest: ₹{order.emiDetails.totalWithInterest - order.totalAmount}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}


