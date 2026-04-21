# Digital Banking System API

A backend system for a digital bank integrating with NibssByPhoenix APIs for customer onboarding, account management, and core banking operations.

## Features

- Customer Onboarding with BVN/NIN verification
- Account Creation (max 1 account per customer, prefunded with N15,000)
- Name Enquiry (intra-bank and inter-bank)
- Funds Transfer (intra-bank and inter-bank)
- Account Balance Check
- Transaction Status Check
- Transaction History with Data Privacy
- JWT Authentication
- Input Validation
- Error Handling

## Tech Stack

- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs
- express-validator
- Helmet, CORS, Rate Limiting
- Axios (for NibssByPhoenix API integration)

## Setup

1. Clone repository
2. Run `npm install`
3. Copy `.env.example` to `.env` and fill in your credentials
4. Run `npm run dev`

## Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/digital_banking
JWT_SECRET=your_jwt_secret
NIBSS_BASE_URL=https://nibssbyphoenix.onrender.com/api
NIBSS_CLIENT_ID=your_client_id
NIBSS_CLIENT_SECRET=your_client_secret
```

## API Endpoints

### Customer
- POST `/api/customers/register` - Register customer
- POST `/api/customers/onboard` - Verify BVN/NIN
- POST `/api/customers/account` - Create account (requires auth)
- GET `/api/customers/:id` - Get customer details

### Transactions
- POST `/api/transactions/name-enquiry` - Verify recipient
- POST `/api/transactions/intra-bank` - Intra-bank transfer (requires auth)
- POST `/api/transactions/inter-bank` - Inter-bank transfer (requires auth)
- GET `/api/transactions/history/:accountId` - Transaction history (requires auth)
- GET `/api/transactions/balance/:accountNumber` - Check balance (requires auth)
- GET `/api/transactions/status/:transactionId` - Transaction status (requires auth)

## Data Privacy

- Customers can only view their own transaction history
- Customers can only transfer from their own accounts
- All transactions are isolated by customer ID

## NibssByPhoenix Integration

To get API credentials:
1. Call the onboarding endpoint with your email and bank name
2. Receive credentials via email
3. Add credentials to `.env` file
