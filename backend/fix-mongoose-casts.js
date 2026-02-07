# backend / fix - mongoose - casts.js
const fs = require('fs');
const path = require('path');

const files = [
    'src/users/users.service.ts',
    'src/chat/chat.service.ts',
    'src/content/content.service.ts',
    'src/notifications/notifications.service.ts'
];

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');

        // Corregir casts de Mongoose
        content = content.replace(/as User\[\]/g, 'as unknown as User[]');
        content = content.replace(/as User\b/g, 'as unknown as User');
        content = content.replace(/as ChatMessage\[\]/g, 'as unknown as ChatMessage[]');
        content = content.replace(/as ChatMessage\b/g, 'as unknown as ChatMessage');
        content = content.replace(/as ChatSession\[\]/g, 'as unknown as ChatSession[]');
        content = content.replace(/as ChatSession\b/g, 'as unknown as ChatSession');
        content = content.replace(/as ContentItem\[\]/g, 'as unknown as ContentItem[]');
        content = content.replace(/as ContentItem\b/g, 'as unknown as ContentItem');
        content = content.replace(/as Notification\[\]/g, 'as unknown as Notification[]');
        content = content.replace(/as Notification\b/g, 'as unknown as Notification');

        fs.writeFileSync(filePath, content);
        console.log(`Corregido: ${file}`);
    }
});