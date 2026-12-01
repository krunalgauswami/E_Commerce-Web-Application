import jwt from 'jsonwebtoken';
export const adminMiddleware = (req, res, next) => {
  const h = req.headers.authorization;
  const token = (h === null || h === void 0 ? void 0 : h.startsWith ('Bearer '))
    ? h.split (' ')[1]
    : null;
  if (!token) return res.status (401).json ({message: 'Admin login required'});
  try {
    const d = jwt.verify (
      token,
      process.env.JWT_SECRET || 'easyshop_dev_secret'
    );
    if (d.role !== 'admin')
      return res.status (403).json ({message: 'Admin access required'});
    req.admin = d;
    next ();
  } catch (error) {
    return res
      .status (401)
      .json ({message: 'Invalid or expired admin session'});
  }
};
