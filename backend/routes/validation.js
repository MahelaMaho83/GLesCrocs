const express = require('express');
const router = express.Router();
const validationController = require('../controllers/validationcontrollers');

// Route pour valider une commande (lancer à partir de l'ID de la commande)
router.post('/validate/:id', validationController.validateOrder);

// Route pour confirmer la réception du repas
router.post('/confirm/:id', validationController.confirmReception);

module.exports = router;