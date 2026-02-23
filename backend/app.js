const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const commandRoutes = require('./routes/commands');
const validationRoutes = require('./routes/validation');
const sockets = require('./sockets');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// Middleware
app.use(express.json());

// Routes
app.use('/api/command', commandRoutes);
app.use('/api/validate', validationRoutes);

// Gestion des sockets
sockets(io);

const PORT = 3000;
server.listen(PORT, () => console.log(`Serveur lancé sur port ${PORT}`));