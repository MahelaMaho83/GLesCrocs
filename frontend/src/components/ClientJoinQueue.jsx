import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import socketService from '../services/socketService';
import '../pages/Pages.css';

const ClientJoinQueue = () => {
  const navigate = useNavigate();
  const [clientUser, setClientUser] = useState(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [clientNumber, setClientNumber] = useState(null);
  const [position, setPosition] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);

  // Récupérer l'utilisateur connecté au montage
  useEffect(() => {
    const userStr = localStorage.getItem('clientUser');
    if (!userStr) {
      navigate('/client/auth');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      setClientUser(user);
      
      // Vérifier si le client est déjà dans la file
      const savedQueueNumber = localStorage.getItem('clientQueueNumber');
      if (savedQueueNumber) {
        setClientNumber(parseInt(savedQueueNumber));
        setHasJoined(true);
      }
    } catch (err) {
      localStorage.removeItem('clientUser');
      navigate('/client/auth');
    }
  }, [navigate]);

  useEffect(() => {
    const socket = socketService.connect();
    setIsConnected(socket.connected);

    const handleQueueJoined = (data) => {
      console.log('Queue joined event received:', data);
      setClientNumber(data.queueNumber);
      setPosition(data.position);
      setHasJoined(true);
      // Sauvegarder le numéro dans localStorage
      localStorage.setItem('clientQueueNumber', data.queueNumber);
      setLoading(false);
    };

    const handleQueueUpdate = (data) => {
      console.log('Queue update received:', data);
      setQueue(data.queue || []);
    };

    const handleClientCalled = (data) => {
      console.log('Client called:', data);
      // On va chercher le numéro du client dans le state
      setClientNumber(prevNumber => {
        if (data.number === prevNumber) {
          alert(`🎉 C'est votre tour! ${clientUser?.name}, veuillez vous présenter au comptoir.`);
        }
        return prevNumber;
      });
    };

    socketService.onQueueJoined(handleQueueJoined);
    socketService.onQueueUpdate(handleQueueUpdate);
    socketService.onClientCalled(handleClientCalled);

    // Connection event
    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connecté');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Socket déconnecté');
    });

    return () => {
      socketService.offQueueJoined();
      socketService.offQueueUpdate();
      socketService.offClientCalled();
      socket.off('connect');
      socket.off('disconnect');
    };
  }, [clientUser]);

  // Effect pour mettre à jour la position quand la queue change
  useEffect(() => {
    if (hasJoined && clientNumber && queue.length > 0) {
      const clientInQueue = queue.find(c => c.number === clientNumber);
      if (clientInQueue) {
        const pos = queue.indexOf(clientInQueue) + 1;
        setPosition(pos);
      } else {
        // Le client a été retiré de la file
        setHasJoined(false);
        setClientNumber(null);
        localStorage.removeItem('clientQueueNumber');
      }
    }
  }, [queue, clientNumber, hasJoined]);

  const handleJoinQueue = async () => {
    if (!isConnected) {
      alert('Connexion au serveur en cours... Veuillez réessayer dans un moment.');
      return;
    }

    if (!clientUser) {
      navigate('/client/auth');
      return;
    }
    
    setLoading(true);
    console.log('Joining queue with name:', clientUser.name);
    console.log('Is connected:', isConnected);
    socketService.joinQueue({ name: clientUser.name, userId: clientUser.id });
  };

  const handleLeaveQueue = () => {
    if (clientNumber) {
      const socket = socketService.socket;
      if (socket) {
        socketService.removeFromQueue(socket.id);
      }
      setHasJoined(false);
      setClientNumber(null);
      setPosition(null);
      localStorage.removeItem('clientQueueNumber');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('clientUser');
    localStorage.removeItem('clientQueueNumber');
    navigate('/');
  };

  if (!clientUser) {
    return <div className="page-container"><p>Redirection...</p></div>;
  }

  if (hasJoined) {
    return (
      <div className="page-container" style={{ maxWidth: '700px' }}>
        <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
          <h1 style={{ color: '#27ae60', marginBottom: '20px' }}>✓ Vous êtes dans la file!</h1>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '30px',
            padding: '20px',
            backgroundColor: '#f0f8f5',
            borderRadius: '8px',
            borderLeft: '4px solid #27ae60'
          }}>
            <div style={{ textAlign: 'left' }}>
              <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.9em' }}>Client</p>
              <p style={{ margin: '0', fontSize: '1.3em', fontWeight: '600', color: '#2c3e50' }}>
                👤 {clientUser.name}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.9em' }}>Votre numéro</p>
              <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#c41e3a' }}>
                #{clientNumber}
              </p>
            </div>
          </div>

          <div style={{
            backgroundColor: '#e8f4f8',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '30px',
            borderLeft: '4px solid #2196F3'
          }}>
            <p style={{ margin: '0 0 10px 0', color: '#2c3e50', fontWeight: '600' }}>
              Position dans la file
            </p>
            <p style={{
              margin: '0 0 10px 0',
              color: '#c41e3a',
              fontSize: '2em',
              fontWeight: 'bold'
            }}>
              #{position}
            </p>
            <p style={{ margin: '0', color: '#666', fontSize: '1em' }}>
              {position === 1
                ? '🎉 Vous êtes le prochain! Préparez-vous.'
                : `⏳ Il y a ${position - 1} personne${position - 1 > 1 ? 's' : ''} avant vous`}
            </p>
          </div>

          <div style={{
            backgroundColor: isConnected ? '#d4edda' : '#f8d7da',
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '25px',
            color: isConnected ? '#155724' : '#721c24',
            fontWeight: '600'
          }}>
            {isConnected ? '✓ Connecté au serveur' : '✗ Déconnecté du serveur'}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-danger"
              onClick={handleLeaveQueue}
              style={{ flex: 1, padding: '12px' }}
            >
              Quitter la file
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleLogout}
              style={{ flex: 1, padding: '12px' }}
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '700px' }}>
      <div className="card" style={{ padding: '40px' }}>
        <h1 style={{ marginBottom: '10px', color: '#2c3e50' }}>Welcome back! 👋</h1>
        <p style={{ color: '#666', marginBottom: '30px', fontSize: '1.05em' }}>
          Bienvenue {clientUser.name}! Rejoignez la file d'attente pour recevoir votre commande.
        </p>

        {/* Informations utilisateur */}
        <div style={{
          backgroundColor: '#f9f9f9',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '30px',
          borderLeft: '4px solid #c41e3a'
        }}>
          <p style={{ margin: '8px 0', color: '#666' }}>
            <strong>Nom:</strong> {clientUser.name}
          </p>
          <p style={{ margin: '8px 0', color: '#666' }}>
            <strong>Email:</strong> {clientUser.email}
          </p>
          <p style={{ margin: '8px 0', color: '#666' }}>
            <strong>Téléphone:</strong> {clientUser.phone}
          </p>
        </div>

        {/* Affichage connexion */}
        <div style={{
          backgroundColor: isConnected ? '#d4edda' : '#f8d7da',
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '25px',
          color: isConnected ? '#155724' : '#721c24',
          fontWeight: '600',
          textAlign: 'center'
        }}>
          {isConnected ? '✓ Connecté au serveur' : '✗ Déconnecté du serveur'}
        </div>

        {/* Boutons */}
        <button
          className="btn btn-success"
          onClick={handleJoinQueue}
          disabled={loading || !isConnected}
          style={{
            width: '100%',
            padding: '14px',
            fontSize: '1.1em',
            fontWeight: '600',
            marginBottom: '10px'
          }}
        >
          {loading ? '⏳ Ajout à la file...' : '📍 Rejoindre la file d\'attente'}
        </button>

        <button
          className="btn btn-secondary"
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px',
            fontSize: '1em',
            fontWeight: '600'
          }}
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
};

export default ClientJoinQueue;
