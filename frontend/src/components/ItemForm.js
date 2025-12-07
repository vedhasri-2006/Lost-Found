import { useState } from 'react';
import { itemsAPI } from '../api/items';

export default function ItemForm({ type = 'LOST', onSuccess }) {
  const [fields, setFields] = useState({
    title: '',
    description: '',
    location: '',
    date: '',
    contactPhone: '',
    image: null,
  });
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files && files[0]) {
      setFields({ ...fields, [name]: files[0] });
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(files[0]);
    } else {
      setFields({ ...fields, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      await itemsAPI.createItem({ ...fields, type });
      setMessage(`Successfully posted ${type.toLowerCase()} item!`);
      setFields({ title: '', description: '', location: '', date: '', contactPhone: '', image: null });
      setPreview(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to post item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
      <h2>Post {type} Item</h2>
      <input
        name="title"
        value={fields.title}
        onChange={handleChange}
        placeholder="Title"
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <textarea
        name="description"
        value={fields.description}
        onChange={handleChange}
        placeholder="Description"
        required
        rows="4"
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <input
        name="location"
        value={fields.location}
        onChange={handleChange}
        placeholder="Location"
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <input
        name="date"
        type="date"
        value={fields.date}
        onChange={handleChange}
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <input
        name="contactPhone"
        type="tel"
        value={fields.contactPhone}
        onChange={handleChange}
        placeholder="Contact Phone Number"
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <div style={{ margin: '10px 0' }}>
        <label>Photo (Optional):</label>
        <input
          name="image"
          type="file"
          accept="image/*"
          onChange={handleChange}
          style={{ width: '100%', padding: '8px', marginTop: '5px' }}
        />
        {preview && (
          <img
            src={preview}
            alt="Preview"
            style={{ maxWidth: '200px', marginTop: '10px', display: 'block' }}
          />
        )}
      </div>
      <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px', marginTop: '10px' }}>
        {loading ? 'Posting...' : `Post ${type} Item`}
      </button>
      {message && (
        <div style={{ color: message.includes('Success') ? 'green' : 'red', marginTop: '10px' }}>
          {message}
        </div>
      )}
    </form>
  );
}

