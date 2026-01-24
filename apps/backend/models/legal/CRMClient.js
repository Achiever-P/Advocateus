const mongoose = require('mongoose');

const CRMClientSchema = new mongoose.Schema({
  clientId: String,
  name: String,
  status: String,
  lastInteraction: Date,
});

module.exports = mongoose.model('CRMClient', CRMClientSchema);
