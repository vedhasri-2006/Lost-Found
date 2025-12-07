import { useEffect, useState } from 'react';
import apiClient from '../api/client';

export default function MatchList() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await apiClient.get('/api/matches');
        setMatches(response.data);
      } catch (err) {
        console.error('Failed to fetch matches:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const handleConfirm = async (matchId) => {
    try {
      await apiClient.post('/api/matches/confirm', { matchId });
      alert('Match confirmed!');
      // Refresh matches
      const response = await apiClient.get('/api/matches');
      setMatches(response.data);
    } catch (err) {
      alert('Failed to confirm match');
    }
  };

  if (loading) return <div>Loading matches...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Matches</h2>
      {matches.map((match) => {
        const lost = match.lostItemId;
        const found = match.foundItemId;
        const lostOwner = lost?.postedBy;
        const foundOwner = found?.postedBy;
        return (
          <div key={match._id} style={{ border: '1px solid #ccc', padding: '15px', margin: '10px 0', borderRadius: '8px' }}>
            <h3>Match Score: {match.finalScore?.toFixed(2)}</h3>
            <p>Text Similarity: {match.textScore?.toFixed(2)} | Image Similarity: {match.imageScore?.toFixed(2)}</p>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 280px' }}>
                <h4>Lost Item</h4>
                <p><strong>Title:</strong> {lost?.title}</p>
                <p><strong>Location:</strong> {lost?.location}</p>
                <p><strong>Date:</strong> {lost?.date ? new Date(lost.date).toLocaleDateString() : '-'}</p>
                {lostOwner && (
                  <p>
                    <strong>Owner:</strong> {lostOwner.name} | {lostOwner.email} {lostOwner.phoneNumber ? `| ${lostOwner.phoneNumber}` : ''}
                  </p>
                )}
              </div>

              <div style={{ flex: '1 1 280px' }}>
                <h4>Found Item</h4>
                <p><strong>Title:</strong> {found?.title}</p>
                <p><strong>Location:</strong> {found?.location}</p>
                <p><strong>Date:</strong> {found?.date ? new Date(found.date).toLocaleDateString() : '-'}</p>
                {foundOwner && (
                  <p>
                    <strong>Finder:</strong> {foundOwner.name} | {foundOwner.email} {foundOwner.phoneNumber ? `| ${foundOwner.phoneNumber}` : ''}
                  </p>
                )}
              </div>
            </div>

            <div style={{ marginTop: '8px' }}>
              {foundOwner?.email && (
                <a href={`mailto:${foundOwner.email}`} style={{ marginRight: '10px' }}>Email Finder</a>
              )}
              {foundOwner?.phoneNumber && (
                <a href={`tel:${foundOwner.phoneNumber}`}>Call Finder</a>
              )}
            </div>

            <p style={{ marginTop: '8px' }}>Status: {match.status}</p>
            {match.status === 'PENDING' && (
              <button onClick={() => handleConfirm(match._id)} style={{ padding: '8px 15px', marginTop: '10px' }}>
                Confirm Match
              </button>
            )}
          </div>
        );
      })}
      {matches.length === 0 && <div>No matches found.</div>}
    </div>
  );
}




