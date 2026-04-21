const Customer = require('../models/Customer');
const Account = require('../models/Account');
const generateAccountNumber = require('../utils/generateAccountNumber');
const AppError = require('../utils/AppError');
const nibssService = require('./nibssService');

class CustomerService {
  async createCustomer(data) {
    const customer = await Customer.create(data);
    return customer;
  }

  async onboardCustomer(customerId, verificationType, verificationNumber) {
    const customer = await Customer.findById(customerId);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    if (customer.isVerified) {
      throw new AppError('Customer is already verified', 400);
    }
    let verificationResult;
    if (verificationType === 'BVN') {
      verificationResult = await nibssService.verifyBVN(verificationNumber);
      customer.bvn = verificationNumber;
    } else if (verificationType === 'NIN') {
      verificationResult = await nibssService.verifyNIN(verificationNumber);
      customer.nin = verificationNumber;
    }
    if (!verificationResult.verified) {
      throw new AppError('Verification failed. Invalid BVN/NIN.', 400);
    }
    customer.isVerified = true;
    customer.verificationMethod = verificationType;
    customer.verificationData = verificationResult.data;
    await customer.save();
    return customer;
  }

  async createAccount(customerId) {
    const customer = await Customer.findById(customerId);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    if (!customer.isVerified) {
      throw new AppError('Customer must be verified before creating an account', 400);
    }
    const existingAccount = await Account.findOne({ customer: customerId });
    if (existingAccount) {
      throw new AppError('Customer already has an account. Maximum of one account allowed.', 400);
    }
    const accountNumber = generateAccountNumber();
    const account = await Account.create({
      customer: customerId,
      accountNumber,
      accountName: `${customer.firstName} ${customer.lastName}`,
      balance: 15000.00
    });
    return account;
  }

  async getCustomerById(id) {
    const customer = await Customer.findById(id);
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }
    const account = await Account.findOne({ customer: id });
    return {
      ...customer.toObject(),
      account: account || null
    };
  }
}

module.exports = new CustomerService();
