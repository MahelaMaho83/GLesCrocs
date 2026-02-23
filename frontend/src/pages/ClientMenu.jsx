import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ClientMenu.css';
import '../pages/Pages.css';
import socketService from '../services/socketService';

const ClientMenu = () => {
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [queue, setQueue] = useState([]);
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Données par défaut
  const defaultMenuData = {
    entrees: {
      label: 'Entrées',
      items: [
        { id: 'e1', name: 'Salade César', price: 8.50, description: 'Laitue, parmesan, croutons', image: '/image/Salade César.jpg' },
        { id: 'e2', name: 'Soupe à l\'oignon', price: 6.00, description: 'Gratinée au fromage', image: '/image/Soupe à l\'oignon.jpg' },
        { id: 'e3', name: 'Moules marinières', price: 12.00, description: 'Plat du jour ⭐', image: '/image/moules marinières.jpg', isSpecial: true },
      ],
    },
    plats: {
      label: 'Plats Principaux',
      items: [
        { id: 'p1', name: 'Escalope Milanaise', price: 14.50, description: 'Servie avec frites et légumes', image: '/image/recette-escalope-milanaise1.jpg' },
        { id: 'p2', name: 'Hamburger', price: 12.00, description: 'Spécialité de la maison ⭐', image: '/image/Hamburger.jpg', isSpecial: true },
        { id: 'p3', name: 'Coq au Vin', price: 16.50, description: 'Plat du jour ⭐', image: '/image/coq du vin.jpeg', isSpecial: true },
        { id: 'p4', name: 'Pâtes à la Carbonara', price: 12.00, description: 'Sauce crémeuse authentique', image: '/image/Pates carbonara.jpg' },
        { id: 'p5', name: 'Steak Frites', price: 19.00, description: 'Cuit à votre convenance', image: '/image/Steak-Frites.jpg' },
      ],
    },
    desserts: {
      label: 'Desserts',
      items: [
        { id: 'd1', name: 'Tiramisu', price: 7.00, description: 'Classique italien', image: '/image/tiramisu.jpg' },
        { id: 'd2', name: 'Crème brûlée', price: 6.50, description: 'Plat du jour ⭐', image: '/image/Crème Brulée.jpg', isSpecial: true },
        { id: 'd3', name: 'Tarte aux Pommes', price: 6.00, description: 'Maison', image: '/image/Tarte-Pomme.jpg' },
        { id: 'd4', name: 'Chocolat Coulant', price: 7.50, description: 'Cœur fondant', image: '/image/coulant-fondant-chocolats.jpg' },
      ],
    },
    boissons: {
      label: 'Boissons',
      items: [
        { id: 'b1', name: 'Eau Minérale', price: 2.50, description: '50cl', image: '/image/Eau Minérale.jpg' },
        { id: 'b2', name: 'Soda Maison', price: 3.50, description: 'Choix des saveurs', image: '/image/Sodas.jpg' },
        { id: 'b3', name: 'Vin Rouge', price: 5.00, description: 'Verre (10cl)', image: '/image/Vin Rouge.jpg' },
        { id: 'b4', name: 'Bière Locale', price: 4.50, description: 'Artisanale', image: '/image/bieres locale.jpg' },
        { id: 'b5', name: 'Café', price: 2.00, description: 'Espresso ou Allongé', image: '/image/Café.png' },
      ],
    },
  };

  // Charger le menu depuis l'API
  const loadMenu = async () => {
    try {
      const response = await fetch('/api/menu');
      if (response.ok) {
        const apiMenuItems = await response.json();
        if (apiMenuItems && Array.isArray(apiMenuItems) && apiMenuItems.length > 0) {
          // Utiliser les données de l'API
          const convertedMenu = {
            plats: {
              label: 'Menu du Jour',
              items: apiMenuItems.map((item, idx) => ({
                id: item.id || `api-${idx}`,
                name: item.name,
                price: parseFloat(item.price) || 0,
                description: item.description || '',
                image: item.image || ''
              }))
            }
          };
          setMenuData(convertedMenu);
        } else {
          // Utiliser les données par défaut si l'API est vide
          setMenuData(defaultMenuData);
        }
      } else {
        setMenuData(defaultMenuData);
      }
    } catch (err) {
      console.error('Erreur chargement menu:', err);
      setMenuData(defaultMenuData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
    
    // Écouter les mises à jour du menu en temps réel
    const socket = socketService.connect();
    const handleMenuUpdate = () => {
      console.log('Menu mis à jour, rafraîchissement...');
      loadMenu();
    };
    
    socket.on('menuUpdate', handleMenuUpdate);
    
    return () => {
      socket.off('menuUpdate', handleMenuUpdate);
    };
  }, []);

  const handleSelect = (itemId) => {
    setSelectedItems((prevSelected) => ({
      ...prevSelected,
      [itemId]: !prevSelected[itemId],
    }));
  };

  const handleOrder = () => {
    const selectedItemsList = Object.keys(selectedItems).filter(
      (id) => selectedItems[id]
    );

    if (selectedItemsList.length === 0) {
      alert('Veuillez sélectionner au moins un article');
      return;
    }

    // Construire les détails complets des articles sélectionnés
    const selectedItemsDetails = selectedItemsList.map(itemId => {
      for (const category of Object.values(menuData)) {
        const item = category.items.find((i) => i.id === itemId);
        if (item) {
          return {
            id: item.id,
            name: item.name,
            price: item.price
          };
        }
      }
      return { id: itemId };
    });

    // Calculer le total
    const totalPrice = selectedItemsDetails.reduce((sum, item) => sum + (item.price || 0), 0);

    // Envoyer la commande à l'API backend
    fetch('http://localhost:4000/api/command/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        items: selectedItemsDetails,
        clientName: 'Client',
        totalPrice: totalPrice,
        status: 'en attente'
      }),
    })
      .then((res) => {
        console.log('Order response status:', res.status);
        return res.json();
      })
      .then((data) => {
        console.log('Order data received:', data);
        // Sauvegarder le numéro de file dans localStorage
        localStorage.setItem('clientQueueNumber', data.queueNumber);
        
        // Afficher la confirmation avec le numéro de file
        setOrderConfirmation({
          queueNumber: data.queueNumber,
          position: data.position,
          totalPrice: totalPrice,
          itemCount: selectedItemsDetails.length
        });
        setSelectedItems({});
      })
      .catch((err) => {
        alert('Erreur lors de la commande.');
        console.error('Order error:', err);
      });
  };

  const handleNewOrder = () => {
    setOrderConfirmation(null);
  };

  const handleTrackOrder = () => {
    const queueNumber = localStorage.getItem('clientQueueNumber');
    if (queueNumber) {
      navigate('/file-attente');
    }
  };

  const renderMenuCategory = (categoryKey) => {
    if (!menuData || !menuData[categoryKey]) return null;
    const category = menuData[categoryKey];
    return (
      <div key={categoryKey} style={{ marginBottom: '50px' }}>
        <h2 style={{ textAlign: 'center', color: '#c41e3a', borderBottom: '3px solid #c41e3a', paddingBottom: '15px', marginBottom: '30px' }}>
          {category.label}
        </h2>
        <div className="menu-grid">
          {category.items.map((item) => (
            <div
              key={item.id}
              className="menu-item"
              style={{
                borderLeft: selectedItems[item.id] ? '5px solid #c41e3a' : '5px solid transparent',
                backgroundColor: selectedItems[item.id] ? '#fff5f5' : 'white',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {item.image && (
                <img 
                  src={item.image} 
                  alt={item.name}
                  style={{
                    width: '100%',
                    height: '180px',
                    objectFit: 'cover',
                    borderBottom: '2px solid #eee'
                  }}
                />
              )}
              <label style={{ display: 'flex', alignItems: 'flex-start', cursor: 'pointer', padding: '15px', flex: 1, gap: '12px' }}>
                <input
                  type="checkbox"
                  checked={!!selectedItems[item.id]}
                  onChange={() => handleSelect(item.id)}
                  className="menu-checkbox"
                  style={{ cursor: 'pointer', width: '20px', height: '20px', marginTop: '2px', flexShrink: 0 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '5px', flexWrap: 'wrap' }}>
                    <span className="menu-item-name">{item.name}</span>
                    {item.isSpecial && <span style={{ fontSize: '0.8em', backgroundColor: '#c41e3a', color: 'white', padding: '4px 8px', borderRadius: '4px', marginLeft: '10px' }}>⭐ Spécial</span>}
                  </div>
                  <p className="menu-item-description">{item.description}</p>
                  <span className="menu-item-price">{item.price.toFixed(2)}€</span>
                </div>
              </label>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const selectedCount = Object.values(selectedItems).filter(Boolean).length;
  const selectedTotal = Object.entries(selectedItems)
    .reduce((total, [itemId, isSelected]) => {
      if (!isSelected) return total;
      for (const category of Object.values(menuData)) {
        const item = category.items.find((i) => i.id === itemId);
        if (item) return total + item.price;
      }
      return total;
    }, 0);

  // Page de confirmation de commande
  if (orderConfirmation) {
    return (
      <div style={{ width: '100%' }}>
        <section className="header">
          <h1>✓ Commande Confirmée!</h1>
          <h2>Votre numéro de file d'attente</h2>
        </section>
        <div className="page-container" style={{ paddingBottom: '100px' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
              <h2 style={{ color: '#666', marginBottom: '20px' }}>Votre Numéro</h2>
              <div style={{
                fontSize: '5em',
                fontWeight: 'bold',
                color: '#c41e3a',
                margin: '30px 0',
                animation: 'pulse 1s ease-in-out'
              }}>
                #{orderConfirmation.queueNumber}
              </div>
              
              <div style={{
                backgroundColor: '#e8f4f8',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '30px',
                border: '2px solid #2c3e50'
              }}>
                <p style={{ margin: '10px 0', fontSize: '1.1em' }}>
                  <strong>Position dans la file:</strong> <span style={{ color: '#c41e3a', fontSize: '1.3em' }}>#{orderConfirmation.position}</span>
                </p>
                <p style={{ color: '#666', marginBottom: '0' }}>
                  {orderConfirmation.position === 1 
                    ? '🎉 Vous êtes le prochain!' 
                    : `⏳ Il y a ${orderConfirmation.position - 1} personne${orderConfirmation.position - 1 > 1 ? 's' : ''} avant vous`}
                </p>
              </div>

              <div style={{
                backgroundColor: '#f5f5f5',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '30px'
              }}>
                <p style={{ margin: '5px 0' }}><strong>{orderConfirmation.itemCount}</strong> article(s) commandé(s)</p>
                <p style={{ margin: '5px 0' }}>Total: <strong style={{ color: '#c41e3a', fontSize: '1.2em' }}>{orderConfirmation.totalPrice.toFixed(2)}€</strong></p>
              </div>

              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  className="btn btn-primary"
                  onClick={handleTrackOrder}
                  style={{ padding: '12px 30px', fontSize: '1.1em' }}
                >
                  📍 Suivre ma commande
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={handleNewOrder}
                  style={{ padding: '12px 30px', fontSize: '1.1em', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  📋 Passer une autre commande
                </button>
              </div>

              <p style={{ marginTop: '30px', color: '#666', fontSize: '0.9em' }}>
                💡 Gardez ce numéro visible pour suivre votre position dans la file d'attente.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !menuData) {
    return (
      <div style={{ width: '100%' }}>
        <section className="header">
          <h1>🍽️ Menu du Restaurant</h1>
        </section>
        <div className="page-container">
          <p style={{ textAlign: 'center', color: '#666' }}>Chargement du menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      <section className="header">
        <h1>🍽️ Menu du Restaurant</h1>
        <h2>Découvrez nos spécialités</h2>
        <p>Sélectionnez vos plats préférés et passez votre commande en ligne</p>
      </section>

      <div className="page-container" style={{ paddingBottom: '100px' }}>
        <div style={{ width: '100%', maxWidth: '1000px' }}>
          {Object.keys(menuData).map((categoryKey) => renderMenuCategory(categoryKey))}
        </div>
      </div>

      <div className="order-summary">
        <div className="order-summary-info">
          <div className="summary-stat">
            <span className="summary-label">Articles sélectionnés</span>
            <span className="summary-value">{selectedCount}</span>
          </div>
          <div className="summary-stat">
            <span className="summary-label">Total TTC</span>
            <span className="summary-value" style={{ color: '#c41e3a' }}>{selectedTotal.toFixed(2)}€</span>
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleOrder}
          disabled={selectedCount === 0}
          style={{ 
            padding: '12px 40px',
            fontSize: '1.1em',
            opacity: selectedCount === 0 ? 0.5 : 1,
            cursor: selectedCount === 0 ? 'not-allowed' : 'pointer'
          }}
        >
          {selectedCount === 0 ? 'Sélectionnez des articles' : 'Confirmer la Commande'}
        </button>
      </div>
    </div>
  );
};

export default ClientMenu;