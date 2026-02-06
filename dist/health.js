"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkHealth = checkHealth;
async function checkHealth(config) {
    const url = `${config.authServerUrl}/status`;
    const res = await fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    });
    if (!res.ok) {
        throw new Error(`Health check failed with status ${res.status}`);
    }
    return res.json();
}
