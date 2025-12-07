import { useState } from 'react';
import { authAPI } from '../api/auth';
import { useNavigate } from 'react-router-dom';

export default function AuthForm({ isLogin = true }) {
  const [form, setForm] = useState({ name: '', email: '', collegeId: '', phoneNumber: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Trim and validate form before sending
        const email = form.email.trim();
        const password = form.password.trim();
        
        if (!email || !password) {
          setError('Please fill in both email and password');
          setLoading(false);
          return;
        }
        console.log('🔐 Attempting login with:', { email });
        const result = await authAPI.login({ email, password });
        console.log('✅ Login successful:', result);
        navigate('/dashboard');
      } else {
        // Trim and validate form before sending
        const trimmedForm = {
          name: form.name.trim(),
          email: form.email.trim(),
          collegeId: form.collegeId.trim(),
          phoneNumber: form.phoneNumber.trim(),
          password: form.password.trim()
        };
        
        if (!trimmedForm.name || !trimmedForm.email || !trimmedForm.collegeId || !trimmedForm.phoneNumber || !trimmedForm.password) {
          setError('Please fill in all required fields');
          setLoading(false);
          return;
        }
        console.log('📝 Attempting registration with:', { 
          name: trimmedForm.name, 
          email: trimmedForm.email, 
          collegeId: trimmedForm.collegeId 
        });
        await authAPI.register(trimmedForm);
        setForm({ name: '', email: '', collegeId: '', phoneNumber: '', password: '' });
        alert('Registration successful! Please login.');
        navigate('/login');
      }
    } catch (err) {
      console.error('❌ Auth error:', err);
      const errorMessage = err.response?.data?.error || err.message || (isLogin ? 'Login failed' : 'Registration failed');
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: errorMessage
      });
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '20px auto', padding: '20px' }}>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {!isLogin && (
        <>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            required
            style={{ width: '100%', padding: '8px', margin: '5px 0' }}
          />
          <input
            name="collegeId"
            value={form.collegeId}
            onChange={handleChange}
            placeholder="College ID"
            required
            style={{ width: '100%', padding: '8px', margin: '5px 0' }}
          />
          <input
            name="phoneNumber"
            type="tel"
            value={form.phoneNumber}
            onChange={handleChange}
            placeholder="Phone Number"
            required
            style={{ width: '100%', padding: '8px', margin: '5px 0' }}
          />
        </>
      )}
      <input
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Email"
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <input
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Password"
        required
        style={{ width: '100%', padding: '8px', margin: '5px 0' }}
      />
      <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px', marginTop: '10px' }}>
        {loading ? 'Loading...' : (isLogin ? 'Login' : 'Register')}
      </button>
      {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
    </form>
  );
}

