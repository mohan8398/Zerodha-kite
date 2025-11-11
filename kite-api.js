const KiteService = require('./kite-service');
const TickerService = require('./ticker');

const apiKey = process.env.KITE_API_KEY;

const kite = new KiteService();

async function kiteTrick(tokens = []) {

  const accessToken = await kite.getAccessToken();
  if (!accessToken) {
    throw new Error('No access token found. Please authenticate first.');
  }
  try {
    const ticker = new TickerService(apiKey, accessToken);
    ticker.connect();
    ticker.subscribe(tokens);
  } catch (err) {
    console.warn('Failed to start ticker:', err.message);
  }
  return accessToken;
}

module.exports = {
  kiteTrick,
};
