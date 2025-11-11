// const fs = require("fs");
// const path = require("path");
// const { KiteConnect } = require("kiteconnect");

// const tokenFile = path.join(__dirname, "token.json");

// class KiteService {
//   constructor(api_key, api_secret) {
//     this.api_key = api_key;
//     this.api_secret = api_secret;
//     this.kc = new KiteConnect({ api_key });
//   }

//   loadToken() {
//     if (fs.existsSync(tokenFile)) {
//       return JSON.parse(fs.readFileSync(tokenFile, "utf8"));
//     }
//     return null;
//   }

//   saveToken(session) {
//     fs.writeFileSync(tokenFile, JSON.stringify(session, null, 2));
//   }

//   async generateNewSession(request_token) {
//     const session = await this.kc.generateSession(request_token, this.api_secret);
//     console.log("New session generated:", session);
//     this.kc.setAccessToken(session.access_token);
//     this.saveToken(session);
//     console.log("New session generated and saved.");
//     return session;
//   }

//   async verifyToken() {
//     try {
//       await this.kc.getProfile();
//       return true;
//     } catch {
//       return false;
//     }
//   }

//   async refreshAccessToken(refresh_token) {
//     try {
//       const newSession = await this.kc.renewAccessToken(refresh_token);
//       newSession.refresh_token = refresh_token;
//       this.saveToken(newSession);
//       this.kc.setAccessToken(newSession.access_token);
//       console.log("new access token generated and saved.");
//       return newSession.access_token;
//     } catch (err) {
//       throw err;
//     }
//   }

//   async initSession(request_token = null) {
//     const stored = this.loadToken();

//     if (stored && stored.access_token) {
//       this.kc.setAccessToken(stored.access_token);
//       const valid = await this.verifyToken();
//       console.log("Stored token valid:", valid);
//       if (valid) {
//         return stored.access_token;
//       } else if (stored.refresh_token) {
//         return await this.refreshAccessToken(stored.refresh_token);
//       }
//     }

//     if (!request_token) {
//         const login_url = this.kc.getLoginURL();
//         console.log("Login ==> ", login_url);
//         throw new Error("Request token required for first-time login.");
//     }

//     const session = await this.generateNewSession(request_token);
//     return session.access_token;
//   }

//   async loginURL() {
//     return this.kc.getLoginURL();
//   }
// }

// module.exports = KiteService;


const fs = require("fs");
const path = require("path");
const { KiteConnect } = require("kiteconnect");

class KiteService {
  constructor() {
    this.api_key = process.env.KITE_API_KEY;
    this.api_secret = process.env.KITE_API_SECRET;
    this.kc = new KiteConnect({ api_key: this.api_key });
    this.tokenFile = path.join(__dirname, "token.json");
  }

  loadToken() {
    if (fs.existsSync(this.tokenFile)) {
      return JSON.parse(fs.readFileSync(this.tokenFile, "utf8"));
    }
    return null;
  }

  saveToken(session) {
    fs.writeFileSync(this.tokenFile, JSON.stringify(session, null, 2));
    console.log("Tokens saved.");
  }

  async generateSession(request_token) {
    const session = await this.kc.generateSession(request_token, this.api_secret);
    this.kc.setAccessToken(session.access_token);
    this.saveToken(session);
    console.log("New session generated and saved.");
    return session.access_token;
  }

  async initSession(request_token = null) {
    const stored = this.loadToken();
    if (stored) {
      this.kc.setAccessToken(stored.access_token);
      console.log(" Using stored access token:", stored.access_token);
      return stored.access_token;
    }
    if (!request_token) {
      throw new Error("Request token required for first-time login.");
    }
    return await this.generateSession(request_token);
  }

  async loginURL() {
    return this.kc.getLoginURL();
  }

  async getAccessToken() {
    return this.loadToken()?.access_token || null;
  }
}

module.exports = KiteService;

