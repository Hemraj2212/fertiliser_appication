import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import { FiSearch, FiShoppingCart } from 'react-icons/fi';

const allCategories = ['All', 'Nitrogen Fertilizer', 'Phosphorus Fertilizer', 'Potassium Fertilizer', 'Organic Fertilizer', 'Bio Fertilizer', 'Micronutrient', 'Pesticide', 'Seed', 'Growth Promoter'];

export default function Products() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [category, setCategory] = useState(searchParams.get('category') || 'All');
    const [sort, setSort] = useState('newest');
    const { addToCart } = useCart();
    const [toast, setToast] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (search) params.set('search', search);
                if (category && category !== 'All') params.set('category', category);
                if (sort) params.set('sort', sort);
                params.set('limit', '50');

                const { data } = await api.get(`/products?${params.toString()}`);
                setProducts(data.products || []);
                setTotal(data.total || 0);
            } catch (err) {
                console.error('Error fetching products:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [search, category, sort]);

    const handleAddToCart = (product) => {
        addToCart(product);
        setToast(`${product.name} added to cart!`);
        setTimeout(() => setToast(''), 3000);
    };

    const getDiscount = (original, current) => {
        if (!original || original <= current) return null;
        return Math.round(((original - current) / original) * 100);
    };

    const renderStars = (rating) => '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '½' : '');

    return (
        <div className="products-page">
            <div className="container">
                <div className="products-page-header">
                    <h1>🌿 All Products</h1>
                    <p>Browse our complete range of fertilizers, seeds, and agricultural products</p>
                </div>

                <div className="products-filters">
                    <div className="search-input-wrapper">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search fertilizers, seeds, brands..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                        {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                        <option value="newest">Newest First</option>
                        <option value="price_low">Price: Low to High</option>
                        <option value="price_high">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>

                <div className="products-result-info">{total} products found</div>

                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : products.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🔍</div>
                        <h2>No products found</h2>
                        <p>Try changing your search or filter criteria</p>
                    </div>
                ) : (
                    <div className="products-grid">
                        {products.map((product) => {
                            const discount = getDiscount(product.originalPrice, product.price);
                            return (
                                <div className="product-card" key={product._id}>
                                    <div className="product-card-image-wrapper">
                                        <img src={product.image} alt={product.name} className="product-card-image" onError={(e) => { e.target.src = '/placeholder_product.png'; }} />
                                        {product.featured && <span className="product-badge badge-featured">⭐ Featured</span>}
                                        {discount && <span className="product-badge badge-sale" style={{ top: product.featured ? '48px' : '12px' }}>{discount}% OFF</span>}
                                    </div>
                                    <div className="product-card-body">
                                        <div className="product-card-category">{product.category}</div>
                                        <h3 className="product-card-name">{product.name}</h3>
                                        <div className="product-card-brand">{product.brand} • {product.weight}</div>
                                        <div className="product-card-rating">
                                            <span className="stars">{renderStars(product.rating)}</span>
                                            <span className="rating-count">({product.numReviews})</span>
                                        </div>
                                        <div className="product-card-price">
                                            <span className="price-current">₹{product.price}</span>
                                            {product.originalPrice && <span className="price-original">₹{product.originalPrice}</span>}
                                            {discount && <span className="price-discount">{discount}% off</span>}
                                        </div>
                                        <div className="product-card-footer">
                                            <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm">View Details</Link>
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
            </div>
            {toast && <div className="toast">✅ {toast}</div>}
        </div>
    );
}
