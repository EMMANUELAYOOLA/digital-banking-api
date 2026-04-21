const catchAsync = require('../utils/catchAsync');
const transactionService = require('../services/transactionService');

exports.nameEnquiry = catchAsync(async (req, res) => {
  const { accountNumber, bankCode } = req.body;
  const result = await transactionService.nameEnquiry(accountNumber, bankCode);
  res.status(200).json({
    status: 'success',
    data: result
  });
});

exports.intraBankTransfer = catchAsync(async (req, res) => {
  const { senderAccountNumber, recipientAccountNumber, amount, narration } = req.body;
  const transaction = await transactionService.intraBankTransfer(
    senderAccountNumber,
    recipientAccountNumber,
    amount,
    narration,
    req.customer._id
  );
  res.status(200).json({
    status: 'success',
    message: 'Transfer successful',
    data: { transaction }
  });
});

exports.interBankTransfer = catchAsync(async (req, res) => {
  const { senderAccountNumber, recipientAccountNumber, recipientBankCode, amount, narration } = req.body;
  const transaction = await transactionService.interBankTransfer(
    senderAccountNumber,
    recipientAccountNumber,
    recipientBankCode,
    amount,
    narration,
    req.customer._id
  );
  res.status(200).json({
    status: 'success',
    message: 'Inter-bank transfer initiated',
    data: { transaction }
  });
});

exports.getTransactionHistory = catchAsync(async (req, res) => {
  const transactions = await transactionService.getTransactionHistory(
    req.customer._id,
    req.params.accountId
  );
  res.status(200).json({
    status: 'success',
    results: transactions.length,
    data: { transactions }
  });
});

exports.getBalance = catchAsync(async (req, res) => {
  const balance = await transactionService.getBalance(
    req.params.accountNumber,
    req.customer._id
  );
  res.status(200).json({
    status: 'success',
    data: { balance }
  });
});

exports.getTransactionStatus = catchAsync(async (req, res) => {
  const transaction = await transactionService.getTransactionStatus(
    req.params.transactionId,
    req.customer._id
  );
  res.status(200).json({
    status: 'success',
    data: { transaction }
  });
});
