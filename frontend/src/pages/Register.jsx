import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const [role, setRole] = useState('customer');
    const [form, setForm] = useState({
        name: '', email: '', password: '', phone: '',
        city: '', state: 'Maharashtra', pincode: '',
        // Shop-specific fields
        storeName: '', storeDescription: '', storePhone: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const payload = {
                name: form.name,
                email: form.email,
                password: form.password,
                phone: form.phone,
                address: { city: form.city, state: form.state, pincode: form.pincode },
                role
            };

            if (role === 'shop') {
                payload.storeName = form.storeName;
                payload.storeDescription = form.storeDescription;
                payload.storePhone = form.storePhone || form.phone;
            }

            const data = await register(payload);

            // Redirect based on role
            if (data.role === 'shop') {
                navigate('/shop-dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card" style={{ maxWidth: role === 'shop' ? '540px' : '420px' }}>
                <div className="auth-card-header">
                    <span className="auth-icon">{role === 'shop' ? '🏪' : '🌾'}</span>
                    <h1>Create Account</h1>
                    <p>{role === 'shop' ? 'Register your fertilizer shop' : 'Join KisanMart and start shopping'}</p>
                </div>

                {/* Role Toggle */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    <button
                        type="button"
                        onClick={() => setRole('customer')}
                        className={`btn ${role === 'customer' ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flex: 1, justifyContent: 'center' }}
                    >
                        👨‍🌾 I'm a Customer
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('shop')}
                        className={`btn ${role === 'shop' ? 'btn-primary' : 'btn-outline'}`}
                        style={{ flex: 1, justifyContent: 'center' }}
                    >
                        🏪 I'm a Shop Owner
                    </button>
                </div>

                {error && <div className="form-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name *</label>
                        <input className="form-input" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Email Address *</label>
                        <input type="email" className="form-input" name="email" placeholder="your@email.com" value={form.email} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Password *</label>
                        <input type="password" className="form-input" name="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
                    </div>

                    <div className="form-group">
                        <label>Phone Number</label>
                        <input className="form-input" name="phone" placeholder="Mobile number" value={form.phone} onChange={handleChange} />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>City *</label>
                            <input className="form-input" name="city" placeholder="Your city" value={form.city} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>State *</label>
                            <input className="form-input" name="state" placeholder="Your state" value={form.state} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>PIN Code *</label>
                        <input
                            className="form-input"
                            name="pincode"
                            placeholder="6-digit PIN code (e.g. 425409)"
                            value={form.pincode}
                            onChange={handleChange}
                            maxLength={6}
                            pattern="[0-9]{6}"
                            required
                        />
                    </div>

                    {/* Shop-specific fields */}
                    {role === 'shop' && (
                        <>
                            <hr style={{ margin: '16px 0', borderColor: 'var(--border)' }} />
                            <div style={{ marginBottom: '12px', fontWeight: 700, color: 'var(--primary-400)' }}>
                                🏪 Shop Information
                            </div>
                            <div className="form-group">
                                <label>Shop Name *</label>
                                <input className="form-input" name="storeName" placeholder="Your shop name" value={form.storeName} onChange={handleChange} required={role === 'shop'} />
                            </div>
                            <div className="form-group">
                                <label>Shop Description</label>
                                <input className="form-input" name="storeDescription" placeholder="Brief description of your shop" value={form.storeDescription} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label>Shop Phone</label>
                                <input className="form-input" name="storePhone" placeholder="Shop contact number" value={form.storePhone} onChange={handleChange} />
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                        {loading ? 'Creating account...' : `🚀 ${role === 'shop' ? 'Register Shop' : 'Create Account'}`}
                    </button>
                </form>

                <div className="auth-switch">
                    Already have an account? <Link to="/login">Sign In</Link>
                </div>
            </div>
        </div>
    );
}
