const express = require('express')
const rateLimit = require('express-rate-limit')
const router = express.Router()

const { register, login, getProfile, updateProfile } = require('../controllers/authController')
const auth = require('../middleware/auth')
const isAdmin = require('../middleware/isAdmin')
const upload = require('../middleware/upload')

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'too many login attempts, try again after 15 minutes' },
})

router.post('/register', register)
router.post('/login', loginLimiter, login)

router.get('/profile', auth, getProfile)
router.put('/profile', auth, upload.single('avatar'), updateProfile)   // 📷

router.get('/admin', auth, isAdmin, (req, res) => {
  res.json({ message: 'welcome admin' })
})

module.exports = router