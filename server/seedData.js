require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const NGO = require('./models/NGO');

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing test data
        await User.deleteMany({ email: { $in: ['user@example.com', 'admin@pawsitive.com'] } });
        await NGO.deleteMany({ email: 'test@ngo.com' });
        console.log('🗑️  Cleared old test data');

        // Create regular user
        const user = await User.create({
            name: 'Test User',
            email: 'user@example.com',
            phone: '+91-9000000000',
            password: 'password123',
            role: 'user'
        });
        console.log('✅ Created user:', user.email);

        // Create admin user
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@pawsitive.com',
            phone: '+91-9100000000',
            password: 'admin123',
            role: 'admin'
        });
        console.log('✅ Created admin:', admin.email);

        // Create NGO
        const ngo = await NGO.create({
            name: 'Test Rescue NGO',
            email: 'test@ngo.com',
            phone: '+91-9200000000',
            password: 'password123',
            bio: 'Test NGO for development',
            location: {
                lat: 28.6139,
                lng: 77.2090,
                address: 'Delhi, India'
            },
            serviceZones: [{
                zoneName: 'Main Zone',
                centerLat: 28.6139,
                centerLng: 77.2090,
                radiusKm: 10
            }],
            verified: true,
            isActive: true,
            status: 'online'
        });
        console.log('✅ Created NGO:', ngo.email);

        console.log('\n🎉 Test data created successfully!');
        console.log('\n📝 You can now login with:');
        console.log('  👤 User:  user@example.com / password123');
        console.log('  ⚙️  Admin: admin@pawsitive.com / admin123');
        console.log('  🚑 NGO:   test@ngo.com / password123');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

seedData();
