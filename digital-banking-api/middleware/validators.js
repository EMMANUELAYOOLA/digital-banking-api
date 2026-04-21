const { body, param } = require('express-validator');

const customerValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Invalid email'),
  body('phone').trim().notEmpty().withMessage('Phone is required')
];

const onboardingValidation = [
  body('customerId').trim().notEmpty().withMessage('Customer ID is required').isMongoId().withMessage('Invalid customer ID'),
  body('verificationType').trim().notEmpty().withMessage('Verification type is required').isIn(['BVN', 'NIN']).withMessage('Must be BVN or NIN'),
  body('verificationNumber').trim().notEmpty().withMessage('Verification number is required')
];

const transferValidation = [
  body('senderAccountNumber').trim().notEmpty().withMessage('Sender account number is required'),
  body('recipientAccountNumber').trim().notEmpty().withMessage('Recipient account number is required'),
  body('amount').isFloat({ min: 100 }).withMessage('Amount must be at least 100'),
  body('narration').optional().trim()
];

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid ID format')
];

module.exports = {
  customerValidation,
  onboardingValidation,
  transferValidation,
  idParamValidation
};
