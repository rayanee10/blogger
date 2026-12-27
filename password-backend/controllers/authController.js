const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const cloudinary = require('../config/cloudinary')

// 📷 رفع buffer إلى Cloudinary
const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'avatars' },
      (error, result) => (error ? reject(error) : resolve(result))
    )
    stream.end(buffer)
  })

// ---------- REGISTER ----------
const register = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' })
    }

    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(409).json({ message: 'email already used' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({ email, password: hashedPassword })

    res.status(201).json({ id: user._id, email: user.email })
  } catch (err) {
    next(err)
  }
}

// ---------- LOGIN ----------
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'invalid email or password' })
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.status(200).json({
      message: 'login successful',
      token,
      user: { id: user._id, email: user.email, role: user.role },
    })
  } catch (err) {
    next(err)
  }
}

// ---------- GET PROFILE ----------
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password')

    if (!user) {
      return res.status(404).json({ message: 'user not found' })
    }
    res.status(200).json(user)
  } catch (err) {
    next(err)
  }
}

// 📷 ---------- UPDATE PROFILE (صورة) ----------
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: 'user not found' })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'no file uploaded' })
    }

    const result = await uploadToCloudinary(req.file.buffer)
    user.avatar = result.secure_url
    await user.save()

    res.status(200).json({ id: user._id, email: user.email, avatar: user.avatar })
  } catch (err) {
    next(err)
  }
}

module.exports = { register, login, getProfile, updateProfile }