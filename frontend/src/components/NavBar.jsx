import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../pages/Pages.css';

const Navbar = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [isClientLoggedIn, setIsClientLoggedIn] = useState(false);
  const [clientUser, setClientUser] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      // Vérifier authentification admin
      const adminToken = localStorage.getItem('adminToken');
      const adminUserStr = localStorage.getItem('adminUser');
      
      if (adminToken && adminUserStr) {
        setIsAdmin(true);
        try {
          setAdminUser(JSON.parse(adminUserStr));
        } catch (e) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setAdminUser(null);
      }

      // Vérifier authentification client
      const clientUserStr = localStorage.getItem('clientUser');
      if (clientUserStr) {
        setIsClientLoggedIn(true);
        try {
          setClientUser(JSON.parse(clientUserStr));
        } catch (e) {
          localStorage.removeItem('clientUser');
          setIsClientLoggedIn(false);
        }
      } else {
        setIsClientLoggedIn(false);
        setClientUser(null);
      }
    };

    checkAuth();

    // Listener pour les changements de localStorage
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setIsAdmin(false);
    setAdminUser(null);
    navigate('/');
  };

  const handleClientLogout = () => {
    localStorage.removeItem('clientUser');
    localStorage.removeItem('clientQueueNumber');
    setIsClientLoggedIn(false);
    setClientUser(null);
    navigate('/');
  };

  return (
    <header>
      <nav>
        <div className="nav-links">
          {isAdmin ? (
            <>
              <Link to="/admin">📊 Dashboard Admin</Link>
              <Link to="/admin/menu">Gérer le menu</Link>
              <Link to="/admin/queue">File d'attente</Link>
              <Link to="/admin/statistics">Statistiques</Link>
            </>
          ) : isClientLoggedIn ? (
            <>
              <Link to="/">Accueil</Link>
              <Link to="/menu">Commander</Link>
              <Link to="/rejoindre-file">Rejoindre la file</Link>
              <Link to="/file-attente">Suivi de la file</Link>
            </>
          ) : (
            <>
              <Link to="/">Accueil</Link>
              <Link to="/menu">Commander</Link>
              <Link to="/file-attente">Suivi de la file</Link>
            </>
          )}
        </div>
        <div className="nav-right">
          {isAdmin ? (
            <>
              <span className="nav-user-name">
                {adminUser?.name || 'Admin'}
                <span className="admin-badge">ADMIN</span>
              </span>
              <button 
                onClick={handleAdminLogout}
                className="nav-btn"
              >
                Déconnexion
              </button>
            </>
          ) : isClientLoggedIn ? (
            <>
              <span className="nav-user-name">
                👤 {clientUser?.name || 'Client'}
              </span>
              <button 
                onClick={handleClientLogout}
                className="nav-btn"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/client/auth"
                className="nav-btn"
              >
                👤 Connexion Client
              </Link>
              <Link 
                to="/admin/login"
                className="nav-btn"
              >
                🔐 Admin
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;