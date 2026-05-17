import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchImages = async () => {
    try {
      const res = await axios.get(`${API_URL}/images`);
      setImages(res.data.images);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>CloudGallery</h1>
      {images.map(img => (
        <div key={img._id}>
          <img src={img.url} alt={img.filename} width="200" />
        </div>
      ))}
    </div>
  );
}

export default App;