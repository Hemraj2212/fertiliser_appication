import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiArrowRight, FiStar, FiMapPin, FiTruck, FiShield, FiCreditCard, FiPhone } from 'react-icons/fi';

const categories = [
    { name: 'Nitrogen Fertilizer', icon: '🧪', desc: 'Urea, Ammonium Nitrate', color: '#3b82f6' },
    { name: 'Phosphorus Fertilizer', icon: '⚗️', desc: 'DAP, SSP, TSP', color: '#8b5cf6' },
    { name: 'Potassium Fertilizer', icon: '🧬', desc: 'MOP, SOP, Potash', color: '#f59e0b' },
    { name: 'Organic Fertilizer', icon: '🌱', desc: 'Vermicompost, Neem Cake', color: '#10b981' },
    { name: 'Bio Fertilizer', icon: '🦠', desc: 'Rhizobium, Azotobacter', color: '#06b6d4' },
    { name: 'Seed', icon: '🌾', desc: 'Hybrid & Local Seeds', color: '#f97316' },
];

const steps = [
    { num: '01', icon: '🔍', title: 'Browse & Select', desc: 'Explore hundreds of genuine fertilizers, seeds and agri products from verified local stores.' },
    { num: '02', icon: '🛒', title: 'Add & Pay', desc: 'Add items to cart, choose quantity. Pay via Cash on Delivery, Online, or easy EMI in 3–12 installments.' },
    { num: '03', icon: '🚚', title: 'Next Day Delivery', desc: 'Receive your order within 1 day from the nearest verified store in your area.' },
];

const testimonials = [
    { name: 'Ramesh Patil', place: 'Nandurbar, MH', text: 'Got genuine Urea at the best price. The EMI option really helped manage my farming budget!', stars: 5 },
    { name: 'Sunita Bhil', place: 'Dhule, MH', text: 'The shop owner sent me a notification when my requested stock arrived. Very professional service.', stars: 5 },
    { name: 'Ganesh Chaudhari', place: 'Taloda, MH', text: 'Delivered the very next day! Organic fertilizer quality was excellent. Highly recommend.', stars: 4 },
];

function AnimatedCounter({ target, suffix = '' }) {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !started) {
                setStarted(true);
                let start = 0;
                const end = parseInt(target);
                const duration = 2000;
                const step = end / (duration / 16);
                const timer = setInterval(() => {
                    start += step;
                    if (start >= end) { setCount(end); clearInterval(timer); }
                    else setCount(Math.floor(start));
                }, 16);
            }
        }, { threshold: 0.5 });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [target, started]);

    return <span ref={ref}>{count}{suffix}</span>;
}

export default function Home() {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const [toast, setToast] = useState('');

    useEffect(() => {
        api.get('/products?featured=true&limit=6')
            .then(({ data }) => setFeaturedProducts(data.products || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const handleAddToCart = (product) => {
        addToCart(product);
        setToast(`${product.name} added to cart!`);
        setTimeout(() => setToast(''), 3000);
    };

    const getDiscount = (original, current) => {
        if (!original || original <= current) return null;
        return Math.round(((original - current) / original) * 100);
    };

    return (
        <div className="home-page">

            {/* ====== HERO ====== */}
            <section className="hero-v2">
                <div className="hero-v2-bg" style={{ backgroundImage: 'url(/hero_farm.png)' }} />
                <div className="hero-v2-overlay" />
                <div className="container hero-v2-content">
                    <div className="hero-badge animate-fade-down">
                        🌾 India's Trusted Fertilizer & Agri Products Marketplace
                    </div>
                    <h1 className="hero-v2-title animate-fade-up">
                        Quality Fertilizers,<br />
                        <span className="hero-v2-highlight">Direct to Your Farm</span>
                    </h1>
                    <p className="hero-v2-subtitle animate-fade-up" style={{ animationDelay: '0.15s' }}>
                        Buy genuine fertilizers, seeds and agri products from verified local stores.
                        Best prices, next-day delivery, and easy EMI options — all in one place.
                    </p>
                    <div className="hero-v2-actions animate-fade-up" style={{ animationDelay: '0.25s' }}>
                        <Link to="/products" className="btn btn-primary btn-lg hero-cta-btn">
                            <FiShoppingCart /> Shop Now
                        </Link>
                        <Link to="/stores" className="btn btn-glass btn-lg">
                            <FiMapPin /> Local Stores <FiArrowRight />
                        </Link>
                    </div>
                    {/* Stats */}
                    <div className="hero-v2-stats animate-fade-up" style={{ animationDelay: '0.4s' }}>
                        {[
                            { value: '500', suffix: '+', label: 'Products' },
                            { value: '100', suffix: '+', label: 'Local Stores' },
                            { value: '10', suffix: 'K+', label: 'Happy Farmers' },
                            { value: '1', suffix: '-Day', label: 'Delivery' },
                        ].map(s => (
                            <div key={s.label} className="hero-v2-stat">
                                <span className="hero-v2-stat-value">
                                    <AnimatedCounter target={s.value} suffix={s.suffix} />
                                </span>
                                <span className="hero-v2-stat-label">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Scroll indicator */}
                <div className="hero-scroll-indicator">
                    <div className="scroll-mouse"><div className="scroll-dot" /></div>
                </div>
            </section>

            {/* ====== TRUST BADGES ====== */}
            <section className="trust-strip">
                <div className="container">
                    <div className="trust-grid">
                        {[
                            { icon: <FiShield size={22} />, text: '100% Genuine Products' },
                            { icon: <FiTruck size={22} />, text: '1-Day Local Delivery' },
                            { icon: <FiCreditCard size={22} />, text: 'EMI Available' },
                            { icon: <FiPhone size={22} />, text: '24/7 Farmer Support' },
                        ].map(t => (
                            <div key={t.text} className="trust-item">
                                <span className="trust-icon">{t.icon}</span>
                                <span>{t.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====== CATEGORIES ====== */}
            <section className="section">
                <div className="container">
                    <div className="section-header">
                        <div className="section-tag">🌿 What We Offer</div>
                        <h2>Shop by Category</h2>
                        <p>Find the right fertilizer for every crop, soil type and season</p>
                    </div>
                    <div className="categories-grid-v2">
                        {categories.map((cat) => (
                            <Link
                                to={`/products?category=${encodeURIComponent(cat.name)}`}
                                key={cat.name}
                                className="category-card-v2"
                                style={{ '--cat-color': cat.color }}
                            >
                                <div className="cat-icon-wrap">
                                    <span className="cat-icon">{cat.icon}</span>
                                </div>
                                <h3>{cat.name}</h3>
                                <p>{cat.desc}</p>
                                <span className="cat-arrow">→</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====== STORE SHOWCASE ====== */}
            <section className="store-showcase-section">
                <div className="store-showcase-bg" style={{ backgroundImage: 'url(/store_products.png)' }} />
                <div className="store-showcase-overlay" />
                <div className="container store-showcase-content">
                    <div className="store-showcase-text">
                        <div className="section-tag">🏪 Sell on KisanMart</div>
                        <h2>Open Your Store<br />on KisanMart</h2>
                        <p>Agri dealers and fertilizer shop owners — list your products online. Manage orders, inventory and customers from a single dashboard.</p>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '24px' }}>
                            <Link to="/register" className="btn btn-primary">Register Your Shop</Link>
                            <Link to="/stores" className="btn btn-glass">Browse Stores</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ====== HOW IT WORKS ====== */}
            <section className="section">
                <div className="container">
                    <div className="section-header">
                        <div className="section-tag">📦 How It Works</div>
                        <h2>Three Simple Steps</h2>
                        <p>Order your agri products in just 3 easy steps</p>
                    </div>
                    <div className="steps-grid">
                        {steps.map((s, i) => (
                            <div key={i} className="step-card">
                                <div className="step-number">{s.num}</div>
                                <div className="step-icon">{s.icon}</div>
                                <h3>{s.title}</h3>
                                <p>{s.desc}</p>
                                {i < steps.length - 1 && <div className="step-connector" />}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====== FEATURED PRODUCTS ====== */}
            <section className="section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="section-header">
                        <div className="section-tag">⭐ Best Sellers</div>
                        <h2>Featured Products</h2>
                        <p>Top-selling fertilizers and agri products handpicked for you</p>
                    </div>
                    {loading ? (
                        <div className="loading"><div className="spinner" /></div>
                    ) : (
                        <div className="products-grid">
                            {featuredProducts.map((product) => {
                                const discount = getDiscount(product.originalPrice, product.price);
                                return (
                                    <div className="product-card" key={product._id}>
                                        <div className="product-card-image-wrapper">
                                            <img src={product.image} alt={product.name} className="product-card-image" onError={(e) => { e.target.src = '/placeholder_product.png'; }} />
                                            {product.featured && <span className="product-badge badge-featured">⭐ Featured</span>}
                                            {discount && <span className="product-badge badge-sale" style={{ top: product.featured ? '48px' : '12px' }}>{discount}% OFF</span>}
                                            <div className="product-card-overlay">
                                                <Link to={`/products/${product._id}`} className="btn btn-primary btn-sm">Quick View</Link>
                                            </div>
                                        </div>
                                        <div className="product-card-body">
                                            <div className="product-card-category">{product.category}</div>
                                            <h3 className="product-card-name">{product.name}</h3>
                                            <div className="product-card-brand">{product.brand} • {product.weight}</div>
                                            <div className="product-card-rating">
                                                {[...Array(5)].map((_, i) => (
                                                    <FiStar key={i} size={14} style={{ color: i < Math.floor(product.rating) ? '#f59e0b' : '#334155', fill: i < Math.floor(product.rating) ? '#f59e0b' : 'none' }} />
                                                ))}
                                                <span className="rating-count">({product.numReviews})</span>
                                            </div>
                                            <div className="product-card-price">
                                                <span className="price-current">₹{product.price}</span>
                                                {product.originalPrice && <span className="price-original">₹{product.originalPrice}</span>}
                                                {discount && <span className="price-discount">{discount}% off</span>}
                                            </div>
                                            <div className="product-card-footer">
                                                <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm">Details</Link>
                                                <button onClick={() => handleAddToCart(product)} className="btn btn-primary btn-sm">
                                                    <FiShoppingCart /> Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    <div style={{ textAlign: 'center', marginTop: '48px' }}>
                        <Link to="/products" className="btn btn-outline btn-lg">
                            View All Products <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ====== TESTIMONIALS ====== */}
            <section className="section">
                <div className="container">
                    <div className="section-header">
                        <div className="section-tag">💬 Customer Reviews</div>
                        <h2>What Our Farmers Say</h2>
                        <p>Real reviews from verified buyers across Maharashtra</p>
                    </div>
                    <div className="testimonials-grid">
                        {testimonials.map((t, i) => (
                            <div key={i} className="testimonial-card">
                                <div className="testimonial-stars">
                                    {[...Array(t.stars)].map((_, j) => <span key={j}>★</span>)}
                                </div>
                                <p className="testimonial-text">"{t.text}"</p>
                                <div className="testimonial-author">
                                    <div className="testimonial-avatar">{t.name[0]}</div>
                                    <div>
                                        <div className="testimonial-name">{t.name}</div>
                                        <div className="testimonial-place">📍 {t.place}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====== CONTACT CTA ====== */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-card">
                        <div className="cta-text">
                            <h2>Need Help? We're Here for You!</h2>
                            <p>Contact your nearest store or our support team — serving farmers across Maharashtra</p>
                            <p style={{ fontSize: '0.85rem', marginTop: '6px', color: 'rgba(255,255,255,0.6)' }}>📍 Based in Shahada, Maharashtra</p>
                        </div>
                        <div className="cta-actions">
                            <a href="tel:+918459608272" className="btn btn-primary btn-lg">
                                <FiPhone /> +91 8459608272
                            </a>
                            <Link to="/products" className="btn btn-glass btn-lg">
                                Start Shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {toast && <div className="toast">✅ {toast}</div>}
        </div>
    );
}
