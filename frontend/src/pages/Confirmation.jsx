import React, { useState } from 'react';

// Composant modal de confirmation
function Confirmation({ message, onClose }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        textAlign: 'center',
        maxWidth: '400px'
      }}>
        <h2>Confirmation</h2>
        <p>{message}</p>
        <button 
          onClick={onClose}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}

// Composant pour valider la réception
function ValidateReception() {
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleValidate = () => {
    setShowConfirmation(true);
  };

  const handleClose = () => {
    setShowConfirmation(false);
  };

  return (
    <div>
      <button onClick={handleValidate}>Valider la réception</button>
      {showConfirmation && (
        <Confirmation
          message="Le repas a été confirmé comme reçu par le client."
          onClose={handleClose}
        />
      )}
    </div>
  );
}

export default ValidateReception;
export { Confirmation };