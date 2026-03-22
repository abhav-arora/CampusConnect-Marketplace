import jwt from 'jsonwebtoken';

export const requireAuth = (req, res, next) => {
  // 1. Check if the Authorization header exists
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  // 2. Extract the token (Format is "Bearer <token>")
  const token = authHeader.split(' ')[1];

  try {
    // 3. Verify the token using your secret key from .env
    const decodedPayload = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Attach the user info (userId, email) to the request object
    // This allows your controllers to know exactly who is making the request!
    req.user = decodedPayload; 
    
    // 5. Pass control to the next function (the actual route controller)
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }
};