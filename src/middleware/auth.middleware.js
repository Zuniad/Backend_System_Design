const jwt = require('jsonwebtoken');
const ApiError = require('../utils/apiError');
const prisma = require('../config/db');
const redisClient = require('../config/redis');

const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.accessToken || (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (!token) {
      throw new ApiError(401, 'Not authorized, no token provided');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    
    // Check if user session/token was revoked via Redis Blacklist
    const isRevoked = await redisClient.get(`blacklist:${token}`);
    if (isRevoked) {
      throw new ApiError(401, 'Token has been revoked');
    }

    // Attach user to req
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: { select: { name: true } } }
    });

    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    // Flatten role for frontend convenience
    req.user = { id: user.id, email: user.email, role: user.role.name };
    next();
  } catch (error) {
    next(new ApiError(401, 'Not authorized, token failed'));
  }
};

module.exports = { protect };
