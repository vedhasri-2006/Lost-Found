import { useEffect, useState } from 'react';
import { itemsAPI } from '../api/items';

export default function ItemList({ type = null }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const data = await itemsAPI.getItems(type);
        setItems(data);
      } catch (err) {
        console.error('Failed to fetch items:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [type]);

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>{type ? `${type} Items` : 'All Items'}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {items.map((item) => (
          <div key={item._id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px' }}>
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '4px' }}
              />
            )}
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p><strong>Location:</strong> {item.location}</p>
            <p><strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</p>
            <p><strong>Contact:</strong> {item.contactPhone}</p>
            <p><strong>Type:</strong> {item.type} | <strong>Status:</strong> {item.status}</p>
          </div>
        ))}
      </div>
      {items.length === 0 && <div>No items found.</div>}
    </div>
  );
}

