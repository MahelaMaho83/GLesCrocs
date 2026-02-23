import React, { useState, useEffect } from 'react';
import '../pages/Pages.css';

const ManageMenu = () => {
  const [menuData, setMenuData] = useState({
    entrees: { label: 'Entrées', items: [] },
    plats: { label: 'Plats Principaux', items: [] },
    desserts: { label: 'Desserts', items: [] },
    boissons: { label: 'Boissons', items: [] },
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('entrees');
  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    description: '',
    image: ''
  });

  useEffect(() => {
    loadMenuFromStorage();
  }, []);

  const loadMenuFromStorage = () => {
    try {
      const storedMenu = localStorage.getItem('restaurantMenu');
      if (storedMenu) {
        setMenuData(JSON.parse(storedMenu));
      }
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement menu:', err);
      setError('Erreur lors du chargement du menu');
      setLoading(false);
    }
  };

  const saveMenuToStorage = (data) => {
    try {
      localStorage.setItem('restaurantMenu', JSON.stringify(data));
    } catch (err) {
      console.error('Erreur sauvegarde menu:', err);
    }
  };

  const handleAddItem = () => {
    if (!newItem.name || !newItem.price) {
      alert('Veuillez remplir au moins le nom et le prix');
      return;
    }

    const newMenuData = { ...menuData };
    const categoryKey = selectedCategory;
    const newItemObj = {
      id: `${categoryKey}-${Date.now()}`,
      ...newItem,
      price: parseFloat(newItem.price)
    };

    newMenuData[categoryKey].items.push(newItemObj);
    setMenuData(newMenuData);
    saveMenuToStorage(newMenuData);
    setNewItem({ name: '', price: '', description: '', image: '' });
    alert('Article ajouté avec succès');
  };

  const handleEditItem = (category, index) => {
    const item = menuData[category].items[index];
    setEditingItem({ category, index, data: { ...item } });
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    
    const newMenuData = { ...menuData };
    newMenuData[editingItem.category].items[editingItem.index] = editingItem.data;
    setMenuData(newMenuData);
    saveMenuToStorage(newMenuData);
    setEditingItem(null);
    alert('Article modifié avec succès');
  };

  const handleDeleteItem = (category, index) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article?')) {
      const newMenuData = { ...menuData };
      newMenuData[category].items.splice(index, 1);
      setMenuData(newMenuData);
      saveMenuToStorage(newMenuData);
      alert('Article supprimé avec succès');
    }
  };

  if (loading) return <div className="page-container"><p>Chargement...</p></div>;

  return (
    <div className="page-container" style={{ maxWidth: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <h1 style={{ marginBottom: '30px' }}>📋 Gestion du Menu</h1>

        {/* Section Ajout */}
        <div className="card" style={{ marginBottom: '40px', padding: '25px' }}>
          <h2 style={{ marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #c41e3a', paddingBottom: '10px' }}>
            ➕ Ajouter un Article
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Catégorie</label>
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em' }}
              >
                <option value="entrees">Entrées</option>
                <option value="plats">Plats Principaux</option>
                <option value="desserts">Desserts</option>
                <option value="boissons">Boissons</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Nom</label>
              <input
                type="text"
                placeholder="Nom du plat"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Prix (€)</label>
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Image (URL)</label>
              <input
                type="text"
                placeholder="/image/..."
                value={newItem.image}
                onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Description</label>
              <textarea
                placeholder="Description du plat"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '1em', boxSizing: 'border-box', minHeight: '80px', fontFamily: 'inherit' }}
              />
            </div>
          </div>

          <button
            className="btn btn-success"
            onClick={handleAddItem}
            style={{ width: '100%', padding: '12px', fontSize: '1.1em', fontWeight: '600' }}
          >
            ✓ Ajouter au Menu
          </button>
        </div>

        {/* Sections par Catégorie */}
        {Object.entries(menuData).map(([categoryKey, category]) => (
          <div key={categoryKey} className="card" style={{ marginBottom: '30px', padding: '25px' }}>
            <h2 style={{ marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #c41e3a', paddingBottom: '10px' }}>
              {category.label} ({category.items.length})
            </h2>

            {category.items.length === 0 ? (
              <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>Aucun article dans cette catégorie</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {category.items.map((item, index) => (
                  <div key={item.id} style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '15px',
                    backgroundColor: editingItem?.category === categoryKey && editingItem?.index === index ? '#f5f5f5' : 'white',
                    transition: 'all 0.3s'
                  }}>
                    {editingItem?.category === categoryKey && editingItem?.index === index ? (
                      // Mode édition
                      <div>
                        <input
                          type="text"
                          value={editingItem.data.name}
                          onChange={(e) => setEditingItem({
                            ...editingItem,
                            data: { ...editingItem.data, name: e.target.value }
                          })}
                          placeholder="Nom"
                          style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                        />
                        <input
                          type="number"
                          value={editingItem.data.price}
                          onChange={(e) => setEditingItem({
                            ...editingItem,
                            data: { ...editingItem.data, price: parseFloat(e.target.value) }
                          })}
                          placeholder="Prix"
                          step="0.01"
                          style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                        />
                        <textarea
                          value={editingItem.data.description}
                          onChange={(e) => setEditingItem({
                            ...editingItem,
                            data: { ...editingItem.data, description: e.target.value }
                          })}
                          placeholder="Description"
                          style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd', minHeight: '60px', fontFamily: 'inherit' }}
                        />
                        <input
                          type="text"
                          value={editingItem.data.image}
                          onChange={(e) => setEditingItem({
                            ...editingItem,
                            data: { ...editingItem.data, image: e.target.value }
                          })}
                          placeholder="URL Image"
                          style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <button
                            className="btn btn-success"
                            onClick={handleSaveEdit}
                            style={{ padding: '8px', fontSize: '0.9em' }}
                          >
                            ✓ Enregistrer
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={() => setEditingItem(null)}
                            style={{ padding: '8px', fontSize: '0.9em' }}
                          >
                            ✗ Annuler
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Mode affichage
                      <div>
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{
                              width: '100%',
                              height: '150px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                              marginBottom: '10px'
                            }}
                            onError={(e) => e.target.style.display = 'none'}
                          />
                        )}
                        <h4 style={{ margin: '10px 0 5px 0', color: '#2c3e50' }}>{item.name}</h4>
                        <p style={{ margin: '5px 0', color: '#666', fontSize: '0.9em' }}>{item.description}</p>
                        <p style={{ margin: '10px 0', fontSize: '1.2em', fontWeight: 'bold', color: '#c41e3a' }}>
                          {item.price.toFixed(2)}€
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleEditItem(categoryKey, index)}
                            style={{ padding: '8px', fontSize: '0.85em' }}
                          >
                            ✏️ Modifier
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDeleteItem(categoryKey, index)}
                            style={{ padding: '8px', fontSize: '0.85em' }}
                          >
                            🗑️ Supprimer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageMenu;