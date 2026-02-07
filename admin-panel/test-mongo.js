const mongoose = require('mongoose');

async function testConnection() {
    const uri = "mongodb+srv://jaderreyes86_db_user:5cV8C4ECjC@cluster0.smqpslg.mongodb.net/emocare_db?retryWrites=true&w=majority";

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('✅ MongoDB connected successfully!');

        // Listar colecciones
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📁 Collections:', collections.map(c => c.name));

        await mongoose.disconnect();
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
    }
}

testConnection();