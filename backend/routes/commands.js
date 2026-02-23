const express = require('express');
const router = express.Router();
const Command = require('../models/Command'); // Assure-toi d'avoir un modèle Command défini

// Créer une nouvelle commande
// POST /api/commands
router.post('/', async (req, res) => {
try {
const newCommand = new Command({
items: req.body.items, // items: liste des plats
clientName: req.body.clientName, // nom du client, facultatif
status: 'en attente', // statut initial
number: req.body.number // numéro de file d'attente
});
await newCommand.save();
res.status(201).json(newCommand);
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la création de la commande', error });
}
});

// Récupérer toutes les commandes
// GET /api/commands
router.get('/', async (req, res) => {
try {
const commands = await Command.find().sort({ createdAt: 1 });
res.json(commands);
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la récupération des commandes', error });
}
});

// Mettre à jour le statut d'une commande (ex: 'en cours', 'servi', 'annulé')
// PUT /api/commands/:id
router.put('/:id', async (req, res) => {
try {
const commandId = req.params.id;
const updatedData = {
status: req.body.status,
servedAt: req.body.servedAt || null // date de service, si applicable
};
const command = await Command.findByIdAndUpdate(commandId, updatedData, { new: true });
if (!command) {
return res.status(404).json({ message: 'Commande non trouvée' });
}
res.json(command);
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la mise à jour', error });
}
});

module.exports = router;