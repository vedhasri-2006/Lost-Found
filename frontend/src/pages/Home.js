import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ 
      padding: '40px', 
      textAlign: 'center', 
      maxWidth: '800px', 
      margin: '0 auto' 
    }}>
      <h1 style={{ fontSize: '3em', marginBottom: '20px' }}>
        🔍 Lost & Found
      </h1>
      <p style={{ fontSize: '1.2em', marginBottom: '30px' }}>
        Find your lost items or help others find theirs
      </p>
      
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
        <Link 
          to="/register" 
          style={{
            padding: '12px 30px',
            background: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '5px',
            fontSize: '1.1em'
          }}
        >
          Get Started
        </Link>
        <Link 
          to="/login" 
          style={{
            padding: '12px 30px',
            background: '#28a745',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '5px',
            fontSize: '1.1em'
          }}
        >
          Login
        </Link>
      </div>
    </div>
  );
}


