import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { register, login, verifyAuth, authenticate } from './auth.js';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// ============= GESTION DE LA FILE D'ATTENTE =============
let queue = [];
let queueCounter = 0;
let currentServing = null;

// Fonction pour générer un numéro aléatoire unique
function generateRandomQueueNumber() {
  let randomNumber;
  let isUnique = false;
  while (!isUnique) {
    randomNumber = Math.floor(Math.random() * 9000) + 1000; // Nombre entre 1000 et 9999
    isUnique = !queue.some(client => client.number === randomNumber);
  }
  return randomNumber;
}

// ============= GESTION DES COMMANDES =============
let commands = [];
let commandCounter = 0;

// Fonction pour diffuser les mises à jour à tous les clients
function broadcastQueueUpdate() {
  io.emit('updateQueue', {
    queue: queue,
    current: currentServing
  });
}

// ============= ROUTES EXPRESS =============
app.get('/api/queue', (req, res) => {
  res.json({
    queue: queue,
    current: currentServing
  });
});

// ============= ROUTES D'AUTHENTIFICATION =============
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/verify', verifyAuth);

// ============= MIDDLEWARE D'AUTHENTIFICATION =============
const authenticateRoute = (req, res, next) => {
  authenticate(req, res, next);
};

// POST - Créer une nouvelle commande
app.post('/api/command/', (req, res) => {
  try {
    const { items, clientName, totalPrice, status } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Aucun article dans la commande' });
    }

    if (!totalPrice) {
      return res.status(400).json({ message: 'Le prix total est requis' });
    }

    commandCounter++;
    const newCommand = {
      id: commandCounter,
      items: items,
      clientName: clientName || 'Client',
      totalPrice: totalPrice,
      status: status || 'en attente',
      createdAt: new Date(),
      number: commandCounter
    };

    commands.push(newCommand);
    console.log(`Nouvelle commande #${newCommand.number} de ${newCommand.clientName} - Total: ${totalPrice}€`);

    // === AJOUTER LE CLIENT À LA FILE D'ATTENTE ===
    const queueNumber = generateRandomQueueNumber();
    const newQueueClient = {
      id: `client-${commandCounter}`,
      number: queueNumber,
      name: clientName || 'Client',
      commandId: commandCounter,
      timestamp: new Date(),
      status: 'waiting'
    };
    queue.push(newQueueClient);
    console.log(`Client ajouté à la file - Numéro: #${queueNumber}, Position: ${queue.length}`);

    // Émettre l'event aux admins pour mettre à jour le tableau des commandes
    io.emit('newCommand', newCommand);

    // Émettre la mise à jour de la file à tous les clients
    broadcastQueueUpdate();

    res.status(201).json({
      message: 'Commande créée avec succès',
      command: newCommand,
      queueNumber: queueNumber,
      position: queue.length
    });
  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la commande', error: error.message });
  }
});

// GET - Récupérer toutes les commandes
app.get('/api/command/', (req, res) => {
  try {
    res.json(commands);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des commandes', error: error.message });
  }
});

// PUT - Mettre à jour le statut d'une commande
app.put('/api/command/:id', (req, res) => {
  try {
    const commandId = parseInt(req.params.id);
    const { status } = req.body;

    const command = commands.find(cmd => cmd.id === commandId);
    if (!command) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }

    command.status = status || command.status;
    console.log(`Commande #${commandId} mise à jour - Statut: ${command.status}`);

    // Émettre l'event aux clients
    io.emit('commandUpdated', command);

    res.json({
      message: 'Commande mise à jour',
      command: command
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la mise à jour', error: error.message });
  }
});

// ============= SOCKET.IO EVENTS =============
io.on('connection', (socket) => {
  console.log('Client connecté:', socket.id);

  // Envoyer l'état actuel de la file au client qui vient de se connecter
  socket.emit('updateQueue', {
    queue: queue,
    current: currentServing
  });

  // Ajouter un client à la file d'attente
  socket.on('joinQueue', (clientData) => {
    const queueNumber = generateRandomQueueNumber();
    const newClient = {
      id: socket.id,
      number: queueNumber,
      name: clientData?.name || `Client ${queueNumber}`,
      timestamp: new Date(),
      status: 'waiting'
    };
    queue.push(newClient);
    console.log(`${newClient.name} a rejoint la file. Numéro: #${queueNumber}, Position: ${queue.length}`);
    
    // Envoyer au client qui vient de rejoindre son numéro
    socket.emit('queueJoined', {
      queueNumber: queueNumber,
      position: queue.length
    });
    
    // Envoyer la mise à jour à TOUS les clients
    broadcastQueueUpdate();
  });

  // Appeler le prochain client
  socket.on('callNext', () => {
    if (queue.length > 0) {
      const nextClient = queue.shift();
      currentServing = nextClient.number;
      console.log(`Appel du client ${nextClient.number} - ${nextClient.name}`);
      broadcastQueueUpdate();

      // Optionnel: émettre un événement spécifique au client appelé
      io.emit('clientCalled', {
        number: nextClient.number,
        name: nextClient.name,
        clientId: nextClient.id
      });
    }
  });

  // Marquer le client en cours comme servi et passer au suivant
  socket.on('finishServing', () => {
    console.log(`Finition du service du client ${currentServing}`);
    currentServing = null;
    broadcastQueueUpdate();
  });

  // Retirer un client de la file
  socket.on('removeFromQueue', (data) => {
    queue = queue.filter(client => client.id !== data.clientId);
    console.log(`Client ${data.clientId} retiré de la file`);
    broadcastQueueUpdate();
  });

  // Gérer la déconnexion
  socket.on('disconnect', () => {
    // Retirer le client de la file s'il y est
    const clientIndex = queue.findIndex(c => c.id === socket.id);
    if (clientIndex !== -1) {
      const removedClient = queue.splice(clientIndex, 1)[0];
      console.log(`${removedClient.name} s'est déconnecté et retiré de la file`);
      broadcastQueueUpdate();
    }
    console.log('Client déconnecté:', socket.id);
  });

  // Réinitialiser la file (admin)
  socket.on('resetQueue', () => {
    queue = [];
    queueCounter = 0;
    currentServing = null;
    console.log('File d\'attente réinitialisée');
    broadcastQueueUpdate();
  });
});

// ============= DÉMARRAGE DU SERVEUR =============
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Serveur socket.io en écoute sur http://localhost:${PORT}`);
});
