import React from 'react';

const OrderButton = ({ onOrder }) => {

const handleClick = () => {
// Appelle la fonction de commande passée en props
onOrder();

// Vérifier si la permission est accordée
if (Notification.permission !== 'granted') {
Notification.requestPermission().then(permission => {
if (permission === 'granted') {
// Optionnel : notification immédiate après commande
new Notification('GLesCrocs', {
body: 'Votre commande a été prise en compte!',
icon: 'logo.png', // une icône de votre application
});
}
});
} else {
// Si la permission est déjà accordée, on affiche la notification
new Notification('GLesCrocs', {
body: 'Votre commande a été prise en compte!',
icon: 'logo.png',
});
}
};

return (
<button onClick={handleClick}>
Commander
</button>
);
};

export default OrderButton;