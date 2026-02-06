"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildClientAssertion = buildClientAssertion;
exports.buildRequestObject = buildRequestObject;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
function buildClientAssertion(clientId, audience, privateKey) {
    return jsonwebtoken_1.default.sign({
        iss: clientId,
        sub: clientId,
        aud: audience,
        jti: crypto_1.default.randomBytes(16).toString("hex"),
        exp: Math.floor(Date.now() / 1000) + 60
    }, privateKey, { algorithm: "RS256" });
}
function buildRequestObject(clientId, audience, email, authorizationDetails, privateKey) {
    return jsonwebtoken_1.default.sign({
        iss: clientId,
        aud: audience,
        client_id: clientId,
        login_hint: email,
        scope: "openid profile email",
        authorization_details: authorizationDetails,
        jti: crypto_1.default.randomBytes(16).toString("hex"),
        nbf: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 60
    }, privateKey, { algorithm: "RS256" });
}
