import 'dotenv/config';

import express from 'express';
import cors from 'cors';


// Load environment variables from .env file


const app = express();

// --- Middlewares ---
// CORS allows your React frontend to communicate with this backend
app.use(cors()); 
// This allows Express to parse JSON data sent in the request body
app.use(express.json()); 

// --- Import Routes (Commented out for now until we create them) ---
import authRoutes from './config/routes/authRoutes.js';
import userRoutes from './config/routes/userRoutes.js';
import productRoutes from './config/routes/productRoutes.js';

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);

// --- Health Check Route ---
// Hit this route in Postman or browser to check if the server is alive
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'success', 
    message: 'Campus Marketplace API is running smoothly! 🚀' 
  });
});

// --- 404 Handler ---
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// --- Start the Server ---
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is up and running on http://localhost:${PORT}`);
});