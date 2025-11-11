require('dotenv').config();
const express = require('express');
const fs = require('fs');
const https = require('https');
const csv = require('csv-parser');
const path = require('path');
const kite= require('./kite-api');

const app = express();
app.use(express.json());

const INSTRUMENTS_URL = "https://api.kite.trade/instruments";
const FILE_PATH = path.join(__dirname, 'instruments.csv');
 
require("./test-totp.js")
require("./index.js")
async function downloadInstruments() {
    return new Promise((resolve, reject) => {
        if (fs.existsSync(FILE_PATH)) {
            return resolve(false); 
        }

        const file = fs.createWriteStream(FILE_PATH);
        https.get(INSTRUMENTS_URL, (res) => {
            res.pipe(file);
            file.on("finish", () => {
                file.close();
                resolve(true);
            });
        }).on("error", reject);
    });
}

async function loadInstruments() {
    return new Promise((resolve, reject) => {
        const instruments = [];
        if (!fs.existsSync(FILE_PATH)) return resolve(instruments);
        fs.createReadStream(FILE_PATH)
            .pipe(csv())
            .on("data", (row) => instruments.push(row))
            .on("end", () => resolve(instruments))
            .on("error", reject);
    });
}

function searchInstruments(instruments, query) {
    if (!query) return [];
    query = query.toUpperCase();
    return instruments.filter((inst) => {
        const sym = inst.tradingsymbol || '';
        const name = inst.name || '';
        return sym.toUpperCase().includes(query) || name.toUpperCase().includes(query);
    });
}


app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/instruments/download', async (req, res) => {
    try {
        const downloaded = await downloadInstruments();
        res.json({ success: true, downloaded });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/instruments/search', async (req, res) => {
    try {
        const q = req.query.q || '';
        const instruments = await loadInstruments();
        const results = searchInstruments(instruments, q);
        res.json({ success: true, count: results.length, data: results });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/instruments/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const instruments = await loadInstruments();
        const byToken = instruments.find(i => i.instrument_token === id || i.instrument_token === String(id));
        if (byToken) return res.json({ success: true, data: byToken });
        const bySymbol = instruments.find(i => (i.tradingsymbol || '').toUpperCase() === id.toUpperCase());
        if (bySymbol) return res.json({ success: true, data: bySymbol });
        res.status(404).json({ success: false, error: 'Instrument not found' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/kite/websocket-ticks', async (req, res) => {
    try {
        const { tokens } = req.body;
        if (!tokens) return res.status(400).json({ success: false, error: 'instruments token is required' });
        const data = await kite.kiteTrick(tokens);
        res.json({ success: true, data});
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});



