import React, { useEffect } from 'react';
import socketService from '../services/socketService';

const Notifications = () => {
useEffect(() => {
const socket = socketService.connect();

if (Notification.permission !== 'granted') {
Notification.requestPermission();
}

socket.on('nouvelle-notification', (message) => {
if (Notification.permission === 'granted') {
new Notification('GLesCrocs', {
body: message,
icon: '/logo.png'
});
}
});

return () => {
socket.off('nouvelle-notification');
};
}, []);

return null;
};

export default Notifications;