const mongoose = require('mongoose');

const commandSchema = new mongoose.Schema({
  items: [
    {
      id: String,
      name: String,
      price: Number
    }
  ],
  clientName: {
    type: String,
    default: 'Client'
  },
  clientId: String,
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['en attente', 'En cours', 'Servi', 'Annulée'],
    default: 'en attente'
  },
  number: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  servedAt: Date
});

module.exports = mongoose.model('Command', commandSchema);
