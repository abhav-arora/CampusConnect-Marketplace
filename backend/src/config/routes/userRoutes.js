import express from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = express.Router();

// GET /api/users/profile - Protected
router.get('/profile', requireAuth, getProfile);

// PUT /api/users/profile - Protected
router.put('/profile', requireAuth, updateProfile);

export default router;