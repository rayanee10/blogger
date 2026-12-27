const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatar: { type: String, default: '' },   // 📷 رابط الصورة من Cloudinary
  },
  { timestamps: true }
)

module.exports = mongoose.model('User', userSchema)