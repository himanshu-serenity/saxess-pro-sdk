"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPaseto = verifyPaseto;
const paseto_1 = require("paseto");
let cachedPublicKey = null;
async function verifyPaseto(authServerUrl, clientName, token) {
    if (!cachedPublicKey) {
        const jwks = await fetch(`${authServerUrl}/auth/jwks.json`)
            .then(r => r.json());
        const key = jwks.keys.find((k) => k.kid === "saxess-key-1");
        if (!key)
            throw new Error("JWKS key not found");
        cachedPublicKey = Buffer.from(key.x, "base64url");
    }
    const payload = await paseto_1.V2.verify(token, cachedPublicKey, {
        issuer: "https://saxess.identity",
        audience: clientName
    });
    if (payload.exp < Date.now() / 1000) {
        throw new Error("Token expired");
    }
    return payload;
}
