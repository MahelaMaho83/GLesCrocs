import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import NavBar from './components/NavBar';
import AppRoutes from './routes';
import './App.css';

function App() {
  const [clientNumber, setClientNumber] = useState(null);

  useEffect(() => {
    // Récupérer le numéro de file depuis localStorage au démarrage
    const savedQueueNumber = localStorage.getItem('clientQueueNumber');
    if (savedQueueNumber) {
      setClientNumber(parseInt(savedQueueNumber));
    }
  }, []);

  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <NavBar />
        <main style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <AppRoutes clientNumber={clientNumber} />
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;