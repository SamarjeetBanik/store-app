const mongoose = require('mongoose');

// This defines what a "User" document looks like in MongoDB.
// Each user has a username, a hashed password, and a role (admin or user).
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },       // stored as a bcrypt hash, never plain text
  role:     { type: String, enum: ['admin', 'user'], default: 'user' }
});

module.exports = mongoose.model('User', userSchema);
