import React, { useEffect, useState } from 'react';
import '../pages/Pages.css';

const Statistics = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalWaiting: 0,
    averageWaitTime: 0,
    avgOrderValue: 0,
    topDishes: [],
    ordersByHour: {},
    satisfaction: 0,
    totalRevenue: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('today'); // today, week, month

  // Données fictives réalistes
  const fakeDataByRange = {
    today: {
      totalOrders: 135,
      avgOrderValue: 18.75,
      averageWaitTime: 12,
      satisfaction: 85,
      totalRevenue: 2531.25,
      ordersByHour: {
        11: 8, 12: 25, 13: 32, 14: 28, 15: 15, 16: 12, 17: 8, 18: 5, 19: 12, 20: 18, 21: 14, 22: 8
      }
    },
    week: {
      totalOrders: 892,
      avgOrderValue: 18.50,
      averageWaitTime: 11,
      satisfaction: 86,
      totalRevenue: 16503,
      ordersByHour: {}
    },
    month: {
      totalOrders: 3845,
      avgOrderValue: 18.60,
      averageWaitTime: 10.5,
      satisfaction: 87,
      totalRevenue: 71587,
      ordersByHour: {}
    }
  };

  useEffect(() => {
    loadStatistics();
  }, [timeRange]);

  const loadStatistics = () => {
    try {
      setLoading(true);
      // Utiliser les données fictives réalistes
      const fakeData = fakeDataByRange[timeRange];
      
      setStats({
        totalOrders: fakeData.totalOrders,
        avgOrderValue: fakeData.avgOrderValue,
        averageWaitTime: fakeData.averageWaitTime,
        satisfaction: fakeData.satisfaction,
        totalRevenue: fakeData.totalRevenue,
        ordersByHour: fakeData.ordersByHour,
        topDishes: generateTopDishes(timeRange),
        totalWaiting: Math.floor(fakeData.totalOrders * 0.15)
      });
      setError(null);
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement stats:', err);
      setError('Erreur lors du chargement des statistiques');
      setLoading(false);
    }
  };

  const generateTopDishes = (range) => {
    const dishes = {
      today: [
        { name: 'Croque Monsieur', count: 45, revenue: 405 },
        { name: 'Tartine Jambon', count: 35, revenue: 245 },
        { name: 'Salade Composée', count: 28, revenue: 224 },
        { name: 'Sandwich Poulet', count: 18, revenue: 162 },
        { name: 'Dessert', count: 34, revenue: 170 }
      ],
      week: [
        { name: 'Croque Monsieur', count: 312, revenue: 2808 },
        { name: 'Tartine Jambon', count: 245, revenue: 1715 },
        { name: 'Salade Composée', count: 189, revenue: 1512 },
        { name: 'Sandwich Poulet', count: 123, revenue: 1107 },
        { name: 'Dessert', count: 234, revenue: 1170 }
      ],
      month: [
        { name: 'Croque Monsieur', count: 1342, revenue: 12078 },
        { name: 'Tartine Jambon', count: 1056, revenue: 7392 },
        { name: 'Salade Composée', count: 812, revenue: 6496 },
        { name: 'Sandwich Poulet', count: 528, revenue: 4752 },
        { name: 'Dessert', count: 1005, revenue: 5025 }
      ]
    };
    return dishes[range] || [];
  };

  if (loading) return <div className="page-container"><p>Chargement...</p></div>;

  return (
    <div className="page-container" style={{ maxWidth: '1200px' }}>
      <div style={{ width: '100%' }}>
        <h1 style={{ marginBottom: '30px' }}>📊 Statistiques</h1>

        {/* Sélecteur de période */}
        <div style={{ marginBottom: '30px' }}>
          <div className="card" style={{ padding: '20px' }}>
            <label style={{ marginRight: '15px', fontWeight: '600' }}>Période:</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '4px',
                border: '1px solid #ddd',
                fontSize: '1em',
                cursor: 'pointer'
              }}
            >
              <option value="today">Aujourd'hui</option>
              <option value="week">Cette semaine</option>
              <option value="month">Ce mois</option>
            </select>
          </div>
        </div>

        {/* Cartes de statistiques */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div className="stat-card" style={{ padding: '25px' }}>
            <h3 style={{ color: '#666', margín: '0 0 15px 0' }}>COMMANDES TOTALES</h3>
            <p className="value" style={{ color: '#c41e3a', fontSize: '2.8em', fontWeight: 'bold', margin: '0' }}>
              {stats.totalOrders}
            </p>
            <p style={{ color: '#999', fontSize: '0.9em', margin: '10px 0 0 0' }}>Nombre total de commandes</p>
          </div>

          <div className="stat-card" style={{ padding: '25px' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0' }}>CHIFFRE D'AFFAIRES</h3>
            <p className="value" style={{ color: '#27ae60', fontSize: '2.8em', fontWeight: 'bold', margin: '0' }}>
              {stats.totalRevenue.toFixed(2)}€
            </p>
            <p style={{ color: '#999', fontSize: '0.9em', margin: '10px 0 0 0' }}>
              {timeRange === 'today' ? 'Total du jour' : timeRange === 'week' ? 'Total de la semaine' : 'Total du mois'}
            </p>
          </div>

          <div className="stat-card" style={{ padding: '25px' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0' }}>PANIER MOYEN</h3>
            <p className="value" style={{ color: '#2196F3', fontSize: '2.8em', fontWeight: 'bold', margin: '0' }}>
              {stats.avgOrderValue}€
            </p>
            <p style={{ color: '#999', fontSize: '0.9em', margin: '10px 0 0 0' }}>Par commande</p>
          </div>

          <div className="stat-card" style={{ padding: '25px' }}>
            <h3 style={{ color: '#666', margin: '0 0 15px 0' }}>TEMPS D'ATTENTE</h3>
            <p className="value" style={{ color: '#FF9800', fontSize: '2.8em', fontWeight: 'bold', margin: '0' }}>
              {stats.averageWaitTime}m
            </p>
            <p style={{ color: '#999', fontSize: '0.9em', margin: '10px 0 0 0' }}>Moyenne estimée</p>
          </div>
        </div>

        {/* Tableau des heures de pointe */}
        <div className="card" style={{ padding: '25px', marginBottom: '30px' }}>
          <h2 style={{ marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #c41e3a', paddingBottom: '10px' }}>
            🕐 Heures de Pointe
          </h2>

          {Object.keys(stats.ordersByHour).length === 0 ? (
            <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>Pas de données disponibles</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="manage-table">
                <thead>
                  <tr>
                    <th>Heure</th>
                    <th>Nombre de Commandes</th>
                    <th>Visualisation</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(stats.ordersByHour)
                    .sort(([a], [b]) => a - b)
                    .map(([hour, count]) => {
                      const maxCount = Math.max(...Object.values(stats.ordersByHour));
                      const percentage = (count / maxCount) * 100;
                      return (
                        <tr key={hour}>
                          <td><strong>{String(hour).padStart(2, '0')}:00</strong></td>
                          <td>{count}</td>
                          <td>
                            <div style={{
                              backgroundColor: '#e0e0e0',
                              borderRadius: '4px',
                              overflow: 'hidden',
                              minWidth: '150px'
                            }}>
                              <div style={{
                                backgroundColor: '#c41e3a',
                                height: '25px',
                                width: `${percentage}%`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontSize: '0.8em',
                                fontWeight: '600',
                                transition: 'width 0.3s'
                              }}>
                                {percentage.toFixed(0)}%
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Résumé période */}
        <div className="card" style={{ padding: '25px', backgroundColor: '#f9f9f9' }}>
          <h2 style={{ marginBottom: '15px', color: '#2c3e50' }}>📈 Résumé Période</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px'
          }}>
            <div style={{ padding: '15px', backgroundColor: 'white', borderRadius: '4px', borderLeft: '4px solid #c41e3a' }}>
              <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.9em' }}>Commandes</p>
              <p style={{ margin: '0', fontSize: '1.8em', fontWeight: 'bold', color: '#c41e3a' }}>
                {stats.totalOrders}
              </p>
            </div>
            <div style={{ padding: '15px', backgroundColor: 'white', borderRadius: '4px', borderLeft: '4px solid #27ae60' }}>
              <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.9em' }}>Chiffre d'affaires</p>
              <p style={{ margin: '0', fontSize: '1.8em', fontWeight: 'bold', color: '#27ae60' }}>
                {(stats.totalOrders * stats.avgOrderValue).toFixed(2)}€
              </p>
            </div>
            <div style={{ padding: '15px', backgroundColor: 'white', borderRadius: '4px', borderLeft: '4px solid #2196F3' }}>
              <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.9em' }}>Panier moyen</p>
              <p style={{ margin: '0', fontSize: '1.8em', fontWeight: 'bold', color: '#2196F3' }}>
                {stats.avgOrderValue}€
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;