import { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // localStorage'dan user bilgisini kontrol et
    const storedUser = localStorage.getItem('vlc_user');
    console.log('App - localStorage user:', storedUser);
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('App - User loaded:', userData);
        setUser(userData);
      } catch (err) {
        console.error('App - User parse error:', err);
        localStorage.removeItem('vlc_user');
      }
    } else {
      console.warn('App - No user in localStorage');
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return user ? <DashboardPage /> : <LoginPage />;
}

export default App;
