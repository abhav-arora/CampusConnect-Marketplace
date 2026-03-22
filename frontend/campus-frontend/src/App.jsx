import { useState, useEffect } from 'react';
import Marketplace from './markteplace'; 

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  
  // Check if user is already logged in by looking for the token
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('marketplace_token');
    if (token) setIsAuthenticated(true);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('marketplace_token');
    setIsAuthenticated(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Processing...' });

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const url = `http://localhost:5000${endpoint}`;
    const payload = isLogin ? { email: formData.email, password: formData.password } : formData;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.token) {
          localStorage.setItem('marketplace_token', data.token);
          setIsAuthenticated(true); // Boom! Switch to Marketplace View
        } else {
          setStatus({ type: 'success', message: "Registration successful! Now please login." });
          setIsLogin(true); // Switch to login tab
        }
      } else {
        setStatus({ type: 'error', message: data.error });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Server error. Is the backend running?' });
    }
  };

  // If logged in, show the Marketplace Feed!
  if (isAuthenticated) {
    return <Marketplace onLogout={handleLogout} />;
  }

  // Otherwise, show the Login/Register Screen
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Campus Connect</h2>
        
        {status.message && (
          <div className={`p-3 rounded mb-4 text-sm font-medium ${
            status.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required={!isLogin}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Your Name" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">College Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="student@iitp.ac.in" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
            {isLogin ? 'Sign In' : 'Register'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setStatus({ type: '', message: '' }); }} className="text-sm text-blue-600 hover:text-blue-500 font-medium">
            {isLogin ? "Don't have an account? Register" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;