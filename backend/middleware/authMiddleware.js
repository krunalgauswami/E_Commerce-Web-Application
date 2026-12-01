import jwt from 'jsonwebtoken';
export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = (authHeader === null || authHeader === void 0
    ? void 0
    : authHeader.startsWith ('Bearer '))
    ? authHeader.split (' ')[1]
    : null;
  if (!token) return res.status (401).json ({message: 'Login required'});
  try {
    const decoded = jwt.verify (token, process.env.JWT_SECRET);
    req.user = decoded;
    next ();
  } catch (error) {
    return res.status (401).json ({message: 'Invalid or expired token'});
  }
};
