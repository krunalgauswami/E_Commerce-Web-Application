import express from 'express';
import db from '../config/db.js';
const r = express.Router ();
r.post ('/', async (req, res) => {
  try {
    const name = String (req.body.name || '').trim ();
    const email = String (req.body.email || '').trim ();
    const subject = String (req.body.subject || '').trim ();
    const message = String (req.body.message || '').trim ();
    const userId = Number (req.body.user_id) || null;
    if (!name || !email || !subject || !message) {
      return res
        .status (400)
        .json ({message: 'Name, email, subject and message are required'});
    }
    if (
      name.length > 100 ||
      email.length > 150 ||
      subject.length > 200 ||
      message.length > 2000
    ) {
      return res.status (400).json ({message: 'Message details are too long'});
    }
    await db.query (`CREATE TABLE IF NOT EXISTS contact_messages (
      message_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL,
      subject VARCHAR(200) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'New',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_contact_created(created_at),
      INDEX idx_contact_status(status)
    )`);
    await db.query (
      'INSERT INTO contact_messages(user_id,name,email,subject,message) VALUES(?,?,?,?,?)',
      [userId, name, email, subject, message]
    );
    res.status (201).json ({message: 'Message sent successfully'});
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Message could not be sent', error: e.message});
  }
});
export default r;
