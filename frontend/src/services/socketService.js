import io from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    if (this.socket) return this.socket;

    this.socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('Connecté au serveur socket.io');
    });

    this.socket.on('disconnect', () => {
      console.log('Déconnecté du serveur socket.io');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Événements client
  joinQueue(clientData) {
    if (this.socket) {
      this.socket.emit('joinQueue', clientData);
    }
  }

  removeFromQueue(clientId) {
    if (this.socket) {
      this.socket.emit('removeFromQueue', { clientId });
    }
  }

  // Événements admin
  callNext() {
    if (this.socket) {
      this.socket.emit('callNext');
    }
  }

  finishServing() {
    if (this.socket) {
      this.socket.emit('finishServing');
    }
  }

  resetQueue() {
    if (this.socket) {
      this.socket.emit('resetQueue');
    }
  }

  // Listeners
  onQueueUpdate(callback) {
    if (this.socket) {
      this.socket.on('updateQueue', callback);
    }
  }

  onQueueJoined(callback) {
    if (this.socket) {
      this.socket.on('queueJoined', callback);
    }
  }

  onClientCalled(callback) {
    if (this.socket) {
      this.socket.on('clientCalled', callback);
    }
  }

  offQueueUpdate() {
    if (this.socket) {
      this.socket.off('updateQueue');
    }
  }

  offQueueJoined() {
    if (this.socket) {
      this.socket.off('queueJoined');
    }
  }

  offClientCalled() {
    if (this.socket) {
      this.socket.off('clientCalled');
    }
  }
}

export default new SocketService();
