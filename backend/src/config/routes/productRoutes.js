import express from 'express';
import { createProduct, getProducts, expressInterest, markAsSold } from '../controllers/productController.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = express.Router();

// GET /api/products (Marketplace feed - Logged in students only)
router.get('/', requireAuth, getProducts);

// POST /api/products (Create a listing)
router.post('/', requireAuth, createProduct);

// POST /api/products/:id/interest (Click "I'm interested")
router.post('/:id/interest', requireAuth, expressInterest);

// PUT /api/products/:id/sold (Seller manually updates stock after offline deal)
router.put('/:id/sold', requireAuth, markAsSold);

export default router;