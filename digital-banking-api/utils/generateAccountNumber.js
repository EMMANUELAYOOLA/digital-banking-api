const generateAccountNumber = () => {
  const prefix = '9';
  const random = Math.floor(Math.random() * 900000000) + 100000000;
  return prefix + random.toString();
};

module.exports = generateAccountNumber;
