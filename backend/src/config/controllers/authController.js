import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../utils/db.js';

// --- REGISTER A NEW STUDENT ---
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Enforce College Domain Security
    if (!email.endsWith('@iitp.ac.in')) {
      return res.status(403).json({ error: 'Access denied. Please use your official @iitp.ac.in email ID.' });
    }

    // 2. Check if student already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'This email is already registered.' });
    }

    // 3. Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 4. Save to Database
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        // isVerified is false by default based on our schema
      },
    });

    res.status(201).json({ 
      message: 'Registration successful!', 
      userId: newUser.id 
    });

  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
};

// --- LOGIN STUDENT ---
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 2. Check password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 3. Generate JWT Token
    // Users will send this token in future requests to prove who they are
    const token = jwt.sign(
      { userId: user.id, email: user.email }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' } // Token expires in 7 days
    );

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
};