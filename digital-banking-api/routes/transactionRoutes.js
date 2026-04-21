const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const validate = require('../middleware/validate');
const { transferValidation } = require('../middleware/validators');
const { protect } = require('../middleware/auth');

router.post('/name-enquiry', transactionController.nameEnquiry);
router.post('/intra-bank', protect, validate(transferValidation), transactionController.intraBankTransfer);
router.post('/inter-bank', protect, validate(transferValidation), transactionController.interBankTransfer);
router.get('/history/:accountId', protect, transactionController.getTransactionHistory);
router.get('/balance/:accountNumber', protect, transactionController.getBalance);
router.get('/status/:transactionId', protect, transactionController.getTransactionStatus);

module.exports = router;
