const KiteTicker = require("kiteconnect").KiteTicker;

class TickerService {
    constructor(apiKey, accessToken) {
        this.ticker = new KiteTicker({
            api_key: apiKey,
            access_token: accessToken,
        });

        this.setupEventHandlers();
    }

    setupEventHandlers() {
        this.ticker.on("connect", () => {
            console.log("WebSocket connected");
        });

        this.ticker.on("disconnect", (error) => {
            console.warn("WebSocket disconnected", { error });
        });

        this.ticker.on("error", (error) => {
            console.error("WebSocket error", { error });
        });

        this.ticker.on("close", (code, reason) => {
            console.log("WebSocket closed", { code, reason });
        });

        this.ticker.on("ticks", (ticks) => {
            console.debug("Received ticks", { count: ticks.length });
            this.processTicks(ticks);
        });

        this.ticker.on("order_update", (order) => {
            console.log("Order update received", { order_id: order.order_id });
        });
    }

    processTicks(ticks) {
        ticks.forEach((tick) => {
            console.log(`${tick.instrument_token}: LTP=${tick.last_price}`);
        });
    }

    subscribe(instrumentTokens) {
        this.ticker.subscribe(instrumentTokens);
        this.ticker.setMode(this.ticker.modeFull, instrumentTokens);
        console.log("Subscribed to instruments", { tokens: instrumentTokens });
    }

    unsubscribe(instrumentTokens) {
        this.ticker.unsubscribe(instrumentTokens);
        console.log("Unsubscribed from instruments", { tokens: instrumentTokens });
    }

    connect() {
        this.ticker.connect();
    }

    disconnect() {
        this.ticker.disconnect();
    }
}

module.exports = TickerService;