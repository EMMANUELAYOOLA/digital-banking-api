const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const validate = require('../middleware/validate');
const { customerValidation, onboardingValidation, idParamValidation } = require('../middleware/validators');
const { protect } = require('../middleware/auth');

router.post('/register', validate(customerValidation), customerController.createCustomer);
router.post('/onboard', validate(onboardingValidation), customerController.onboardCustomer);
router.post('/account', protect, customerController.createAccount);
router.get('/:id', validate(idParamValidation), customerController.getCustomer);

module.exports = router;
