const authService = require('./auth.service');
const asyncHandler = require('../../utils/asyncHandler');

// Helper to configure strict secure cookies
const setCookies = (res, tokens) => {
  const isProd = process.env.NODE_ENV === 'production';
  
  res.cookie('refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.cookie('accessToken', tokens.accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: 15 * 60 * 1000 // 15 mins
  });
};

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  res.status(201).json({ status: 'success', data: { user } });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, tokens } = await authService.login(email, password);
  
  setCookies(res, tokens);
  
  res.status(200).json({ status: 'success', data: { user, accessToken: tokens.accessToken } });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return res.status(401).json({ status: 'error', message: 'No refresh token provided' });
  }

  const tokens = await authService.refreshAuth(refreshToken);
  setCookies(res, tokens);

  res.status(200).json({ status: 'success', data: { accessToken: tokens.accessToken } });
});

const logout = asyncHandler(async (req, res) => {
  const accessToken = req.cookies.accessToken || req.headers.authorization?.split(' ')[1];
  
  if (req.user && accessToken) {
    await authService.logout(req.user.id, accessToken);
  }

  res.clearCookie('refreshToken');
  res.clearCookie('accessToken');
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
});

const getCsrfToken = (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
};

module.exports = { register, login, refresh, logout, getCsrfToken };
