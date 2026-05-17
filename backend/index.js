const express = require('express');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

const storage = multer.memoryStorage();
const upload = multer({ storage });

const imageSchema = new mongoose.Schema({
  public_id: String,
  url: String,
  filename: String,
  size: Number,
  format: String,
  createdAt: { type: Date, default: Date.now }
});

const Image = mongoose.model('Image', imageSchema);

app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });

    const fileStr = req.file.buffer.toString('base64');
    const fileDataURI = `data:${req.file.mimetype};base64,${fileStr}`;

    const result = await cloudinary.uploader.upload(fileDataURI, {
      folder: 'cloudgallery'
    });

    const newImage = new Image({
      public_id: result.public_id,
      url: result.secure_url,
      filename: req.file.originalname,
      size: result.bytes,
      format: result.format
    });

    await newImage.save();
    res.json({ success: true, image: newImage });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/images', async (req, res) => {
  const images = await Image.find().sort({ createdAt: -1 });
  res.json({ success: true, images });
});

app.delete('/api/images/:id', async (req, res) => {
  const image = await Image.findById(req.params.id);
  if (!image) return res.status(404).json({ error: 'Not found' });
  
  await cloudinary.uploader.destroy(image.public_id);
  await Image.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.get('/', (req, res) => {
  res.send('CloudGallery API Running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));