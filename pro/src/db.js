const mongoose = require('mongoose');
const config = require('./config');

let isConnected = false;

async function connect() {
  if (isConnected) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(config.mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  isConnected = true;
  return mongoose.connection;
}

module.exports = { connect };
