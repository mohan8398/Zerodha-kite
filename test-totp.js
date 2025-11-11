const speakeasy = require('speakeasy');
require('dotenv').config();

setInterval(() => {
  const totp = speakeasy.totp({
    secret: process.env.YOUR_TOTP_2FA_SECRET.replace(/\s+/g, '').toUpperCase(),
    encoding: 'base32',
    digits: 6
  });
  
  const timeLeft = 30 - (Math.floor(Date.now() / 1000) % 30);
  console.log(`TOTP: ${totp} (${timeLeft}s remaining) - Check your app!`);
}, 1000);