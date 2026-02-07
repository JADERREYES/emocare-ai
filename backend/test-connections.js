const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔍 Probando conexiones...\n');

// 1. Probar MongoDB
console.log('1. Probando MongoDB...');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/emocare')
    .then(() => {
        console.log('   ✅ MongoDB conectado correctamente');
        mongoose.connection.close();
    })
    .catch(err => {
        console.log('   ❌ Error MongoDB:', err.message);
        console.log('   📝 URI usada:', process.env.MONGODB_URI?.substring(0, 50) + '...');
    });

// 2. Verificar variables críticas
console.log('\n2. Variables de entorno críticas:');
console.log('   PORT:', process.env.PORT || 'No definido');
console.log('   NODE_ENV:', process.env.NODE_ENV || 'No definido');
console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✅ Definido' : '❌ No definido');
console.log('   MONGODB_URI:', process.env.MONGODB_URI ? '✅ Definido' : '❌ No definido');

// 3. Recomendaciones
console.log('\n3. Recomendaciones:');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('tu_super_secreto')) {
    console.log('   ⚠️  Cambia JWT_SECRET por uno seguro');
}
if (!process.env.MONGODB_URI || !process.env.MONGODB_URI.includes('/emocare')) {
    console.log('   ⚠️  Asegúrate que MONGODB_URI termine con /emocare_ai_db');
}