const catchAsync = require('../utils/catchAsync');
const customerService = require('../services/customerService');
const jwt = require('jsonwebtoken');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

exports.createCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.createCustomer(req.body);
  const token = signToken(customer._id);
  res.status(201).json({
    status: 'success',
    token,
    data: { customer }
  });
});

exports.onboardCustomer = catchAsync(async (req, res) => {
  const { customerId, verificationType, verificationNumber } = req.body;
  const customer = await customerService.onboardCustomer(customerId, verificationType, verificationNumber);
  res.status(200).json({
    status: 'success',
    message: 'Customer verified successfully',
    data: { customer }
  });
});

exports.createAccount = catchAsync(async (req, res) => {
  const { customerId } = req.body;
  const account = await customerService.createAccount(customerId);
  res.status(201).json({
    status: 'success',
    message: 'Account created successfully with ₦15,000.00 prefunded',
    data: { account }
  });
});

exports.getCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { customer }
  });
});
