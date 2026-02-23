import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../pages/Pages.css';

function ClientAuth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    setFormData({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      try {
        if (isLogin) {
          if (!formData.email || !formData.password) {
            throw new Error('Veuillez remplir tous les champs');
          }

          const clients = JSON.parse(localStorage.getItem('registeredClients') || '[]');
          const client = clients.find(c => c.email === formData.email);

          if (!client || client.password !== formData.password) {
            throw new Error('Email ou mot de passe incorrect');
          }

          localStorage.setItem('clientUser', JSON.stringify({
            id: client.id,
            name: client.name,
            email: client.email,
            phone: client.phone
          }));
          localStorage.removeItem('clientQueueNumber');
          navigate('/menu');
        } else {
          if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
            throw new Error('Veuillez remplir tous les champs');
          }

          if (formData.password !== formData.confirmPassword) {
            throw new Error('Les mots de passe ne correspondent pas');
          }

          if (formData.password.length < 6) {
            throw new Error('Le mot de passe doit contenir au moins 6 caractères');
          }

          if (!/\S+@\S+\.\S+/.test(formData.email)) {
            throw new Error('Email invalide');
          }

          const clients = JSON.parse(localStorage.getItem('registeredClients') || '[]');
          if (clients.find(c => c.email === formData.email)) {
            throw new Error('Cet email est déjà utilisé');
          }

          const newClient = {
            id: Date.now().toString(),
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            createdAt: new Date().toISOString()
          };

          clients.push(newClient);
          localStorage.setItem('registeredClients', JSON.stringify(clients));

          localStorage.setItem('clientUser', JSON.stringify({
            id: newClient.id,
            name: newClient.name,
            email: newClient.email,
            phone: newClient.phone
          }));

          navigate('/menu');
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }, 300);
  };

  return (
    <div style={{
      width: '100%',
      minHeight: 'calc(100vh - 160px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '30px 20px',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        maxWidth: '450px',
        width: '100%',
        padding: '40px',
        boxSizing: 'border-box'
      }}>
        <h1 style={{ textAlign: 'center', margin: '0 0 5px 0', color: '#2c3e50', fontSize: '2em' }}>
          🍽️ Les Crocs
        </h1>
        <p style={{ textAlign: 'center', color: '#999', marginBottom: '30px', fontSize: '0.95em', margin: '0 0 30px 0' }}>
          Plateforme de commande en ligne
        </p>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', backgroundColor: '#f0f0f0', borderRadius: '6px', padding: '4px' }}>
          <button
            type="button"
            onClick={() => handleToggle(true)}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: isLogin ? '#c41e3a' : 'transparent',
              color: isLogin ? 'white' : '#666',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => handleToggle(false)}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: !isLogin ? '#c41e3a' : 'transparent',
              color: !isLogin ? 'white' : '#666',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            Inscription
          </button>
        </div>

        {error && (
          <div style={{ backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', color: '#721c24', padding: '12px', borderRadius: '4px', marginBottom: '20px', fontSize: '0.9em' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {!isLogin && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>Nom complet *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Jean Dupont" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>Téléphone *</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="06 12 34 56 78" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }} />
              </div>
            </>
          )}

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="vous@example.com" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>Mot de passe *</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }} />
          </div>

          {!isLogin && (
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#2c3e50' }}>Confirmer mot passe *</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••" style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }} />
            </div>
          )}

          <button type="submit" disabled={loading} style={{ padding: '12px', fontSize: '1.05em', fontWeight: '600', backgroundColor: loading ? '#ccc' : '#27ae60', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px' }}>
            {loading ? '⏳ Traitement...' : (isLogin ? '🔓 Se Connecter' : '📝 S\'inscrire')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button type="button" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: '#c41e3a', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.95em', fontWeight: '600' }}>            ← Retour à l'accueil
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClientAuth;