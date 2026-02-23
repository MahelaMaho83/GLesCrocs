import React, { useState, useEffect } from 'react';
import socketService from '../services/socketService';
import '../pages/Pages.css';

function DashboardAdmin() {
  const [connected, setConnected] = useState(false);
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [newMenuItem, setNewMenuItem] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const socket = socketService.connect();
    setConnected(socket.connected);

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);
    const handleQueueUpdate = (data) => setQueue(data.queue || []);
    const handleOrdersUpdate = (data) => setOrders(data.orders || []);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('updateQueue', handleQueueUpdate);
    socket.on('ordersUpdate', handleOrdersUpdate);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('updateQueue', handleQueueUpdate);
      socket.off('ordersUpdate', handleOrdersUpdate);
    };
  }, []);

  useEffect(() => {
    fetchMenu();
    fetchOrders();
    fetchQueue();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await fetch('/api/menu');
      const data = await response.json();
      setMenu(data || []);
    } catch (err) {
      console.error('Erreur lors du chargement du menu:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      setOrders(data || []);
    } catch (err) {
      console.error('Erreur lors du chargement des commandes:', err);
    }
  };

  const fetchQueue = async () => {
    try {
      const response = await fetch('/api/queue');
      const data = await response.json();
      setQueue(data || []);
    } catch (err) {
      console.error('Erreur lors du chargement de la file:', err);
    }
  };

  const handleAddMenuItem = async () => {
    if (!newMenuItem.trim()) return;
    setLoading(true);
    try {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: newMenuItem }),
      });
      setNewMenuItem('');
      fetchMenu();
    } catch (err) {
      console.error('Erreur lors de l\'ajout:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleModifyOrder = async (orderId, status) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchOrders();
    } catch (err) {
      console.error('Erreur lors de la modification:', err);
    }
  };

  return (
    <div className="page-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '30px' }}>
      <div style={{ width: '100%' }}>
        <h1>Tableau de Bord Administrateur</h1>
        
        <div style={{ marginBottom: '20px' }}>
          <p className={connected ? 'status-connected' : 'status-disconnected'}>
            {connected ? '✓ Connecté au serveur' : '✗ Déconnecté du serveur'}
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>File d'Attente</h3>
            <p className="value">{queue.length}</p>
            <p style={{ color: '#999', fontSize: '0.9em' }}>Clients en attente</p>
          </div>
          <div className="stat-card">
            <h3>Commandes</h3>
            <p className="value">{orders.length}</p>
            <p style={{ color: '#999', fontSize: '0.9em' }}>Commandes passées</p>
          </div>
          <div className="stat-card">
            <h3>Menu</h3>
            <p className="value">{menu.length}</p>
            <p style={{ color: '#999', fontSize: '0.9em' }}>Articles disponibles</p>
          </div>
        </div>

        <div className="counters-grid">
          <div className="card">
            <h2>Menu du Jour</h2>
            <div className="form-group" style={{ marginBottom: '15px' }}>
              <input
                type="text"
                placeholder="Ajouter un nouvel article"
                value={newMenuItem}
                onChange={(e) => setNewMenuItem(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddMenuItem()}
              />
            </div>
            <button 
              className="btn btn-success" 
              onClick={handleAddMenuItem}
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading ? 'Ajout en cours...' : 'Ajouter au menu'}
            </button>
            <div style={{ marginTop: '20px' }}>
              <h3 style={{ marginBottom: '15px' }}>Articles ({menu.length})</h3>
              {menu.length === 0 ? (
                <p style={{ color: '#999' }}>Aucun article dans le menu</p>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {menu.map((item, idx) => (
                    <li key={idx} style={{ padding: '8px 0', borderBottom: '1px solid #ecf0f1' }}>
                      {typeof item === 'string' ? item : item.name || JSON.stringify(item)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card">
            <h2>Commandes Récentes</h2>
            {orders.length === 0 ? (
              <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>Aucune commande</p>
            ) : (
              <table className="manage-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Articles</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.items || 'N/A'}</td>
                      <td>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          backgroundColor: order.status === 'Servi' ? '#d4edda' : '#fff3cd',
                          color: order.status === 'Servi' ? '#155724' : '#856404'
                        }}>
                          {order.status || 'En attente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardAdmin;
