const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const nibssService = require('./nibssService');
const { v4: uuidv4 } = require('uuid');

class TransactionService {
  async nameEnquiry(accountNumber, bankCode) {
    const localAccount = await Account.findOne({ accountNumber });
    if (localAccount) {
      const customer = await Customer.findById(localAccount.customer);
      return {
        found: true,
        accountName: localAccount.accountName,
        accountNumber: localAccount.accountNumber,
        bankCode: '999',
        bankName: 'Phoenix Bank',
        type: 'INTRA_BANK'
      };
    }
    if (bankCode) {
      const externalResult = await nibssService.nameEnquiry(accountNumber, bankCode);
      return {
        found: externalResult.found,
        accountName: externalResult.accountName,
        accountNumber: externalResult.accountNumber,
        bankCode: externalResult.bankCode,
        bankName: externalResult.bankName,
        type: 'INTER_BANK'
      };
    }
    return { found: false };
  }

  async intraBankTransfer(senderAccountNumber, recipientAccountNumber, amount, narration, senderCustomerId) {
    const senderAccount = await Account.findOne({ accountNumber: senderAccountNumber });
    if (!senderAccount) {
      throw new AppError('Sender account not found', 404);
    }
    if (senderAccount.customer.toString() !== senderCustomerId.toString()) {
      throw new AppError('You can only transfer from your own account', 403);
    }
    const recipientAccount = await Account.findOne({ accountNumber: recipientAccountNumber });
    if (!recipientAccount) {
      throw new AppError('Recipient account not found', 404);
    }
    if (senderAccount.status !== 'ACTIVE') {
      throw new AppError('Sender account is not active', 400);
    }
    if (recipientAccount.status !== 'ACTIVE') {
      throw new AppError('Recipient account is not active', 400);
    }
    if (senderAccount.balance < amount) {
      throw new AppError('Insufficient balance', 400);
    }
    const fee = 0;
    const totalDebit = amount + fee;
    senderAccount.balance -= totalDebit;
    recipientAccount.balance += amount;
    await senderAccount.save();
    await recipientAccount.save();
    const transaction = await Transaction.create({
      transactionId: uuidv4(),
      type: 'INTRA_BANK',
      amount,
      fee,
      narration: narration || 'Intra-bank transfer',
      status: 'SUCCESS',
      senderAccount: senderAccount._id,
      senderCustomer: senderCustomerId,
      recipientAccountNumber,
      recipientBankCode: '999',
      recipientName: recipientAccount.accountName,
      recipientBankName: 'Phoenix Bank'
    });
    return transaction;
  }

  async interBankTransfer(senderAccountNumber, recipientAccountNumber, recipientBankCode, amount, narration, senderCustomerId) {
    const senderAccount = await Account.findOne({ accountNumber: senderAccountNumber });
    if (!senderAccount) {
      throw new AppError('Sender account not found', 404);
    }
    if (senderAccount.customer.toString() !== senderCustomerId.toString()) {
      throw new AppError('You can only transfer from your own account', 403);
    }
    if (senderAccount.status !== 'ACTIVE') {
      throw new AppError('Sender account is not active', 400);
    }
    const fee = 50.00;
    const totalDebit = amount + fee;
    if (senderAccount.balance < totalDebit) {
      throw new AppError('Insufficient balance (including transfer fee)', 400);
    }
    const nameEnquiry = await nibssService.nameEnquiry(recipientAccountNumber, recipientBankCode);
    if (!nameEnquiry.found) {
      throw new AppError('Recipient account not found', 404);
    }
    const externalResult = await nibssService.interBankTransfer({
      senderAccountNumber,
      recipientAccountNumber,
      recipientBankCode,
      amount,
      narration,
      senderName: senderAccount.accountName
    });
    senderAccount.balance -= totalDebit;
    await senderAccount.save();
    const transaction = await Transaction.create({
      transactionId: uuidv4(),
      type: 'INTER_BANK',
      amount,
      fee,
      narration: narration || 'Inter-bank transfer',
      status: externalResult.status || 'SUCCESS',
      senderAccount: senderAccount._id,
      senderCustomer: senderCustomerId,
      recipientAccountNumber,
      recipientBankCode,
      recipientName: nameEnquiry.accountName,
      recipientBankName: nameEnquiry.bankName,
      externalReference: externalResult.reference
    });
    return transaction;
  }

  async getTransactionHistory(customerId, accountId) {
    const account = await Account.findOne({ _id: accountId, customer: customerId });
    if (!account) {
      throw new AppError('Account not found or does not belong to you', 404);
    }
    const transactions = await Transaction.find({
      $or: [
        { senderAccount: accountId },
        { recipientAccountNumber: account.accountNumber }
      ]
    }).sort({ createdAt: -1 });
    return transactions;
  }

  async getBalance(accountNumber, customerId) {
    const account = await Account.findOne({ accountNumber, customer: customerId });
    if (!account) {
      throw new AppError('Account not found or does not belong to you', 404);
    }
    return {
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      balance: account.balance,
      currency: account.currency,
      status: account.status
    };
  }

  async getTransactionStatus(transactionId, customerId) {
    const transaction = await Transaction.findOne({ transactionId }).populate('senderAccount');
    if (!transaction) {
      throw new AppError('Transaction not found', 404);
    }
    if (transaction.senderCustomer.toString() !== customerId.toString()) {
      throw new AppError('You do not have access to this transaction', 403);
    }
    return transaction;
  }
}

module.exports = new TransactionService();
