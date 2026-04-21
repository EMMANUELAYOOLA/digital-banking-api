const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['INTRA_BANK', 'INTER_BANK', 'DEPOSIT'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  fee: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'NGN'
  },
  narration: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'SUCCESS', 'FAILED', 'REVERSED'],
    default: 'PENDING'
  },
  senderAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true
  },
  senderCustomer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  recipientAccountNumber: {
    type: String,
    required: true
  },
  recipientBankCode: {
    type: String,
    default: null
  },
  recipientName: {
    type: String,
    default: null
  },
  recipientBankName: {
    type: String,
    default: null
  },
  externalReference: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Transaction', transactionSchema);
