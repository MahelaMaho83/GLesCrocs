// commandcontrollers.js

// Import du modèle de la base de données (exemple avec Mongoose)
const Command = require('../models/Command'); // Assure-toi que ton modèle est défini

// Créer une nouvelle commande
exports.createCommand = async (req, res) => {
try {
const newCommand = new Command({
clientId: req.body.clientId,
items: req.body.items,
totalPrice: req.body.totalPrice,
status: 'En attente', // état initial de la commande
date: new Date()
});
await newCommand.save();
res.status(201).json({ message: 'Commande créée avec succès', command: newCommand });
} catch (error) {
res.status(400).json({ message: 'Erreur lors de la création', error });
}
};

// Valider une commande (ex : lors du paiement ou de la réception)
exports.validateCommand = async (req, res) => {
const commandId = req.params.id;
try {
const command = await Command.findById(commandId);
if (!command) {
return res.status(404).json({ message: 'Commande non trouvée' });
}
command.status = 'Validée'; // ou 'Prête', selon le contexte
await command.save();
res.json({ message: 'Commande validée', command });
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la validation', error });
}
};

// Marquer la commande comme livrée / réceptionnée
exports.completeCommand = async (req, res) => {
const commandId = req.params.id;
try {
const command = await Command.findById(commandId);
if (!command) {
return res.status(404).json({ message: 'Commande non trouvée' });
}
command.status = 'Livrée';
await command.save();
res.json({ message: 'Commande marquée comme livrée', command });
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la mise à jour', error });
}
};

// Récupérer toutes les commandes (pour le dashboard admin)
exports.getAllCommands = async (req, res) => {
try {
const commands = await Command.find().sort({ date: -1 });
res.json(commands);
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la récupération des commandes', error });
}
};