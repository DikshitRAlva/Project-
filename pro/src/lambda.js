const serverlessExpress = require('@vendia/serverless-express');
const app = require('./app');
const db = require('./db');

let server;

async function handler(event, context) {
  context.callbackWaitsForEmptyEventLoop = false;
  await db.connect();

  if (!server) {
    server = serverlessExpress({ app });
  }

  return server(event, context);
}

module.exports = { handler };
