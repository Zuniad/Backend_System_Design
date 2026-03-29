const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../../config/db');
const redisClient = require('../../config/redis');
const ApiError = require('../../utils/apiError');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const register = async (userData) => {
  const existingUser = await prisma.user.findUnique({ where: { email: userData.email } });
  if (existingUser) {
    throw new ApiError(409, 'Email already in use');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(userData.password, salt);

  // Find or create a default role for the user relation
  let defaultRole = await prisma.role.findUnique({ where: { name: 'USER' } });
  if (!defaultRole) {
    defaultRole = await prisma.role.create({ data: { name: 'USER' } });
  }

  const user = await prisma.user.create({
    data: {
      email: userData.email,
      password: passwordHash, // mapped exactly to your schema
      roleId: defaultRole.id
    },
    include: { role: true }
  });

  return { id: user.id, email: user.email, role: user.role.name };
};

const login = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = generateTokens(user.id);
  
  // Store valid refresh token in Redis with 7 days expiration for rotation/tracking
  await redisClient.set(`refresh_token:${user.id}`, tokens.refreshToken, 'EX', 7 * 24 * 60 * 60);

  return { user: { id: user.id, email: user.email, role: user.role.name }, tokens };
};

const refreshAuth = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Validate against stored token to detect reuse / ensure rotation
    const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);
    if (!storedToken || storedToken !== refreshToken) {
      throw new Error();
    }

    const tokens = generateTokens(decoded.id);
    
    // Rotate token
    await redisClient.set(`refresh_token:${decoded.id}`, tokens.refreshToken, 'EX', 7 * 24 * 60 * 60);
    
    return tokens;
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
};

const logout = async (userId, accessToken) => {
  // Invalidate refresh token
  await redisClient.del(`refresh_token:${userId}`);
  
  // Blacklist access token for its remaining TTL to prevent immediate reuse
  const decoded = jwt.decode(accessToken);
  if (decoded && decoded.exp) {
    const ttl = decoded.exp - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
      await redisClient.set(`blacklist:${accessToken}`, 'revoked', 'EX', ttl);
    }
  }
};

module.exports = { register, login, refreshAuth, logout };
