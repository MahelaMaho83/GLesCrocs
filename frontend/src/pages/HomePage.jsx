import React, { useEffect, useState } from 'react';
import socketService from '../services/socketService';
import '../pages/Pages.css';

const HomePage = () => {
  const [queues, setQueues] = useState([]);
  const [stats, setStats] = useState({
    totalInQueue: 0,
    averageWait: 0,
    currentServing: null
  });

  useEffect(() => {
    const socket = socketService.connect();

    const handleQueueUpdate = (data) => {
      const mainQueue = data.queue || [];
      
      const queuesData = [
        {
          id: 1,
          name: 'Comptoir 1',
          clients: mainQueue.slice(0, Math.ceil(mainQueue.length / 3)),
          currentServing: data.current === 1 ? null : mainQueue[0]?.number
        },
        {
          id: 2,
          name: 'Comptoir 2',
          clients: mainQueue.slice(Math.ceil(mainQueue.length / 3), Math.ceil(mainQueue.length * 2 / 3)),
          currentServing: data.current === 2 ? null : null
        },
        {
          id: 3,
          name: 'Comptoir 3',
          clients: mainQueue.slice(Math.ceil(mainQueue.length * 2 / 3)),
          currentServing: data.current === 3 ? null : null
        }
      ];

      setQueues(queuesData);
      setStats({
        totalInQueue: mainQueue.length,
        averageWait: mainQueue.length > 0 ? Math.ceil(mainQueue.length * 2) : 0,
        currentServing: data.current
      });
    };

    socketService.onQueueUpdate(handleQueueUpdate);

    return () => {
      socketService.offQueueUpdate();
    };
  }, []);

  return (
    <div style={{ width: '100%' }}>
      <section className="header">
        <h1>🍽️ Bienvenue aux Crocs</h1>
        <h2>Restaurant & Traiteur</h2>
        <p>Commandez en ligne et suivez votre progression dans la file d'attente</p>
      </section>

      <div className="page-container">
        <div className="home-container">
          {/* Statistiques globales */}
          <div className="stats-grid">
            <div className="card stat-card clients">
              <p>Clients dans la file</p>
              <p>{stats.totalInQueue}</p>
            </div>
            <div className="card stat-card wait">
              <p>Temps d'attente moyen</p>
              <p>~{stats.averageWait} min</p>
            </div>
            <div className="card stat-card counters">
              <p>Comptoirs actifs</p>
              <p>3</p>
            </div>
          </div>

          {/* Files d'attente par comptoir */}
          <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '30px' }}>État des Comptoirs</h2>

          <div className="counters-grid">
            {queues.map((queue) => (
              <div key={queue.id} className="card counter-card">
                <div className="counter-header">
                  <h3>{queue.name}</h3>
                </div>

                <div className="counter-body">
                  {queue.currentServing && (
                    <div className="counter-serving">
                      <p className="label">En cours</p>
                      <p className="number">#{queue.currentServing}</p>
                    </div>
                  )}

                  {queue.clients.length === 0 ? (
                    <p className="counter-empty">Aucun client en attente</p>
                  ) : (
                    <div>
                      <p className="counter-waiting">
                        En attente: <span className="count">{queue.clients.length}</span>
                      </p>
                      <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        {queue.clients.map((client, index) => (
                          <div key={client.id} className="client-item">
                            <div>
                              <span className="client-number">#{client.number}</span>
                              <span className="client-name">{client.name}</span>
                            </div>
                            <span className="client-position">Pos. {index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Appel à l'action */}
          <div className="card cta-card">
            <h2>Prêt à commander?</h2>
            <p>
              Consultez notre menu et passez votre commande. Un numéro de file vous sera attribué automatiquement!
            </p>
            <a href="/menu" className="cta-button">
              📋 Voir le Menu
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
