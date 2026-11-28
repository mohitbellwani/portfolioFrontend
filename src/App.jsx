import { useState, useEffect } from 'react'
import './App.css'
import PortfolioPage from './portfoliopage/portfoliopage'; 
import GhostProtocol from './pages/GhostProtocol';
import AdminDashboard from './pages/AdminDashboard';
import Portfolio4KJourney from './pages/Portfolio4KJourney';
// Use the React entrypoint for Vercel Analytics in a Vite/CRA-style app
import { Analytics } from '@vercel/analytics/react';

function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    window.location.pathname.replace(/\/+$/, '').toLowerCase()
  );

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname.replace(/\/+$/, '').toLowerCase());
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  useEffect(() => {
    if (currentPath === '/4k') {
      window.history.replaceState(null, '', '/journey');
      setCurrentPath('/journey');
    }
  }, [currentPath]);

  useEffect(() => {
    if (currentPath === '/ghost-protocol') {
      document.title = 'Ghost Protocol | Attendance Control';
    } else if (currentPath === '/admin') {
      document.title = 'OCI Admin | Server Telemetry & Safeguard';
    } else if (currentPath === '/journey' || currentPath === '/4k') {
      document.title = 'Mohit Bellwani | Space Journey Mode';
    } else {
      document.title = 'Mohit Bellwani';
    }
  }, [currentPath]);

  if (currentPath === '/ghost-protocol') {
    return <GhostProtocol />;
  }

  if (currentPath === '/admin') {
    return <AdminDashboard />;
  }

  if (currentPath === '/journey' || currentPath === '/4k') {
    return <Portfolio4KJourney />;
  }

  return (
    <div className="App">
      {/* Render the Portfolio Page here */}
      <PortfolioPage />
      <Analytics/>
    </div>
  )
}

export default App
