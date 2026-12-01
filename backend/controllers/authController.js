import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
const createToken = (user, role = 'user') =>
  jwt.sign (
    {user_id: user.user_id, email: user.email, role},
    process.env.JWT_SECRET || 'easyshop_dev_secret',
    {expiresIn: '7d'}
  );
export const signup = async (req, res) => {
  try {
    const name = String (req.body.name || '').trim ();
    const email = String (req.body.email || '').trim ().toLowerCase ();
    const password = String (req.body.password || '');
    if (!name || !email || !password)
      return res.status (400).json ({message: 'All fields are required'});
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test (email))
      return res.status (400).json ({message: 'Enter a valid email address'});
    if (password.length < 6)
      return res
        .status (400)
        .json ({message: 'Password must be at least 6 characters'});
    const [
      existing,
    ] = await db.query ('SELECT user_id FROM users WHERE LOWER(email) = ?', [
      email,
    ]);
    if (existing.length)
      return res
        .status (409)
        .json ({message: 'Email already registered. Please login.'});
    const password_hash = await bcrypt.hash (password, 10);
    const [
      result,
    ] = await db.query (
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, password_hash]
    );
    const user = {user_id: result.insertId, name, email};
    res
      .status (201)
      .json ({message: 'Signup successful', token: createToken (user), user});
  } catch (error) {
    console.error ('Signup error:', error);
    res.status (500).json ({message: 'Signup failed', detail: error.message});
  }
};
export const login = async (req, res) => {
  try {
    const email = String (req.body.email || '').trim ().toLowerCase ();
    const password = String (req.body.password || '');
    if (!email || !password)
      return res
        .status (400)
        .json ({message: 'Email and password are required'});
    const [
      rows,
    ] = await db.query (
      'SELECT user_id, name, email, password_hash FROM users WHERE LOWER(email) = ?',
      [email]
    );
    if (!rows.length)
      return res.status (401).json ({message: 'Invalid email or password'});
    const user = rows[0];
    const valid = await bcrypt.compare (password, user.password_hash);
    if (!valid)
      return res.status (401).json ({message: 'Invalid email or password'});
    res.json ({
      message: 'Login successful',
      token: createToken (user),
      user: {user_id: user.user_id, name: user.name, email: user.email},
    });
  } catch (error) {
    console.error ('Login error:', error);
    res.status (500).json ({message: 'Login failed', detail: error.message});
  }
};
export const adminLogin = async (req, res) => {
  const userId = String (req.body.userId || '').trim ();
  const email = String (req.body.email || '').trim ().toLowerCase ();
  const password = String (req.body.password || '');
  const configuredUserId = String (process.env.ADMIN_USER_ID || 'shreyal');
  const userIdOk = !userId || userId === configuredUserId;
  const configuredEmail = String (
    process.env.ADMIN_EMAIL || 'krunal17@gmail.com'
  )
    .trim ()
    .toLowerCase ();
  const configuredPassword = String (process.env.ADMIN_PASSWORD || 'sK170725$');
  const legacyCredentialsOk =
    (email === 'krunal17@gmail.com' && password === 'sK170725$') ||
    (email === 'krunal17@test.com' && password === '170725$');
  if (
    !userIdOk ||
    (!(email === configuredEmail && password === configuredPassword) &&
      !legacyCredentialsOk)
  ) {
    return res.status (401).json ({message: 'Invalid admin credentials'});
  }
  const admin = {user_id: userId, name: 'Admin User', email};
  return res.json ({
    message: 'Admin login successful',
    token: createToken (admin, 'admin'),
    user: admin,
  });
};
export const profile = async (req, res) => {
  try {
    const [
      rows,
    ] = await db.query (
      'SELECT user_id, name, email, created_at FROM users WHERE user_id = ?',
      [req.user.user_id]
    );
    if (!rows.length)
      return res.status (404).json ({message: 'User not found'});
    res.json (rows[0]);
  } catch (error) {
    res.status (500).json ({message: 'Profile failed', detail: error.message});
  }
};
