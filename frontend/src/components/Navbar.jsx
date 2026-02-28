import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
    FiShoppingCart, FiUser, FiMenu, FiX, FiLogOut,
    FiPackage, FiHome, FiGrid, FiMapPin, FiSettings,
    FiBell, FiShoppingBag
} from 'react-icons/fi';
import api from '../api';

export default function Navbar() {
    const { user, logout, isShop, isAdmin, updateUser } = useAuth();
    const { cartCount } = useCart();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showNotifs, setShowNotifs] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMobileOpen(false);
    }, [location]);

    const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

    const notifications = user?.notifications || [];
    const unreadCount = notifications.filter(n => !n.read).length;

    const markRead = async (id) => {
        try {
            await api.put(`/auth/notifications/${id}/read`);
            const updated = notifications.map(n => n._id === id ? { ...n, read: true } : n);
            updateUser({ notifications: updated });
        } catch { /* silent */ }
    };

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon">🌿</span>
                    <span>KisanMart</span>
                </Link>

                <button className="nav-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
                    {mobileOpen ? <FiX /> : <FiMenu />}
                </button>

                <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
                    <Link to="/" className={isActive('/')}><FiHome /> Home</Link>
                    <Link to="/products" className={isActive('/products')}><FiGrid /> Products</Link>
                    <Link to="/stores" className={isActive('/stores')}><FiMapPin /> Stores</Link>

                    {/* Only show cart for customers */}
                    {(!user || user.role === 'customer') && (
                        <Link to="/cart" className={`${isActive('/cart')} nav-cart`}>
                            <FiShoppingCart /> Cart
                            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        </Link>
                    )}

                    {user ? (
                        <div className="nav-user-menu">
                            {isAdmin && (
                                <Link to="/admin" className={isActive('/admin')}><FiSettings /> Admin</Link>
                            )}

                            {isShop && (
                                <Link to="/shop-dashboard" className={isActive('/shop-dashboard')}>
                                    <FiShoppingBag /> My Shop
                                </Link>
                            )}

                            {/* Orders for customers */}
                            {(!isShop) && (
                                <Link to="/orders" className={isActive('/orders')}><FiPackage /> Orders</Link>
                            )}

                            {/* Notifications bell for customers */}
                            {user.role === 'customer' && (
                                <div className="nav-notif-wrapper" style={{ position: 'relative' }}>
                                    <button
                                        className="nav-notif-btn"
                                        onClick={() => setShowNotifs(!showNotifs)}
                                        style={{
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            color: 'var(--text-primary)', display: 'flex', alignItems: 'center',
                                            gap: '4px', padding: '8px', fontSize: '1rem', position: 'relative'
                                        }}
                                    >
                                        <FiBell />
                                        {unreadCount > 0 && (
                                            <span className="cart-badge" style={{ top: '2px', right: '2px' }}>
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>
                                    {showNotifs && (
                                        <div className="notif-dropdown" style={{
                                            position: 'absolute', top: '110%', right: 0,
                                            background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                                            borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
                                            minWidth: '300px', zIndex: 9999, padding: '8px 0'
                                        }}>
                                            <div style={{ padding: '10px 16px', fontWeight: 700, borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                                                🔔 Notifications
                                            </div>
                                            {notifications.length === 0 ? (
                                                <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
                                                    No notifications yet
                                                </div>
                                            ) : (
                                                notifications.slice(0, 8).map(n => (
                                                    <div
                                                        key={n._id}
                                                        onClick={() => markRead(n._id)}
                                                        style={{
                                                            padding: '12px 16px',
                                                            background: n.read ? 'transparent' : 'rgba(var(--primary-rgb), 0.08)',
                                                            cursor: 'pointer',
                                                            borderBottom: '1px solid var(--border)',
                                                            fontSize: '0.85rem'
                                                        }}
                                                    >
                                                        <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.message}</div>
                                                        <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
                                                            {n.fromStoreName} {n.productName && `• ${n.productName}`}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            <span className="nav-user-name"><FiUser /> {user.name}</span>
                            <button className="nav-logout-btn" onClick={logout}><FiLogOut /> Logout</button>
                        </div>
                    ) : (
                        <div className="nav-user-menu">
                            <Link to="/login" className="nav-auth-link nav-login-btn">Login</Link>
                            <Link to="/register" className="nav-auth-link nav-register-btn">Register</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
