import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import helmet from 'helmet';
import morgan from 'morgan';
import { OpenAI } from 'openai';

const app = express();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(helmet());
app.use(cors({ origin: ['http://localhost:3003', 'http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB conectado"))
  .catch(err => console.error("❌ MongoDB error:", err));

// Esquemas
const userSchema = new mongoose.Schema({ name: String, email: String, gender: String });
const chatSchema = new mongoose.Schema({ userId: String, userMessage: String, aiResponse: String });

const User = mongoose.model('User', userSchema);
const Chat = mongoose.model('Chat', chatSchema);

// Rutas
app.get('/health', (req, res) => res.json({ status: 'healthy', timestamp: new Date().toISOString() }));
app.get('/', (req, res) => res.json({ message: 'EmoCare AI Backend' }));

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, name } = req.body;
    let user = await User.findOne({ email }) || new User({ name: name || "Usuario", email, gender: "other" });
    await user.save();
    res.json({ success: true, token: 'mock_' + Date.now(), user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;
    console.log("📨 Mensaje recibido:", message.substring(0, 50) + "...");
    
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Eres EmoCare AI. Responde en español de forma empática.' },
        { role: 'user', content: message }
      ],
      temperature: 0.7,
      max_tokens: 500
    });
    
    const aiResponse = completion.choices[0].message.content;
    console.log("🤖 Respuesta:", aiResponse.substring(0, 50) + "...");
    
    const chat = new Chat({ userId, userMessage: message, aiResponse });
    await chat.save();
    
    res.json({
      success: true,
      response: aiResponse,
      emotion: 'neutral',
      timestamp: new Date().toISOString(),
      note: '✅ OpenAI funcionando'
    });
  } catch (error) {
    console.error("❌ Error:", error.message);
    const status = error.message.includes('429') ? 429 : error.message.includes('401') ? 401 : 500;
    res.status(status).json({ 
      success: false, 
      error: error.message.includes('429') ? 'Créditos excedidos' : 
             error.message.includes('401') ? 'Clave API inválida' : 'Error del servidor'
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🚀 Backend en http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`🤖 OpenAI: ${process.env.OPENAI_MODEL || 'gpt-4o-mini'}`);
  console.log('='.repeat(50));
});
