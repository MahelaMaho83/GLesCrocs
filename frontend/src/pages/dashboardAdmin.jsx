import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import socketService from '../services/socketService';
import '../styles/ClientMenu.css';
import '../pages/Pages.css';

function DashboardAdmin() {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState(null);
  const [queue, setQueue] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('adminUser');
    if (userStr) {
      try {
        setAdminUser(JSON.parse(userStr));
      } catch (e) {
        console.error('Erreur parsing user:', e);
      }
    }
  }, []);

  useEffect(() => {
    const socket = socketService.connect();
    setConnected(socket.connected);

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);
    const handleQueueUpdate = (data) => {
      setQueue(data.queue || []);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('updateQueue', handleQueueUpdate);

    const fetchQueue = async () => {
      try {
        const response = await fetch('/api/queue');
        const data = await response.json();
        setQueue(data.queue || []);
      } catch (err) {
        console.error('Erreur fetch queue:', err);
      }
    };

    fetchQueue();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('updateQueue', handleQueueUpdate);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  return (
    <div style={{ width: '100%' }}>
      <section className="header">
        <h1>Dashboard Administrateur</h1>
        <h2>Bienvenue, {adminUser?.name || 'Administrateur'}</h2>
      </section>

      <div className="page-container" style={{ maxWidth: '100%', paddingBottom: '50px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          gap: '20px', 
          marginBottom: '40px' 
        }}>
          <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
            <h3 style={{ color: '#c41e3a', fontSize: '24px', margin: '0 0 10px 0' }}>
              {queue.length}
            </h3>
            <p style={{ color: '#666', margin: '0' }}>Clients en attente</p>
          </div>

          <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
            <h3 style={{ color: connected ? '#27ae60' : '#e74c3c', fontSize: '24px', margin: '0 0 10px 0' }}>
              {connected ? 'En ligne' : 'Hors ligne'}
            </h3>
            <p style={{ color: '#666', margin: '0' }}>Statut Socket.io</p>
          </div>

          <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
            <h3 style={{ color: '#c41e3a', fontSize: '24px', margin: '0 0 10px 0' }}>
              ~15min
            </h3>
            <p style={{ color: '#666', margin: '0' }}>Temps d'attente moyen</p>
          </div>
        </div>

        <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
          <h3>File d'attente actuelle</h3>
          {queue.length === 0 ? (
            <p style={{ color: '#666' }}>Aucun client en attente</p>
          ) : (
            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ccc' }}>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Numéro</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Nom</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((client) => (
                    <tr key={client.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '10px', fontWeight: '600', color: '#c41e3a' }}>
                        #{client.number}
                      </td>
                      <td style={{ padding: '10px' }}>{client.name}</td>
                      <td style={{ padding: '10px', color: '#666' }}>{client.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <button 
            onClick={() => navigate('/admin/queue')}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px' }}
          >
            Gérer la file
          </button>
          <button 
            onClick={() => navigate('/admin/menu')}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', background: '#2c3e50' }}
          >
            Gérer le menu
          </button>
          <button 
            onClick={() => navigate('/admin/statistics')}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', background: '#27ae60' }}
          >
            Statistiques
          </button>
          <button 
            onClick={handleLogout}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', background: '#e74c3c' }}
          >
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}

export default DashboardAdmin;
