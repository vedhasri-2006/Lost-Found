import { useEffect, useState } from 'react';
import { itemsAPI } from '../api/items';
import { Link } from 'react-router-dom';
import { authAPI } from '../api/auth';

export default function Dashboard() {
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyItems = async () => {
      try {
        const data = await itemsAPI.getMyItems();
        setMyItems(data);
      } catch (err) {
        console.error('Failed to fetch items:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyItems();
  }, []);

  const handleLogout = () => {
    authAPI.logout();
    window.location.href = '/login';
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Dashboard</h1>
        <div>
          <Link to="/post-lost" style={{ marginRight: '10px', padding: '8px 15px', background: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            Post Lost
          </Link>
          <Link to="/post-found" style={{ marginRight: '10px', padding: '8px 15px', background: '#28a745', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
            Post Found
          </Link>
          <Link to="/matches" style={{ marginRight: '10px', padding: '8px 15px', background: '#ffc107', color: 'black', textDecoration: 'none', borderRadius: '4px' }}>
            Matches
          </Link>
          <button onClick={handleLogout} style={{ padding: '8px 15px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      <h2>My Posted Items</h2>
      {myItems.length === 0 ? (
        <div>You haven't posted any items yet.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {myItems.map((item) => (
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
              <p><strong>Contact:</strong> {item.contactPhone}</p>
              <p><strong>Status:</strong> {item.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

