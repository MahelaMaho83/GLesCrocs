import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import socketService from '../services/socketService';

const WaitingLine = ({ clientNumber: propClientNumber }) => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [currentClient, setCurrentClient] = useState(null);
  const [notification, setNotification] = useState('');
  const [queues, setQueues] = useState([]);
  const [clientNumber, setClientNumber] = useState(propClientNumber);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    // Si le clientNumber n'est pas reçu en prop, le récupérer depuis localStorage
    if (!clientNumber) {
      const savedQueueNumber = localStorage.getItem('clientQueueNumber');
      if (savedQueueNumber) {
        setClientNumber(parseInt(savedQueueNumber));
      }
    }
  }, [clientNumber]);

  const handleCancelQueue = () => {
    if (window.confirm('Êtes-vous sûr de vouloir annuler votre place dans la file d\'attente ?')) {
      const socket = socketService.connect();
      
      // Notifier le serveur de l'annulation
      socket.emit('cancelQueue', { queueNumber: clientNumber });
      
      // Nettoyer les données locales
      localStorage.removeItem('clientQueueNumber');
      setClientNumber(null);
      setShowCancelConfirm(false);
      
      // Rediriger vers l'accueil
      alert('Vous avez annulé votre place dans la file d\'attente.');
      navigate('/');
    }
  };

  useEffect(() => {
    const socket = socketService.connect();

    const handleQueueUpdate = (data) => {
      const mainQueue = data.queue || [];
      setQueue(mainQueue);
      setCurrentClient(data.current);

      if (data.current === clientNumber) {
        setNotification('C\'est votre tour !');
      } else {
        setNotification('');
      }

      // Créer les files par comptoir
      const queuesData = [
        {
          id: 1,
          name: 'Comptoir 1',
          clients: mainQueue.slice(0, Math.ceil(mainQueue.length / 3))
        },
        {
          id: 2,
          name: 'Comptoir 2',
          clients: mainQueue.slice(Math.ceil(mainQueue.length / 3), Math.ceil(mainQueue.length * 2 / 3))
        },
        {
          id: 3,
          name: 'Comptoir 3',
          clients: mainQueue.slice(Math.ceil(mainQueue.length * 2 / 3))
        }
      ];
      setQueues(queuesData);
    };

    socketService.onQueueUpdate(handleQueueUpdate);

    return () => {
      socketService.offQueueUpdate();
    };
  }, [clientNumber]);

  return (
    <div className="page-container">
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '30px' }}>Suivi de votre Position</h1>

        {notification && (
          <div style={{ 
            backgroundColor: '#d4edda', 
            border: '2px solid #28a745',
            color: '#155724',
            padding: '20px',
            borderRadius: '6px',
            marginBottom: '30px',
            fontSize: '1.2em',
            fontWeight: 'bold',
            textAlign: 'center',
            animation: 'pulse 1s ease-in-out'
          }}>
            🎉 {notification}
          </div>
        )}

        <div className="card" style={{ marginBottom: '30px' }}>
          <h2>Votre Positon</h2>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#666', marginBottom: '10px' }}>En cours de service</p>
              <p style={{ fontSize: '2.5em', fontWeight: 'bold', color: '#c41e3a', margin: '0' }}>
                {currentClient ? `#${currentClient}` : '—'}
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#666', marginBottom: '10px' }}>Votre numéro</p>
              <p style={{ fontSize: '2.5em', fontWeight: 'bold', color: '#c41e3a', margin: '0' }}>
                #{clientNumber || '—'}
              </p>
            </div>
          </div>

          <div style={{ marginTop: '25px', textAlign: 'center' }}>
            <button 
              onClick={handleCancelQueue}
              style={{
                padding: '12px 30px',
                backgroundColor: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '1em',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'background-color 0.3s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#c0392b'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#e74c3c'}
            >
              ✗ Annuler ma place
            </button>
          </div>
        </div>

        {/* Files par comptoir */}
        <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px', marginTop: '40px' }}>État des Comptoirs</h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          {queues.map((queueData) => (
            <div key={queueData.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{
                backgroundColor: '#2c3e50',
                color: 'white',
                padding: '12px',
                textAlign: 'center',
                borderBottom: '2px solid #c41e3a'
              }}>
                <h3 style={{ margin: '0', fontSize: '1.1em' }}>{queueData.name}</h3>
              </div>

              <div style={{ padding: '15px' }}>
                {queueData.clients.length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center', padding: '15px 0' }}>
                    Aucun client
                  </p>
                ) : (
                  <div>
                    <p style={{ color: '#666', marginBottom: '10px', fontSize: '0.9em' }}>
                      En attente: <span style={{ color: '#c41e3a', fontWeight: 'bold' }}>{queueData.clients.length}</span>
                    </p>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {queueData.clients.map((client, index) => (
                        <div
                          key={client.number}
                          className="list-item"
                          style={{
                            backgroundColor: client.number === clientNumber ? '#e8f4f8' : 'white',
                            borderLeftColor: client.number === clientNumber ? '#c41e3a' : '#ddd',
                            padding: '8px 12px',
                            marginBottom: '6px',
                            borderRadius: '4px'
                          }}
                        >
                          <div>
                            <span className="queue-number" style={{ fontSize: '0.95em' }}>#{client.number}</span>
                            <span style={{ marginLeft: '10px', fontSize: '0.9em' }}>
                              {client.name} {client.number === clientNumber && '(Vous)'}
                            </span>
                          </div>
                          <span style={{ color: '#999', fontWeight: '600', fontSize: '0.85em' }}>Pos {index + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Vue complète de la file */}
        <div className="card">
          <h2>File d'Attente Complète</h2>
          {queue.length === 0 ? (
            <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>Aucun client dans la file</p>
          ) : (
            <div style={{ marginTop: '15px' }}>
              {queue.map((client, index) => (
                <div 
                  key={client.number}
                  className="list-item"
                  style={{
                    backgroundColor: client.number === clientNumber ? '#e8f4f8' : 'white',
                    borderLeftColor: client.number === clientNumber ? '#c41e3a' : '#ddd'
                  }}
                >
                  <div>
                    <span className="queue-number">#{client.number}</span>
                    <span style={{ marginLeft: '15px', fontSize: '1.1em' }}>
                      {client.name || 'Client'} {client.number === clientNumber && '(Vous)'}
                    </span>
                  </div>
                  <span style={{ color: '#666', fontWeight: '600' }}>Position {index + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WaitingLine;