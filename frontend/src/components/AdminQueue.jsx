import React, { useEffect, useState } from 'react';
import socketService from '../services/socketService';
import '../pages/Pages.css';

const AdminQueue = () => {
  const [queue, setQueue] = useState([]);
  const [currentServing, setCurrentServing] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [servedCount, setServedCount] = useState(0);
  const [estimatedWaitTime, setEstimatedWaitTime] = useState(0);
  const [dailyStats, setDailyStats] = useState({
    totalServed: 0,
    totalRevenue: 0,
    peakTime: '12h-14h',
    avgServiceTime: 5
  });

  useEffect(() => {
    const socket = socketService.connect();
    setIsConnected(socket.connected);

    const handleQueueUpdate = (data) => {
      setQueue(data.queue || []);
      setCurrentServing(data.current);
      // Charger les stats
      loadStats();
    };

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    socketService.onQueueUpdate(handleQueueUpdate);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Charger les données initiales
    loadStats();

    return () => {
      socketService.offQueueUpdate();
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  const loadStats = () => {
    const stored = localStorage.getItem('queueStats');
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('queueStatsDate');

    // Réinitialiser les stats chaque nouveau jour
    if (lastDate !== today) {
      // Générer des stats fictives réalistes pour le jour
      const newStats = {
        servedCount: Math.floor(Math.random() * 10) + 25, // Entre 25-35 clients
        avgWaitTime: Math.floor(Math.random() * 5) + 8, // Entre 8-13 minutes
        totalServed: Math.floor(Math.random() * 15) + 40, // Entre 40-55 clients
        totalRevenue: Math.floor(Math.random() * 300) + 450, // Entre 450-750€
        avgServiceTime: Math.floor(Math.random() * 3) + 4 // Entre 4-7 minutes
      };
      localStorage.setItem('queueStats', JSON.stringify(newStats));
      localStorage.setItem('queueStatsDate', today);
      setServedCount(newStats.servedCount);
      setEstimatedWaitTime(newStats.avgWaitTime);
      setDailyStats({
        totalServed: newStats.totalServed,
        totalRevenue: newStats.totalRevenue,
        peakTime: '12h-14h',
        avgServiceTime: newStats.avgServiceTime
      });
    } else if (stored) {
      const stats = JSON.parse(stored);
      setServedCount(stats.servedCount || 0);
      setEstimatedWaitTime(stats.avgWaitTime || 0);
      setDailyStats({
        totalServed: stats.totalServed || 0,
        totalRevenue: stats.totalRevenue || 0,
        peakTime: '12h-14h',
        avgServiceTime: stats.avgServiceTime || 5
      });
    }
  };

  const saveStats = (newServedCount) => {
    localStorage.setItem('queueStats', JSON.stringify({
      servedCount: newServedCount,
      avgWaitTime: estimatedWaitTime,
      totalServed: dailyStats.totalServed + 1,
      totalRevenue: dailyStats.totalRevenue + Math.floor(Math.random() * 20) + 10,
      avgServiceTime: dailyStats.avgServiceTime
    }));
    setDailyStats(prev => ({
      ...prev,
      totalServed: prev.totalServed + 1,
      totalRevenue: prev.totalRevenue + Math.floor(Math.random() * 20) + 10
    }));
  };

  const handleCallNext = () => {
    if (queue.length === 0) {
      alert('Aucun client en attente!');
      return;
    }
    socketService.callNext();
    setCurrentServing(queue[0]?.number);
  };

  const handleFinishServing = () => {
    if (currentServing) {
      socketService.finishServing();
      const newCount = servedCount + 1;
      setServedCount(newCount);
      saveStats(newCount);
      setCurrentServing(null);
    }
  };

  const handleResetQueue = () => {
    if (window.confirm('Êtes-vous sûr de vouloir réinitialiser la file d\'attente?')) {
      socketService.resetQueue();
      setQueue([]);
      setCurrentServing(null);
    }
  };

  const handleRemoveClient = (clientId) => {
    if (window.confirm('Supprimer ce client de la file?')) {
      socketService.removeFromQueue(clientId);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1200px' }}>
      <div style={{ width: '100%' }}>
        <h1 style={{ marginBottom: '30px' }}>📞 Gestion de la File d'Attente</h1>

        {/* Statut connexion */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            padding: '12px 16px',
            borderRadius: '6px',
            backgroundColor: isConnected ? '#d4edda' : '#f8d7da',
            color: isConnected ? '#155724' : '#721c24',
            fontWeight: '600',
            display: 'inline-block'
          }}>
            {isConnected ? '✓ Connecté au serveur' : '✗ Déconnecté du serveur'}
          </div>
        </div>

        {/* Statistiques principales */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Client en Service
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#c41e3a'
            }}>
              {currentServing ? `#${currentServing}` : '—'}
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              {currentServing ? 'En cours' : 'Aucun'}
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Clients en Attente
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#2c3e50'
            }}>
              {queue.length}
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Prochains: {queue.length > 1 ? `#${queue[0]?.number || '-'}` : 'aucun'}
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Clients Servis
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#27ae60'
            }}>
              {servedCount}
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Aujourd'hui
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Temps Moyen
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#FF9800'
            }}>
              ~{estimatedWaitTime}m
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              D'attente estimé
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Total Clients Servis
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#9b59b6'
            }}>
              {dailyStats.totalServed}
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Depuis l'ouverture
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Chiffre d'Affaires
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#16a085'
            }}>
              {dailyStats.totalRevenue}€
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Cumul du jour
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Heure de Pointe
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#d35400'
            }}>
              {dailyStats.peakTime}
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Affluence maximale
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px', textAlign: 'center' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
              Temps de Service
            </h3>
            <p style={{
              margin: '0',
              fontSize: '3em',
              fontWeight: 'bold',
              color: '#2980b9'
            }}>
              ~{dailyStats.avgServiceTime}m
            </p>
            <p style={{ color: '#999', margin: '10px 0 0 0', fontSize: '0.9em' }}>
              Par client en moyenne
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="card" style={{ marginBottom: '30px', padding: '25px' }}>
          <h2 style={{ marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #c41e3a', paddingBottom: '10px' }}>
            ⚙️ Actions
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '15px'
          }}>
            <button
              className="btn btn-success"
              onClick={handleCallNext}
              style={{
                padding: '15px 20px',
                fontSize: '1em',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              disabled={!isConnected}
            >
              📞 Appeler le Suivant
            </button>

            <button
              className="btn btn-primary"
              onClick={handleFinishServing}
              style={{
                padding: '15px 20px',
                fontSize: '1em',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              disabled={!currentServing || !isConnected}
            >
              ✓ Terminer le Service
            </button>

            <button
              className="btn btn-danger"
              onClick={handleResetQueue}
              style={{
                padding: '15px 20px',
                fontSize: '1em',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              disabled={!isConnected}
            >
              🔄 Réinitialiser
            </button>
          </div>
        </div>

        {/* File d'attente */}
        <div className="card" style={{ padding: '25px' }}>
          <h2 style={{ marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #c41e3a', paddingBottom: '10px' }}>
            📋 File d'Attente ({queue.length})
          </h2>

          {queue.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              backgroundColor: '#f9f9f9',
              borderRadius: '8px',
              color: '#999'
            }}>
              <p style={{ fontSize: '1.2em', margin: '0' }}>✓ Aucun client en attente</p>
              <p style={{ margin: '5px 0 0 0', fontSize: '0.9em' }}>La file est vide</p>
            </div>
          ) : (
            <div style={{ marginTop: '15px' }}>
              {queue.map((client, index) => (
                <div
                  key={client.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    borderLeft: index === 0 ? '4px solid #27ae60' : '4px solid #ddd',
                    backgroundColor: index === 0 ? '#f0f8f5' : 'white',
                    marginBottom: '10px',
                    borderRadius: '4px',
                    border: '1px solid #ecf0f1',
                    transition: 'all 0.3s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                    <div style={{
                      width: '45px',
                      height: '45px',
                      borderRadius: '50%',
                      backgroundColor: index === 0 ? '#27ae60' : '#c41e3a',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      fontSize: '1.3em'
                    }}>
                      {index + 1}
                    </div>
                    <div>
                      <p style={{ margin: '0', fontWeight: '600', fontSize: '1.1em', color: '#2c3e50' }}>
                        #{client.number}
                      </p>
                      <p style={{ margin: '3px 0 0 0', color: '#666', fontSize: '0.9em' }}>
                        {client.name || 'Client'}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    {index === 0 && currentServing === client.number && (
                      <span style={{
                        padding: '6px 12px',
                        backgroundColor: '#27ae60',
                        color: 'white',
                        borderRadius: '20px',
                        fontSize: '0.85em',
                        fontWeight: '600'
                      }}>
                        EN SERVICE
                      </span>
                    )}
                    <button
                      className="btn btn-danger"
                      onClick={() => handleRemoveClient(client.id)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.85em',
                        minWidth: '100px'
                      }}
                    >
                      Retirer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminQueue;
