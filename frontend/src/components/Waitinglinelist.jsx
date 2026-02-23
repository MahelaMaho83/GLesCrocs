import React, { useEffect, useState } from 'react';
import socketService from '../services/socketService';

const WaitingLineList = () => {
const [queue, setQueue] = useState([]);
const [currentServing, setCurrentServing] = useState(null);

useEffect(() => {
const socket = socketService.connect();

const handleQueueUpdate = (data) => {
setQueue(data.queue || []);
setCurrentServing(data.current);
};

socketService.onQueueUpdate(handleQueueUpdate);

return () => {
socketService.offQueueUpdate();
};
}, []);

return (
<div className="waiting-line-container">
<h2>File d'attente</h2>
<ul>
{queue.map((client, index) => (
<li
key={client.number}
style={{
fontWeight: client.number === currentServing ? 'bold' : 'normal',
}}
>
{client.number} {client.name ? ` - ${client.name}` : ''}
{client.number === currentServing && ' (En train d’être servi)'}
</li>
))}
</ul>
</div>
);
};

export default WaitingLineList;