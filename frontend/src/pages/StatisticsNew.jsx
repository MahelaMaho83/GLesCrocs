import React, { useEffect, useState } from 'react';
import '../pages/Pages.css';

const Statistics = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('12h-14h');
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('day');
  const [overallStats, setOverallStats] = useState({
    totalClients: 0,
    avgWaitTime: 0,
    bestCounter: '',
    worstCounter: ''
  });
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [monthlyData, setMonthlyData] = useState({
    totalClients: 0,
    totalRevenue: 0,
    avgSatisfaction: 0,
    peakDay: ''
  });

  const periods = ['12h-14h', '19h-22h'];
  const timePeriods = [
    { value: 'day', label: 'Aujourd\'hui' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois-ci' }
  ];

  // Données fictives réalistes avec grandes différences entre périodes
  const fakeStatsData = {
    '12h-14h': [
      { service: 'Comptoir 1', avg_time: 12.5, count: 45, satisfaction: 85 },
      { service: 'Comptoir 2', avg_time: 11.2, count: 52, satisfaction: 82 },
      { service: 'Comptoir 3', avg_time: 14.8, count: 38, satisfaction: 78 }
    ],
    '19h-22h': [
      { service: 'Comptoir 1', avg_time: 4.8, count: 18, satisfaction: 96 },
      { service: 'Comptoir 2', avg_time: 5.3, count: 16, satisfaction: 94 },
      { service: 'Comptoir 3', avg_time: 6.2, count: 14, satisfaction: 92 }
    ]
  };

  // Données pour la semaine
  const weeklyDataFake = [
    { day: 'Lundi', clients: 245, income: 1820, satisfaction: 88 },
    { day: 'Mardi', clients: 258, income: 1932, satisfaction: 86 },
    { day: 'Mercredi', clients: 242, income: 1815, satisfaction: 89 },
    { day: 'Jeudi', clients: 276, income: 2070, satisfaction: 85 },
    { day: 'Vendredi', clients: 312, income: 2340, satisfaction: 87 },
    { day: 'Samedi', clients: 405, income: 3038, satisfaction: 82 },
    { day: 'Dimanche', clients: 238, income: 1785, satisfaction: 90 }
  ];

  // Données pour le mois
  const monthlyDataFake = {
    totalClients: 2234,
    totalRevenue: 16755,
    avgSatisfaction: 87,
    peakDay: 'Samedi',
    busyDays: 'Vendredi, Samedi',
    averageServiceTime: 8.5
  };

  useEffect(() => {
    fetchStatistics(selectedPeriod, selectedTimePeriod);
  }, [selectedPeriod, selectedTimePeriod]);

  const fetchStatistics = async (period, timePeriod) => {
    setLoading(true);
    setError(null);
    try {
      if (timePeriod === 'week') {
        // Afficher les données de la semaine
        setWeeklyStats(weeklyDataFake);
        setStats([]);
      } else if (timePeriod === 'month') {
        // Afficher les données du mois
        setMonthlyData(monthlyDataFake);
        setStats([]);
        setWeeklyStats([]);
      } else {
        // Afficher les données du jour (heure spécifique)
        const fakeData = fakeStatsData[period] || fakeStatsData['12h-14h'];
        console.log('Données fictives pour période', period, ':', fakeData);
        setStats(fakeData);
        calculateOverallStats(fakeData);
        setWeeklyStats([]);
        setMonthlyData({ totalClients: 0, totalRevenue: 0, avgSatisfaction: 0, peakDay: '' });
      }
    } catch (err) {
      console.error('Erreur:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const calculateOverallStats = (data) => {
    if (!data || data.length === 0) return;

    const totalClients = data.reduce((sum, stat) => sum + (stat.count || 0), 0);
    const avgWaitTime = data.length > 0 
      ? (data.reduce((sum, stat) => sum + (parseFloat(stat.avg_time) || 0), 0) / data.length).toFixed(1)
      : 0;

    const bestCounter = data.reduce((best, stat) => 
      (parseFloat(stat.avg_time) || 0) < (parseFloat(best.avg_time) || 999) ? stat : best
    );
    
    const worstCounter = data.reduce((worst, stat) => 
      (parseFloat(stat.avg_time) || 0) > (parseFloat(worst.avg_time) || 0) ? stat : worst
    );

    setOverallStats({
      totalClients,
      avgWaitTime,
      bestCounter: bestCounter.service,
      worstCounter: worstCounter.service
    });
  };

  const handlePeriodChange = (e) => {
    setSelectedPeriod(e.target.value);
  };

  const handleTimePeriodChange = (e) => {
    setSelectedTimePeriod(e.target.value);
  };

  return (
    <div className="page-container">
      <div style={{ maxWidth: '900px', width: '100%' }}>
        <h1>Statistiques des Temps d'Attente</h1>

        <div className="card" style={{ marginBottom: '30px' }}>
          <h2>Sélectionner une période</h2>
          <div style={{ display: 'flex', gap: '15px', marginTop: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label htmlFor="time-period-select" style={{ fontWeight: '600', color: '#2c3e50', display: 'block', marginBottom: '5px' }}>Plage horaire :</label>
              <select 
                id="time-period-select"
                value={selectedTimePeriod} 
                onChange={handleTimePeriodChange}
                style={{
                  padding: '10px 15px',
                  border: '2px solid #ecf0f1',
                  borderRadius: '6px',
                  fontSize: '1em',
                  cursor: 'pointer'
                }}
              >
                {timePeriods.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            {selectedTimePeriod === 'day' && (
              <div>
                <label htmlFor="period-select" style={{ fontWeight: '600', color: '#2c3e50', display: 'block', marginBottom: '5px' }}>Heure :</label>
                <select 
                  id="period-select"
                  value={selectedPeriod} 
                  onChange={handlePeriodChange}
                  style={{
                    padding: '10px 15px',
                    border: '2px solid #ecf0f1',
                    borderRadius: '6px',
                    fontSize: '1em',
                    cursor: 'pointer'
                  }}
                >
                  {periods.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="card"><p>Chargement des statistiques...</p></div>
        ) : error ? (
          <div className="card"><p style={{ color: '#e74c3c' }}>⚠ Erreur : {error}</p></div>
        ) : selectedTimePeriod === 'day' && stats.length === 0 ? (
          <div className="card"><p style={{ color: '#999', textAlign: 'center' }}>Aucune donnée disponible pour cette période</p></div>
        ) : selectedTimePeriod === 'week' ? (
          // Affichage de la semaine
          <div className="card">
            <h2>Statistiques de la Semaine</h2>
            <div style={{ marginTop: '20px', overflowX: 'auto' }}>
              <table className="manage-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Jour</th>
                    <th>Clients Servis</th>
                    <th>Chiffre d'Affaires</th>
                    <th>Satisfaction</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyStats.map((day, idx) => (
                    <tr key={idx}>
                      <td><strong>{day.day}</strong></td>
                      <td>{day.clients}</td>
                      <td style={{ color: '#27ae60', fontWeight: '600' }}>{day.income}€</td>
                      <td>
                        <span style={{
                          backgroundColor: day.satisfaction >= 85 ? '#d4edda' : '#fff3cd',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          color: day.satisfaction >= 85 ? '#155724' : '#856404'
                        }}>
                          {day.satisfaction}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : selectedTimePeriod === 'month' ? (
          // Affichage du mois
          <div className="card">
            <h2>Statistiques du Mois</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Total Clients
                </h3>
                <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#c41e3a' }}>
                  {monthlyData.totalClients}
                </p>
              </div>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Chiffre d'Affaires
                </h3>
                <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#27ae60' }}>
                  {monthlyData.totalRevenue}€
                </p>
              </div>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Satisfaction Moyenne
                </h3>
                <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#FF9800' }}>
                  {monthlyData.avgSatisfaction}%
                </p>
              </div>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Jour de Pointe
                </h3>
                <p style={{ margin: '0', fontSize: '1.8em', fontWeight: 'bold', color: '#2980b9' }}>
                  {monthlyData.peakDay}
                </p>
              </div>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Jours Chargés
                </h3>
                <p style={{ margin: '0', fontSize: '1em', fontWeight: 'bold', color: '#e74c3c' }}>
                  {monthlyData.busyDays}
                </p>
              </div>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Service Moyen
                </h3>
                <p style={{ margin: '0', fontSize: '2em', fontWeight: 'bold', color: '#9b59b6' }}>
                  ~{monthlyData.averageServiceTime}m
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Affichage du jour (heure spécifique)
          <>
            {/* Statistiques Globales */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Total Clients
                </h3>
                <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#c41e3a' }}>
                  {overallStats.totalClients}
                </p>
              </div>

              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Temps Moyen
                </h3>
                <p style={{ margin: '0', fontSize: '2.5em', fontWeight: 'bold', color: '#FF9800' }}>
                  {overallStats.avgWaitTime}m
                </p>
              </div>

              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Meilleur Comptoir
                </h3>
                <p style={{ margin: '0', fontSize: '1.5em', fontWeight: 'bold', color: '#27ae60' }}>
                  {overallStats.bestCounter}
                </p>
              </div>

              <div className="stat-card" style={{ padding: '20px', textAlign: 'center' }}>
                <h3 style={{ color: '#666', margin: '0 0 10px 0', fontSize: '0.9em', textTransform: 'uppercase' }}>
                  Plus Chargé
                </h3>
                <p style={{ margin: '0', fontSize: '1.5em', fontWeight: 'bold', color: '#e74c3c' }}>
                  {overallStats.worstCounter}
                </p>
              </div>
            </div>

            <div className="card">
              <h2>Détails par Comptoir - {selectedPeriod}</h2>
              <div className="stats-grid" style={{ marginTop: '20px' }}>
                {stats.map((stat, index) => (
                  <div key={index} className="stat-card">
                    <h3>{stat.service || 'Service'}</h3>
                    <div style={{ marginTop: '15px' }}>
                      <p style={{ color: '#666', marginBottom: '8px' }}>Temps moyen</p>
                      <p className="value">{parseFloat(stat.avg_time || 0).toFixed(1)} min</p>
                      <p style={{ color: '#999', fontSize: '0.9em', marginTop: '10px' }}>
                        {stat.count || 0} passages
                      </p>
                      {stat.satisfaction && (
                        <p style={{ color: '#27ae60', fontSize: '0.9em', marginTop: '5px', fontWeight: '600' }}>
                          ⭐ Satisfaction: {stat.satisfaction}%
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <table className="manage-table" style={{ marginTop: '30px' }}>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Temps d'attente moyen (minutes)</th>
                    <th>Nombre de passages</th>
                    {stats[0]?.satisfaction && <th>Satisfaction</th>}
                  </tr>
                </thead>
                <tbody>
                  {stats.map((stat, index) => (
                    <tr key={index}>
                      <td><strong>{stat.service || 'Service'}</strong></td>
                      <td>{parseFloat(stat.avg_time || 0).toFixed(2)}</td>
                      <td>{stat.count || 0}</td>
                      {stat.satisfaction && <td>{stat.satisfaction}%</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Statistics;
