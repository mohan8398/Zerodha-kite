const KiteService = require("./kite-service");
// const chrome = require("selenium-webdriver/chrome");
const cron = require("node-cron");
const { Builder, By, until } = require('selenium-webdriver');
const  speakeasy = require("speakeasy");
const fs = require('fs');

const kite = new KiteService();

async function initKite(request_token = null) {
  try {
    const access_token = await kite.initSession(request_token);
    console.log("access Token ==>", access_token);

  } catch (err) {
    console.error(err.message);
  }
}

//   async function login() {
//     // const options = new chrome.Options();
//     // options.addArguments(
//     //   "--headless", 
//     //   "--no-sandbox",
//     //   "--disable-dev-shm-usage",
//     //   "--disable-gpu",
//     //   "--window-size=1920,1080"
//     // );
    
//     // const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
//     const driver = await new Builder().forBrowser('chrome').build();
//     try {
//       const loginURL = await kite.loginURL();
//       await driver.get(loginURL);
      
//       await driver.findElement(By.id('userid')).sendKeys(process.env.YOUR_ZERODHA_USERID);
//       await driver.findElement(By.id('password')).sendKeys(process.env.YOUR_ZERODHA_PASSWORD);
//       await driver.findElement(By.css('button[type="submit"]')).click();
      
//       // await driver.wait(until.elementLocated(By.id('totp')), 30000);
//       // const totp = generateTOTP(process.env.YOUR_TOTP_2FA_SECRET);
//       // await driver.findElement(By.id('totp')).sendKeys(totp);
//       await driver.wait(
//         until.elementLocated(By.css('input[label="External TOTP"], input[id="userid"][type="number"]')),
//         60000
//       );
//       await new Promise(r => setTimeout(r, 2000));
//       const totp = speakeasy.totp({
//         secret: process.env.YOUR_TOTP_2FA_SECRET,
//         encoding: "base32",
//         digits: 6,
//         window: 2
//       });
//       console.log("System time:", new Date().toISOString());
//       console.log("Generated TOTP:", totp);


//       await new Promise(r => setTimeout(r, 500));

//       // const totpInput = await driver.findElement(By.css('input[label="External TOTP"], input[id="userid"][type="number"]'));
//       // await totpInput.sendKeys(totp);
//       const totpInput = await driver.findElement(
//         By.css('input[label="External TOTP"], input[id="userid"][type="number"]')
//       );
      
//       await driver.wait(until.elementIsVisible(totpInput), 5000);
//       await driver.wait(until.elementIsEnabled(totpInput), 5000);
      
//       // Clear and enter TOTP
//       await totpInput.clear();
//       await new Promise(r => setTimeout(r, 300));
//       await totpInput.sendKeys(totp);
      
//       // Verify the value was entered
//       const enteredValue = await totpInput.getAttribute('value');
//       console.log("Entered value:", enteredValue);
      
//       if (enteredValue !== totp) {
//         console.error("Value mismatch! Retrying...");
//         await totpInput.clear();
//         await totpInput.sendKeys(totp);
//       }

//       await driver.findElement(By.css('button[type="submit"]')).click();
//       await driver.wait(until.urlContains('request_token'), 30000);
//       const url = await driver.getCurrentUrl();
//       const requestToken = new URL(url).searchParams.get('request_token');
//       console.log('Request Token:', requestToken);
//       if (!requestToken) {
//         throw new Error("Failed to retrieve request token");
//       }
//     await initKite(requestToken);
//     console.log('login successful');
//   } finally {
//     await driver.quit();
//   }
// }

async function login() {
  // const options = new chrome.Options();
  // options.addArguments(
  //   "--headless",
  //   "--no-sandbox",
  //   "--disable-dev-shm-usage",
  //   "--disable-gpu",
  //   "--window-size=1920,1080"
  // );

  // const driver = await new Builder()
  //   .forBrowser('chrome')
  //   .setChromeOptions(options)
  //   .build();
  const driver = await new Builder().forBrowser('chrome').build()
  try {
    // Open Zerodha login page
    const loginURL = await kite.loginURL();
    await driver.get(loginURL);

    //Enter username & password
    await driver.findElement(By.id('userid')).sendKeys(process.env.YOUR_ZERODHA_USERID);
    await driver.findElement(By.id('password')).sendKeys(process.env.YOUR_ZERODHA_PASSWORD);
    await driver.findElement(By.css('button[type="submit"]')).click();

    // Wait for TOTP input field
    const totpInput = await driver.wait(
      until.elementLocated(By.css('input[type="number"][label="External TOTP"]')),
      30000
    );

    const totp = speakeasy.totp({
      secret: process.env.YOUR_TOTP_2FA_SECRET,
      encoding: 'base32',
      digits: 6
    });

    console.log("Generated TOTP:", totp);

    await new Promise(r => setTimeout(r, 500));

    // 6Enter TOTP and submit
    await totpInput.sendKeys(totp);
    await driver.findElement(By.css('button[type="submit"]')).click();

    // Wait for request_token in URL
    await driver.wait(until.urlContains('request_token'), 30000);
    const url = await driver.getCurrentUrl();
    const requestToken = new URL(url).searchParams.get('request_token');

    if (!requestToken) throw new Error('Failed to retrieve request token');

    console.log('Request Token:', requestToken);

    await initKite(requestToken);
    console.log('Login successful');

  } catch (err) {
    console.error(err.message);
  } finally {
    await driver.quit();
  }
}

login();

cron.schedule("59 5 * * *", async () => {
  console.log(" automation login cron job running at 5:59 AM");
  await login();
});


// const fs = require("fs");
// const https = require("https");
// const readline = require("readline");
// const csv = require("csv-parser");

// const INSTRUMENTS_URL = "https://api.kite.trade/instruments";
// const FILE_PATH = "instruments.csv";

// async function downloadInstruments() {
//   return new Promise((resolve, reject) => {
//     if (fs.existsSync(FILE_PATH)) {
//       console.log(" instruments.csv already exists");
//       return resolve();
//     }

//     console.log("Downloading latest instruments list from Zerodha");
//     const file = fs.createWriteStream(FILE_PATH);
//     https.get(INSTRUMENTS_URL, (res) => {
//       res.pipe(file);
//       file.on("finish", () => {
//         file.close();
//         console.log("Download complete!");
//         resolve();
//       });
//     }).on("error", reject);
//   });
// }

// async function loadInstruments() {
//   return new Promise((resolve, reject) => {
//     const instruments = [];
//     fs.createReadStream(FILE_PATH)
//       .pipe(csv())
//       .on("data", (row) => instruments.push(row))
//       .on("end", () => resolve(instruments))
//       .on("error", reject);
//   });
// }

// function searchInstruments(instruments, query) {
//   query = query.toUpperCase();
//   return instruments.filter(
//     (inst) =>
//       inst.tradingsymbol?.toUpperCase().includes(query) 
//     // ||inst.name?.toUpperCase().includes(query)
//   );
// }

// async function main() {
//   await downloadInstruments();
//   const instruments = await loadInstruments();
//   console.log(`Loaded ${instruments.length} instruments`);

//   const rl = readline.createInterface({
//     input: process.stdin,
//     output: process.stdout,
//   });

//   const ask = () => {
//     rl.question("\n Enter symbol or company name (or 'exit'): ", (query) => {
//       if (query.toLowerCase() === "exit") {
//         rl.close();
//         process.exit(0);
//       }

//       const results = searchInstruments(instruments, query);
//       if (results.length === 0) {
//         console.log("No results found.");
//       } else {
//         console.table(
//           results.map((r) => ({
//             token: r.instrument_token,
//             symbol: r.tradingsymbol,
//             name: r.name,
//             exchange: r.exchange,
//             type: r.instrument_type,
//           }))
//         );
//         // if (results.length > 10)
//         //   console.log(`...and ${results.length - 10} more results`);
//         }

//       ask();
//     });
//   };

//   ask();
// }

// main()
