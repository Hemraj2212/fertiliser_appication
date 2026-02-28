import { useState, useEffect } from 'react';
import api from '../api';
import { FiMapPin, FiPhone, FiMail, FiStar, FiSearch } from 'react-icons/fi';

export default function Stores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchStores = async () => {
            try {
                const params = search ? `?search=${encodeURIComponent(search)}` : '';
                const { data } = await api.get(`/stores${params}`);
                setStores(data);
            } catch (err) {
                console.error('Error fetching stores:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStores();
    }, [search]);

    return (
        <div className="stores-page">
            <div className="container">
                <h1>🏪 Local Stores</h1>
                <p>Find verified fertilizer stores near you</p>

                <div className="products-filters" style={{ marginBottom: '32px' }}>
                    <div className="search-input-wrapper" style={{ maxWidth: '400px' }}>
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search by store name or city..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="loading"><div className="spinner"></div></div>
                ) : stores.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🏬</div>
                        <h2>No Stores Found</h2>
                        <p>Try a different search term</p>
                    </div>
                ) : (
                    <div className="stores-grid">
                        {stores.map((store) => (
                            <div className="store-card" key={store._id}>
                                <img src={store.image} alt={store.name} className="store-card-image" />
                                <div className="store-card-body">
                                    <h3 className="store-card-name">{store.name}</h3>
                                    <p className="store-card-description">{store.description}</p>
                                    <div className="store-card-info">
                                        <div className="store-info-item">
                                            <FiMapPin className="info-icon" />
                                            <span>{store.address.street}, {store.address.city}, {store.address.state} - {store.address.pincode}</span>
                                        </div>
                                        <div className="store-info-item">
                                            <FiPhone className="info-icon" />
                                            <span>{store.phone}</span>
                                        </div>
                                        {store.email && (
                                            <div className="store-info-item">
                                                <FiMail className="info-icon" />
                                                <span>{store.email}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="store-card-rating">
                                        <span className="store-rating-stars">{'★'.repeat(Math.floor(store.rating))}</span>
                                        <span className="store-rating-value">{store.rating}</span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>• Owner: {store.owner}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
