require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Animal = require('./models/Animal');
const User = require('./models/User');

const seed = async () => {
    await connectDB();

    // Clean existing
    await Animal.deleteMany({});
    await User.deleteMany({ email: 'admin@pawsitive.com' });

    // Seed admin user
    await User.create({
        name: 'Sarah Admin',
        email: 'admin@pawsitive.com',
        phone: '9999999999',
        password: 'admin123',
        role: 'admin',
    });
    console.log('✅ Admin user created: admin@pawsitive.com / admin123');

    // Seed animals
    const animals = [
        {
            name: 'Buddy',
            species: 'Dog',
            age: '2 years',
            imageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
            description: 'Friendly Golden Retriever, loves to play.',
            status: 'available',
        },
        {
            name: 'Daisy',
            species: 'Cow',
            age: '4 years',
            imageUrl: 'https://images.unsplash.com/photo-1546421845-6471bdcf3edf?w=400',
            description: 'Gentle Holstein Cow, rescued from the highway.',
            status: 'available',
        },
        {
            name: 'Billy',
            species: 'Goat',
            age: '1 year',
            imageUrl: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=400',
            description: 'Playful Boer Goat, needs a loving home.',
            status: 'available',
        },
        {
            name: 'Bella',
            species: 'Dog',
            age: '3 years',
            imageUrl: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=400',
            description: 'Labrador Retriever, trained and gentle.',
            status: 'available',
        },
        {
            name: 'MooMoo',
            species: 'Cow',
            age: '5 years',
            imageUrl: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=400',
            description: 'Jersey Cow, very calm and friendly.',
            status: 'available',
        },
        {
            name: 'Nanny',
            species: 'Goat',
            age: '2 years',
            imageUrl: 'https://images.unsplash.com/photo-1590419690008-905895e8fe0d?w=400',
            description: 'Pygmy Goat, small and affectionate.',
            status: 'available',
        },
        {
            name: 'Max',
            species: 'Dog',
            age: '1 year',
            imageUrl: 'https://images.unsplash.com/photo-1534361960057-19f073185606?w=400',
            description: 'Beagle mix, loves kids and other animals.',
            status: 'available',
        },
        {
            name: 'Whiskers',
            species: 'Cat',
            age: '2 years',
            imageUrl: 'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?w=400',
            description: 'Domestic cat, friendly and calm.',
            status: 'available',
        },
    ];

    await Animal.insertMany(animals);
    console.log(`✅ Seeded ${animals.length} animals`);

    await mongoose.disconnect();
    console.log('✅ Database seeding complete!');
};

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});
