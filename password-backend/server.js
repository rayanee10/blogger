require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const authRoutes = require('./routes/authRoutes')

const app = express()

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors())
app.use(express.json())

app.use('/api', authRoutes)

// معالج الأخطاء (يشمل أخطاء multer)
app.use((err, req, res, next) => {
  console.error(err.message)
  const isUploadError = err.name === 'MulterError' || err.message === 'only images are allowed'
  res.status(isUploadError ? 400 : 500).json({ message: err.message || 'server error' })
})

mongoose
  .connect('mongodb://127.0.0.1:27017/password-db')
  .then(() => app.listen(3000, () => console.log('server running on port 3000')))
  .catch((err) => console.error('db connection failed:', err.message))