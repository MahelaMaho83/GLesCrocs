import React, { useState, useEffect } from 'react';
import '../pages/Pages.css';
import socketService from '../services/socketService';

const ManageMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newItem, setNewItem] = useState({ name: '', price: '', description: '' });
  const [editingItemId, setEditingItemId] = useState(null);
  const [editItemData, setEditItemData] = useState({ name: '', price: '', description: '' });

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/menu');
      if (!response.ok) throw new Error('Erreur lors de la récupération du menu');
      const data = await response.json();
      setMenuItems(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.price) {
      alert('Veuillez remplir tous les champs');
      return;
    }
    try {
      const response = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      if (!response.ok) throw new Error('Erreur lors de l\'ajout de l\'élément');
      fetchMenu();
      setNewItem({ name: '', price: '', description: '' });
      
      // Notifier les clients du changement du menu
      const socket = socketService.connect();
      socket.emit('menuUpdate');
      
      alert('Article ajouté avec succès');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.id);
    setEditItemData({ name: item.name, price: item.price, description: item.description });
  };

  const handleSaveEdit = async () => {
    try {
      const response = await fetch(`/api/menu/${editingItemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editItemData),
      });
      if (!response.ok) throw new Error('Erreur lors de la modification');
      fetchMenu();
      setEditingItemId(null);
      
      // Notifier les clients du changement du menu
      const socket = socketService.connect();
      socket.emit('menuUpdate');
      
      alert('Article modifié avec succès');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Souhaitez-vous vraiment supprimer cet élément ?')) return;
    try {
      const response = await fetch(`/api/menu/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur lors de la suppression');
      fetchMenu();
      
      // Notifier les clients du changement du menu
      const socket = socketService.connect();
      socket.emit('menuUpdate');
      
      alert('Article supprimé avec succès');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="page-container"><div className="card"><p>Chargement...</p></div></div>;
  if (error) return <div className="page-container"><div className="card"><p style={{ color: '#e74c3c' }}>Erreur : {error}</p></div></div>;

  return (
    <div className="page-container">
      <div style={{ maxWidth: '900px', width: '100%', display: 'flex', flexDirection: 'column', gap: '20px', margin: '0 auto' }}>
        <h1>Gestion du Menu</h1>

        <div className="card" style={{ marginBottom: '30px' }}>
          <h2>Ajouter un nouvel article</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
            <input
              type="text"
              placeholder="Nom"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              style={{ padding: '10px', border: '2px solid #ecf0f1', borderRadius: '6px' }}
            />
            <input
              type="number"
              placeholder="Prix (€)"
              value={newItem.price}
              onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              step="0.01"
              style={{ padding: '10px', border: '2px solid #ecf0f1', borderRadius: '6px' }}
            />
            <input
              type="text"
              placeholder="Description"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              style={{ padding: '10px', border: '2px solid #ecf0f1', borderRadius: '6px' }}
            />
            <button className="btn btn-success" onClick={handleAddItem}>Ajouter</button>
          </div>
        </div>

        <div className="card">
          <h2>Articles du Menu ({menuItems.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
            {menuItems.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#999' }}>Aucun article dans le menu</p>
            ) : (
              menuItems.map((item) => (
                <div key={item.id} style={{ border: '1px solid #ecf0f1', borderRadius: '6px', padding: '15px', backgroundColor: editingItemId === item.id ? '#f9f9f9' : 'white' }}>
                  {editingItemId === item.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Nom</label>
                        <input type="text" value={editItemData.name} onChange={(e) => setEditItemData({ ...editItemData, name: e.target.value })} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Prix</label>
                        <input type="number" step="0.01" value={editItemData.price} onChange={(e) => setEditItemData({ ...editItemData, price: e.target.value })} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px' }}>Description</label>
                        <input type="text" value={editItemData.description} onChange={(e) => setEditItemData({ ...editItemData, description: e.target.value })} style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button className="btn btn-success" onClick={handleSaveEdit} style={{ padding: '8px 12px', fontSize: '0.9em' }}>✓ Enregistrer</button>
                        <button className="btn btn-secondary" onClick={() => setEditingItemId(null)} style={{ padding: '8px 12px', fontSize: '0.9em' }}>✗ Annuler</button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ marginBottom: '10px' }}>
                        <h3 style={{ margin: '0 0 5px 0' }}>{item.name}</h3>
                        <p style={{ margin: '5px 0', color: '#666', fontSize: '0.9em' }}>{item.description}</p>
                        <p style={{ margin: '10px 0', fontSize: '1.1em', fontWeight: 'bold', color: '#c41e3a' }}>{parseFloat(item.price).toFixed(2)}€</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button className="btn btn-primary" onClick={() => handleEditItem(item)} style={{ padding: '8px 12px', fontSize: '0.9em' }}>✏️ Modifier</button>
                        <button className="btn btn-danger" onClick={() => handleDeleteItem(item.id)} style={{ padding: '8px 12px', fontSize: '0.9em' }}>🗑️ Supprimer</button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageMenu;
