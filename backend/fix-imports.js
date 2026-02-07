const fs = require('fs');
const path = require('path');

const filesToFix = [
    'src/auth/auth.module.ts',
    'src/admin/admin.module.ts',
    'src/users/users.module.ts',
    'src/payments/payments.module.ts',
    'src/notifications/notifications.module.ts',
];

filesToFix.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');

        // Verificar si el import existe
        if (content.includes("from '../users/schemas/user.schema'") ||
            content.includes("from './schemas/user.schema'")) {
            console.log(`✅ ${file} - Import exists`);
        } else {
            console.log(`⚠️  ${file} - No user.schema import found`);
        }
    } else {
        console.log(`❌ ${file} - File not found, may not be needed`);
    }
});