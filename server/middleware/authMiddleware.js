const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pinbuy_dev_secret_change_in_production';

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Akses ditolak. Token autentikasi tidak ditemukan.',
    });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      error: 'Akses ditolak. Token kosong.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Sesi login telah berakhir. Silakan login kembali.',
      });
    }
    return res.status(401).json({
      error: 'Token tidak valid.',
    });
  }
}

module.exports = authMiddleware;
