const app = require('./app');
const db = require('./db');
const config = require('./config');

async function start() {
  try {
    await db.connect();
    app.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = { start };
