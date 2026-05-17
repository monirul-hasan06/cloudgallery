import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL;

function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');

  const showMessage = (msg, isError = false) => {
    setMessage({ text: msg, error: isError });
    setTimeout(() => setMessage(null), 3000);
  };

  const fetchImages = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/images`);
      setImages(res.data.images);
    } catch (err) {
      console.error(err);
      showMessage('Failed to load images', true);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showMessage('Please select a file!', true);
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      setUploading(true);
      const res = await axios.post(`${API_URL}/upload`, formData);
      if (res.data.success) {
        showMessage('Image uploaded successfully!');
        setSelectedFile(null);
        setPreview(null);
        fetchImages();
      }
    } catch (err) {
      showMessage(err.response?.data?.error || 'Upload failed!', true);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      await axios.delete(`${API_URL}/images/${id}`);
      showMessage('Image deleted successfully!');
      fetchImages();
    } catch (err) {
      showMessage('Delete failed!', true);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  return (
    <div className="container">
      <h1>📸 CloudGallery</h1>

      {message && (
        <div className={`message ${message.error ? 'error' : 'success'}`}>
          {message.text}
        </div>
      )}

      <div className="upload-card">
        <form onSubmit={handleUpload}>
          <div className="file-input-wrapper">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              id="file-input"
            />
            <label htmlFor="file-input" className="file-label">
              Choose Image
            </label>
          </div>

          {preview && (
            <div className="preview">
              <img src={preview} alt="Preview" />
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="upload-btn"
          >
            {uploading ? 'Uploading...' : 'Upload to Cloudinary'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="loader">Loading images...</div>
      ) : (
        <div className="gallery">
          {images.length === 0 ? (
            <div className="empty-state">
              <p>No images yet. Upload your first image!</p>
            </div>
          ) : (
            images.map((img) => (
              <div key={img._id} className="image-card">
                <img src={img.url} alt={img.filename} />
                <div className="image-info">
                  <p className="filename">{img.filename}</p>
                  <p className="date">{new Date(img.createdAt).toLocaleDateString()}</p>
                  <button onClick={() => handleDelete(img._id)} className="delete-btn">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;