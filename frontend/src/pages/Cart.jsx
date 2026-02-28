import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { FiTrash2, FiShoppingBag, FiArrowRight, FiInfo } from 'react-icons/fi';

// EMI interest plans
const EMI_PLANS = [
    { months: 3, rate: 12, label: '3 Months' },
    { months: 6, rate: 12, label: '6 Months' },
    { months: 12, rate: 12, label: '12 Months' },
];

function calcEMI(principal, months, annualRate) {
    const r = annualRate / (12 * 100);
    if (r === 0) return { monthly: Math.ceil(principal / months), total: principal };
    const emi = Math.ceil((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
    return { monthly: emi, total: emi * months };
}

export default function Cart() {
    const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showCheckout, setShowCheckout] = useState(false);
    const [address, setAddress] = useState({ street: '', city: 'Shahada', state: 'Maharashtra', pincode: '' });
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [emiMonths, setEmiMonths] = useState(6);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);
    const [error, setError] = useState('');
    const [placing, setPlacing] = useState(false);

    const deliveryCharge = cartTotal > 500 ? 0 : 50;
    const finalTotal = cartTotal + deliveryCharge;

    const selectedEMI = paymentMethod === 'EMI' ? calcEMI(finalTotal, emiMonths, 12) : null;

    const handleCheckout = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setShowCheckout(true);
        if (user.address) {
            setAddress({
                street: user.address.street || '',
                city: user.address.city || 'Shahada',
                state: user.address.state || 'Maharashtra',
                pincode: user.address.pincode || ''
            });
        }
    };

    const handlePlaceOrder = async () => {
        if (!address.city || !address.state) {
            setError('Please fill in city and state');
            return;
        }
        setPlacing(true);
        setError('');
        try {
            const orderData = {
                items: cartItems.map(item => ({ product: item._id, quantity: item.quantity })),
                shippingAddress: address,
                paymentMethod,
                emiMonths: paymentMethod === 'EMI' ? emiMonths : undefined
            };
            const { data } = await api.post('/orders', orderData);
            clearCart();
            setPlacedOrder(data);
            setOrderPlaced(true);
            setShowCheckout(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order');
        } finally {
            setPlacing(false);
        }
    };

    if (orderPlaced) {
        return (
            <div className="cart-page">
                <div className="container">
                    <div className="cart-empty">
                        <div className="cart-empty-icon">🎉</div>
                        <h2>Order Placed Successfully!</h2>
                        <p>
                            Your order will be delivered within <strong>1 day</strong> from your local store in Shahada!
                        </p>
                        {placedOrder?.paymentMethod === 'EMI' && placedOrder?.emiDetails && (
                            <div style={{ background: 'rgba(var(--primary-rgb, 34,197,94), 0.08)', border: '1px solid var(--primary-400)', borderRadius: 'var(--radius-md)', padding: '16px 24px', marginBottom: '16px', textAlign: 'left', maxWidth: '400px', margin: '0 auto 16px' }}>
                                <div style={{ fontWeight: 700, marginBottom: '8px' }}>💳 EMI Plan Details</div>
                                <div>Monthly Payment: <strong>₹{placedOrder.emiDetails.monthlyAmount}</strong></div>
                                <div>Duration: <strong>{placedOrder.emiDetails.months} months</strong></div>
                                <div>Total with Interest: <strong>₹{placedOrder.emiDetails.totalWithInterest}</strong></div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                                    @ 12% annual interest
                                </div>
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Link to="/orders" className="btn btn-primary"><FiShoppingBag /> View Orders</Link>
                            <Link to="/products" className="btn btn-outline">Continue Shopping</Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <div className="cart-empty">
                        <div className="cart-empty-icon">🛒</div>
                        <h2>Your Cart is Empty</h2>
                        <p>Looks like you haven't added any products yet. Start shopping now!</p>
                        <Link to="/products" className="btn btn-primary btn-lg">
                            <FiShoppingBag /> Browse Products
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <h1>🛒 Shopping Cart ({cartCount} items)</h1>
                <div className="cart-layout">
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <div className="cart-item" key={item._id}>
                                <img src={item.image} alt={item.name} className="cart-item-image" />
                                <div className="cart-item-info">
                                    <h3 className="cart-item-name">{item.name}</h3>
                                    <p className="cart-item-category">{item.brand} • {item.weight}</p>
                                    <div className="quantity-controls" style={{ marginBottom: '12px', width: 'fit-content' }}>
                                        <button className="quantity-btn" onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                                        <span className="quantity-value">{item.quantity}</span>
                                        <button className="quantity-btn" onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
                                    </div>
                                    <div className="cart-item-bottom">
                                        <span className="cart-item-price">₹{item.price * item.quantity}</span>
                                        <button className="cart-item-remove" onClick={() => removeFromCart(item._id)}>
                                            <FiTrash2 /> Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="cart-summary">
                        <h2>Order Summary</h2>
                        <div className="cart-summary-row">
                            <span>Subtotal ({cartCount} items)</span>
                            <span>₹{cartTotal}</span>
                        </div>
                        <div className="cart-summary-row">
                            <span>Delivery</span>
                            <span style={{ color: deliveryCharge === 0 ? 'var(--primary-400)' : 'inherit' }}>
                                {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                            </span>
                        </div>
                        {deliveryCharge > 0 && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                                Free delivery on orders above ₹500
                            </div>
                        )}
                        <div className="cart-summary-total">
                            <span>Total</span>
                            <span>₹{finalTotal}</span>
                        </div>
                        {/* Delivery promise */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: '12px', fontSize: '0.85rem', color: '#10b981' }}>
                            🚚 <strong>1-Day Delivery</strong> from your local Shahada store
                        </div>
                        <button onClick={handleCheckout} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            Proceed to Checkout <FiArrowRight />
                        </button>
                    </div>
                </div>
            </div>

            {/* Checkout Modal */}
            {showCheckout && (
                <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2>📦 Complete Your Order</h2>
                        {error && <div className="form-error" style={{ marginBottom: '12px' }}>{error}</div>}

                        {/* Shipping Address */}
                        <div style={{ fontWeight: 700, marginBottom: '12px', marginTop: '8px' }}>🏠 Shipping Address</div>
                        <div className="form-group">
                            <label>Street Address</label>
                            <input className="form-input" placeholder="Street address, house no." value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>City *</label>
                                <input className="form-input" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>State *</label>
                                <input className="form-input" placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Pincode</label>
                            <input className="form-input" placeholder="PIN Code" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
                        </div>

                        {/* Payment Method */}
                        <div style={{ fontWeight: 700, margin: '16px 0 12px' }}>💳 Payment Method</div>
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
                            {[
                                { key: 'COD', label: '💵 Cash on Delivery' },
                                { key: 'Online', label: '📱 Online Payment' },
                                { key: 'EMI', label: '🏦 Pay via EMI' },
                            ].map(pm => (
                                <button
                                    key={pm.key}
                                    type="button"
                                    onClick={() => setPaymentMethod(pm.key)}
                                    className={`btn ${paymentMethod === pm.key ? 'btn-primary' : 'btn-outline'}`}
                                    style={{ padding: '8px 16px', fontSize: '0.85rem', flex: '1 1 auto' }}
                                >
                                    {pm.label}
                                </button>
                            ))}
                        </div>

                        {/* EMI Plan selector */}
                        {paymentMethod === 'EMI' && (
                            <div style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '16px' }}>
                                <div style={{ fontWeight: 700, marginBottom: '12px', color: 'var(--primary-400)' }}>🏦 Choose EMI Plan</div>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    {EMI_PLANS.map(plan => {
                                        const emi = calcEMI(finalTotal, plan.months, plan.rate);
                                        const selected = emiMonths === plan.months;
                                        return (
                                            <button
                                                key={plan.months}
                                                type="button"
                                                onClick={() => setEmiMonths(plan.months)}
                                                style={{
                                                    flex: 1, padding: '12px 10px', borderRadius: 'var(--radius-md)',
                                                    border: `2px solid ${selected ? 'var(--primary-400)' : 'var(--border)'}`,
                                                    background: selected ? 'rgba(var(--primary-rgb,34,197,94), 0.1)' : 'var(--bg-secondary)',
                                                    cursor: 'pointer', textAlign: 'center', minWidth: '120px'
                                                }}
                                            >
                                                <div style={{ fontWeight: 800, color: 'var(--primary-400)', fontSize: '1.05rem' }}>₹{emi.monthly}/mo</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{plan.label}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total ₹{emi.total}</div>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    <FiInfo /> 12% annual interest • No hidden charges
                                </div>
                            </div>
                        )}

                        {/* Total summary */}
                        <div style={{ padding: '16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
                                <span>
                                    {paymentMethod === 'EMI' && selectedEMI
                                        ? `EMI: ₹${selectedEMI.monthly}/month`
                                        : `Total (${paymentMethod})`}
                                </span>
                                <span style={{ color: 'var(--primary-400)' }}>
                                    {paymentMethod === 'EMI' && selectedEMI
                                        ? `₹${selectedEMI.total} total`
                                        : `₹${finalTotal}`}
                                </span>
                            </div>
                            {paymentMethod === 'EMI' && selectedEMI && (
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                    Interest: ₹{selectedEMI.total - finalTotal} over {emiMonths} months
                                </div>
                            )}
                        </div>

                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={() => setShowCheckout(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={placing}>
                                {placing ? 'Placing...' : `✅ Place Order (${paymentMethod})`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
