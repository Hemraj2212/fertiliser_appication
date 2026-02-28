import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiPackage, FiStar, FiTag, FiBox, FiMapPin } from 'react-icons/fi';

export default function ProductDetail() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCart();
    const [toast, setToast] = useState('');

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await api.get(`/products/${id}`);
                setProduct(data);
            } catch (err) {
                console.error('Error fetching product:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        addToCart(product, quantity);
        setToast(`${product.name} (x${quantity}) added to cart!`);
        setTimeout(() => setToast(''), 3000);
    };

    const getDiscount = (original, current) => {
        if (!original || original <= current) return null;
        return Math.round(((original - current) / original) * 100);
    };

    if (loading) return <div className="loading" style={{ minHeight: '60vh' }}><div className="spinner"></div></div>;
    if (!product) return <div className="empty-state" style={{ minHeight: '60vh' }}><h2>Product not found</h2></div>;

    const discount = getDiscount(product.originalPrice, product.price);

    return (
        <div className="product-detail">
            <div className="container">
                <div className="product-detail-grid">
                    <img src={product.image} alt={product.name} className="product-detail-image" onError={(e) => { e.target.src = '/placeholder_product.png'; }} />
                    <div className="product-detail-info">
                        <div className="product-detail-category">{product.category}</div>
                        <h1>{product.name}</h1>
                        <div className="product-card-brand" style={{ marginBottom: '8px' }}>by {product.brand}</div>
                        <div className="product-card-rating" style={{ marginBottom: '0' }}>
                            <span className="stars">{'★'.repeat(Math.floor(product.rating))}</span>
                            <span className="rating-count">{product.rating} ({product.numReviews} reviews)</span>
                        </div>

                        <div className="product-detail-price">
                            <span className="price-current">₹{product.price}</span>
                            {product.originalPrice && <span className="price-original">₹{product.originalPrice}</span>}
                            {discount && <span className="price-discount">{discount}% off</span>}
                        </div>

                        <p className="product-detail-description">{product.description}</p>

                        <div className="product-detail-meta">
                            <div className="meta-item">
                                <FiTag className="meta-item-icon" />
                                <div>
                                    <div className="meta-item-label">Brand</div>
                                    <div className="meta-item-value">{product.brand}</div>
                                </div>
                            </div>
                            <div className="meta-item">
                                <FiBox className="meta-item-icon" />
                                <div>
                                    <div className="meta-item-label">Weight</div>
                                    <div className="meta-item-value">{product.weight}</div>
                                </div>
                            </div>
                            <div className="meta-item">
                                <FiPackage className="meta-item-icon" />
                                <div>
                                    <div className="meta-item-label">Stock</div>
                                    <div className="meta-item-value" style={{ color: product.stock > 0 ? 'var(--primary-400)' : 'var(--accent-red)' }}>
                                        {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                                    </div>
                                </div>
                            </div>
                            {product.store && (
                                <div className="meta-item">
                                    <FiMapPin className="meta-item-icon" />
                                    <div>
                                        <div className="meta-item-label">Store</div>
                                        <div className="meta-item-value">{product.store.name}</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {product.stock > 0 && (
                            <>
                                <div className="quantity-selector">
                                    <label>Quantity:</label>
                                    <div className="quantity-controls">
                                        <button className="quantity-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                                        <span className="quantity-value">{quantity}</span>
                                        <button className="quantity-btn" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
                                    </div>
                                </div>
                                <div className="product-detail-actions">
                                    <button onClick={handleAddToCart} className="btn btn-primary btn-lg">
                                        <FiShoppingCart /> Add to Cart — ₹{product.price * quantity}
                                    </button>
                                    <Link to="/cart" onClick={handleAddToCart} className="btn btn-outline btn-lg">
                                        Buy Now
                                    </Link>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            {toast && <div className="toast">✅ {toast}</div>}
        </div>
    );
}
