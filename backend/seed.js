const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Store = require('./models/Store');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/kisanmart';

const stores = [
    {
        name: 'Kisan Agro Center',
        description: 'Your one-stop shop for all farming needs. Serving farmers since 1995.',
        address: { street: 'Main Road, Near Bus Stand', city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' },
        phone: '9876543210',
        email: 'kisan.agro@kisanmart.com',
        owner: 'Rajesh Patel',
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400'
    },
    {
        name: 'Shri Ganesh Fertilizers',
        description: 'Premium quality fertilizers and seeds at best prices.',
        address: { street: 'Station Road', city: 'Bhopal', state: 'Madhya Pradesh', pincode: '462001' },
        phone: '9876543211',
        email: 'ganesh.fert@kisanmart.com',
        owner: 'Suresh Sharma',
        rating: 4.3,
        image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400'
    },
    {
        name: 'Green Valley Agri Store',
        description: 'Organic and bio fertilizers specialist. Committed to sustainable farming.',
        address: { street: 'MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001' },
        phone: '9876543212',
        email: 'greenvalley@kisanmart.com',
        owner: 'Amit Deshmukh',
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400'
    },
    {
        name: 'Bharat Krishi Kendra',
        description: 'Government certified fertilizer dealer with the widest range of products.',
        address: { street: 'Nehru Nagar', city: 'Jaipur', state: 'Rajasthan', pincode: '302001' },
        phone: '9876543213',
        email: 'bharat.krishi@kisanmart.com',
        owner: 'Vikram Singh',
        rating: 4.2,
        image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=400'
    }
];

const getProducts = (storeIds) => [
    {
        name: 'Urea (N-46)',
        description: 'High quality nitrogen fertilizer with 46% nitrogen content. Best for paddy, wheat, sugarcane, and all crops. Promotes green leafy growth and increases yield significantly.',
        price: 267,
        originalPrice: 300,
        category: 'Nitrogen Fertilizer',
        image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=400',
        brand: 'IFFCO',
        weight: '45 kg',
        stock: 500,
        rating: 4.5,
        numReviews: 128,
        store: storeIds[0],
        featured: true
    },
    {
        name: 'DAP (18-46-0)',
        description: 'Di-Ammonium Phosphate - the most popular phosphatic fertilizer. Contains 18% Nitrogen and 46% Phosphorus. Essential for root development and flowering.',
        price: 1350,
        originalPrice: 1500,
        category: 'Phosphorus Fertilizer',
        image: 'https://images.unsplash.com/photo-1592722182851-8e17bced9e52?w=400',
        brand: 'IFFCO',
        weight: '50 kg',
        stock: 300,
        rating: 4.7,
        numReviews: 95,
        store: storeIds[0],
        featured: true
    },
    {
        name: 'MOP (Muriate of Potash)',
        description: 'Potassium Chloride fertilizer with 60% K2O content. Improves crop quality, disease resistance, and drought tolerance. Ideal for fruits and vegetables.',
        price: 870,
        originalPrice: 950,
        category: 'Potassium Fertilizer',
        image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=400',
        brand: 'IPL',
        weight: '50 kg',
        stock: 200,
        rating: 4.3,
        numReviews: 67,
        store: storeIds[1],
        featured: true
    },
    {
        name: 'NPK 20-20-20',
        description: 'Balanced complex fertilizer with equal nitrogen, phosphorus, and potassium. Perfect for all-round crop nutrition throughout the growing season.',
        price: 1150,
        originalPrice: 1250,
        category: 'Nitrogen Fertilizer',
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400',
        brand: 'Coromandel',
        weight: '50 kg',
        stock: 350,
        rating: 4.6,
        numReviews: 82,
        store: storeIds[1],
        featured: true
    },
    {
        name: 'Vermicompost Organic',
        description: 'Premium quality vermicompost made from earthworm castings. 100% organic and chemical-free. Enriches soil fertility and improves soil structure naturally.',
        price: 450,
        originalPrice: 500,
        category: 'Organic Fertilizer',
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400',
        brand: 'Green Gold',
        weight: '25 kg',
        stock: 800,
        rating: 4.8,
        numReviews: 156,
        store: storeIds[2],
        featured: true
    },
    {
        name: 'Neem Cake Fertilizer',
        description: 'Organic neem cake acts as both fertilizer and pesticide. Rich in NPK and micronutrients. Protects crops from soil-borne pests and diseases.',
        price: 350,
        originalPrice: 400,
        category: 'Organic Fertilizer',
        image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400',
        brand: 'Neem India',
        weight: '20 kg',
        stock: 600,
        rating: 4.4,
        numReviews: 89,
        store: storeIds[2],
        featured: false
    },
    {
        name: 'Zinc Sulphate (21%)',
        description: 'Essential micronutrient fertilizer for zinc-deficient soils. Prevents and corrects zinc deficiency in paddy, wheat, and maize. Increases grain quality.',
        price: 180,
        originalPrice: 220,
        category: 'Micronutrient',
        image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=400',
        brand: 'Hindustan Zinc',
        weight: '10 kg',
        stock: 400,
        rating: 4.2,
        numReviews: 45,
        store: storeIds[3],
        featured: false
    },
    {
        name: 'Bio NPK Consortium',
        description: 'Bio-fertilizer containing nitrogen-fixing, phosphate-solubilizing, and potash-mobilizing bacteria. Eco-friendly alternative to chemical fertilizers.',
        price: 250,
        originalPrice: 300,
        category: 'Bio Fertilizer',
        image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400',
        brand: 'BioGrow',
        weight: '1 L',
        stock: 350,
        rating: 4.5,
        numReviews: 73,
        store: storeIds[2],
        featured: false
    },
    {
        name: 'SSP Single Super Phosphate',
        description: 'Single Super Phosphate with 16% P2O5. Economical source of phosphorus and sulphur for crops. Suitable for all types of soil.',
        price: 520,
        originalPrice: 580,
        category: 'Phosphorus Fertilizer',
        image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=400',
        brand: 'Paradeep',
        weight: '50 kg',
        stock: 250,
        rating: 4.1,
        numReviews: 38,
        store: storeIds[3],
        featured: false
    },
    {
        name: 'Humic Acid Granules',
        description: 'Organic soil conditioner that improves nutrient uptake, water retention, and soil structure. Enhances root growth and overall plant health.',
        price: 320,
        originalPrice: 380,
        category: 'Growth Promoter',
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400',
        brand: 'HumiSoil',
        weight: '5 kg',
        stock: 550,
        rating: 4.6,
        numReviews: 112,
        store: storeIds[0],
        featured: true
    },
    {
        name: 'Seaweed Extract Liquid',
        description: 'Natural plant growth promoter from seaweed. Rich in natural hormones, amino acids, and trace elements. Boosts crop immunity and yields.',
        price: 480,
        originalPrice: 550,
        category: 'Growth Promoter',
        image: 'https://images.unsplash.com/photo-1592722182851-8e17bced9e52?w=400',
        brand: 'SeaCrop',
        weight: '1 L',
        stock: 300,
        rating: 4.4,
        numReviews: 61,
        store: storeIds[1],
        featured: false
    },
    {
        name: 'Hybrid Tomato Seeds',
        description: 'High yielding hybrid tomato seeds with disease resistance. Produces large, uniform, red tomatoes. Suitable for both open field and greenhouse cultivation.',
        price: 150,
        originalPrice: 180,
        category: 'Seed',
        image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=400',
        brand: 'Seminis',
        weight: '10 g',
        stock: 1000,
        rating: 4.7,
        numReviews: 203,
        store: storeIds[3],
        featured: false
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        await Store.deleteMany({});

        // Create admin user
        const adminUser = await User.create({
            name: 'Admin',
            email: 'admin@kisanmart.com',
            password: 'admin123',
            phone: '9999999999',
            role: 'admin',
            address: { street: 'HQ', city: 'Indore', state: 'Madhya Pradesh', pincode: '452001' }
        });
        console.log('✅ Admin user created (admin@kisanmart.com / admin123)');

        // Create demo consumer
        await User.create({
            name: 'Hemraj Borane',
            email: 'hemraj@kisanmart.com',
            password: 'user123',
            phone: '9876543200',
            role: 'consumer',
            address: { street: 'Shivaji Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411005' }
        });
        console.log('✅ Demo user created (hemraj@kisanmart.com / user123)');

        // Create stores
        const createdStores = await Store.insertMany(stores);
        console.log(`✅ ${createdStores.length} stores created`);

        // Create products
        const storeIds = createdStores.map(s => s._id);
        const products = getProducts(storeIds);
        const createdProducts = await Product.insertMany(products);
        console.log(`✅ ${createdProducts.length} products created`);

        console.log('\n🌿 KisanMart database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        process.exit(1);
    }
};

seedDB();
