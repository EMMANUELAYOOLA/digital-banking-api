const jwt = require('jsonwebtoken');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const Customer = require('../models/Customer');

const protect = catchAsync(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const currentCustomer = await Customer.findById(decoded.id);
  if (!currentCustomer) {
    return next(new AppError('The customer belonging to this token no longer exists.', 401));
  }
  req.customer = currentCustomer;
  next();
});

module.exports = { protect };
