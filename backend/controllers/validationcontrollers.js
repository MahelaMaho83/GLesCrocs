// validationcontrollers.js

const Command = require('../models/Command'); // Adapter selon ton modèle

// Valider une commande (Ex : passer à "Prête")
exports.validateOrder = async (req, res) => {
const commandId = req.params.id;
try {
const command = await Command.findById(commandId);
if (!command) {
return res.status(404).json({ message: 'Commande non trouvée' });
}
command.status = 'Prête'; // La commande est prête à être servie
await command.save();
res.json({ message: 'Commande validée et prête à servir', command });
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la validation', error });
}
};

// Confirmer la réception du repas par le client
exports.confirmReception = async (req, res) => {
const commandId = req.params.id;
try {
const command = await Command.findById(commandId);
if (!command) {
return res.status(404).json({ message: 'Commande non trouvée' });
}
command.status = 'Reçu'; // La réception est confirmée
await command.save();
res.json({ message: 'Réception confirmée', command });
} catch (error) {
res.status(500).json({ message: 'Erreur lors de la confirmation', error });
}
};