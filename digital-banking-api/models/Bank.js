const mongoose = require('mongoose');

const bankSchema = new mongoose.Schema({
  bankCode: {
    type: String,
    required: true,
    unique: true
  },
  bankName: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Bank', bankSchema);
