const axios = require('axios');
const crypto = require('crypto');

class NibssService {
  constructor() {
    this.baseURL = process.env.NIBSS_BASE_URL;
    this.clientId = process.env.NIBSS_CLIENT_ID;
    this.clientSecret = process.env.NIBSS_CLIENT_SECRET;
    this.token = null;
  }

  async authenticate() {
    try {
      const response = await axios.post(`${this.baseURL}/auth/token`, {
        clientId: this.clientId,
        clientSecret: this.clientSecret
      });
      this.token = response.data.token;
      return this.token;
    } catch (error) {
      throw new Error(`NIBSS Authentication failed: ${error.message}`);
    }
  }

  async verifyBVN(bvn) {
    try {
      if (!this.token) await this.authenticate();
      const response = await axios.post(
        `${this.baseURL}/verification/bvn`,
        { bvn },
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      return {
        verified: response.data.verified,
        data: response.data.data
      };
    } catch (error) {
      throw new Error(`BVN verification failed: ${error.message}`);
    }
  }

  async verifyNIN(nin) {
    try {
      if (!this.token) await this.authenticate();
      const response = await axios.post(
        `${this.baseURL}/verification/nin`,
        { nin },
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      return {
        verified: response.data.verified,
        data: response.data.data
      };
    } catch (error) {
      throw new Error(`NIN verification failed: ${error.message}`);
    }
  }

  async nameEnquiry(accountNumber, bankCode) {
    try {
      if (!this.token) await this.authenticate();
      const response = await axios.post(
        `${this.baseURL}/transfer/name-enquiry`,
        { accountNumber, bankCode },
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Name enquiry failed: ${error.message}`);
    }
  }

  async interBankTransfer(data) {
    try {
      if (!this.token) await this.authenticate();
      const response = await axios.post(
        `${this.baseURL}/transfer/inter-bank`,
        data,
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Inter-bank transfer failed: ${error.message}`);
    }
  }
}

module.exports = new NibssService();
