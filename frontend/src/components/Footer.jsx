import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <h3>🌿 <span>KisanMart</span></h3>
                        <p>India's trusted platform for buying fertilizers, seeds, and agricultural products directly from local stores. Empowering farmers with quality products at best prices.</p>
                    </div>
                    <div className="footer-column">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><Link to="/products">All Products</Link></li>
                            <li><Link to="/stores">Find Stores</Link></li>
                            <li><Link to="/orders">My Orders</Link></li>
                            <li><Link to="/cart">Shopping Cart</Link></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Categories</h4>
                        <ul>
                            <li><Link to="/products?category=Nitrogen Fertilizer">Nitrogen Fertilizer</Link></li>
                            <li><Link to="/products?category=Organic Fertilizer">Organic Fertilizer</Link></li>
                            <li><Link to="/products?category=Bio Fertilizer">Bio Fertilizer</Link></li>
                            <li><Link to="/products?category=Seed">Seeds</Link></li>
                        </ul>
                    </div>
                    <div className="footer-column">
                        <h4>Contact</h4>
                        <ul>
                            <li>📞 +91 8459608272</li>
                            <li>📧 support@kisanmart.com</li>
                            <li>📍 Shahada, Maharashtra</li>
                            <li>⏰ Mon-Sat: 8AM - 8PM</li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© 2024 KisanMart. All rights reserved. Made with 💚 for Indian farmers.</p>
                    <div className="footer-social">
                        <a href="#" aria-label="Facebook">📘</a>
                        <a href="#" aria-label="Twitter">🐦</a>
                        <a href="#" aria-label="Instagram">📸</a>
                        <a href="#" aria-label="YouTube">🎬</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
