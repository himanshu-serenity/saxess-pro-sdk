"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCibaAuth = startCibaAuth;
exports.pollCibaAuth = pollCibaAuth;
exports.refreshAccessToken = refreshAccessToken;
const axios_1 = __importDefault(require("axios"));
const assertions_1 = require("./assertions");
async function startCibaAuth(config, email, authorizationDetails) {
    const clientAssertion = (0, assertions_1.buildClientAssertion)(config.clientId, `${config.authServerUrl}/token`, config.privateKey);
    const requestObject = (0, assertions_1.buildRequestObject)(config.clientId, `${config.authServerUrl}/auth/authorize`, email, authorizationDetails, config.privateKey);
    const resp = await axios_1.default.post(`${config.authServerUrl}/auth/authorize`, {
        client_id: config.clientId,
        request: requestObject,
        client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
        client_assertion: clientAssertion
    }, { headers: { "Content-Type": "application/json" } });
    return {
        authReqId: resp.data.auth_req_id,
        expiresIn: resp.data.expires_in,
        interval: resp.data.interval
    };
}
async function pollCibaAuth(config, authReqId) {
    try {
        const clientAssertion = (0, assertions_1.buildClientAssertion)(config.clientId, `${config.authServerUrl}/token`, config.privateKey);
        const resp = await axios_1.default.post(`${config.authServerUrl}/auth/token`, {
            grant_type: "urn:openid:params:grant-type:ciba",
            auth_code: authReqId,
            client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
            client_assertion: clientAssertion
        }, { headers: { "Content-Type": "application/json" } });
        if (!resp.data.id_token) {
            return { status: "PENDING" };
        }
        return {
            status: "AUTHENTICATED",
            tokens: {
                accessToken: resp.data.access_token,
                idToken: resp.data.id_token,
                refreshToken: resp.data.refresh_token
            }
        };
    }
    catch (err) {
        const error = err.response?.data?.error;
        if (error === "authorization_pending")
            return { status: "PENDING" };
        if (error === "slow_down")
            return { status: "SLOW_DOWN" };
        if (error === "invalid_authorization_code")
            return { status: "EXPIRED" };
        throw err;
    }
}
async function refreshAccessToken(config, refreshToken) {
    const clientAssertion = (0, assertions_1.buildClientAssertion)(config.clientId, `${config.authServerUrl}/token`, config.privateKey);
    const resp = await axios_1.default.post(`${config.authServerUrl}/auth/token`, // Note: Some servers use /auth/token, check your doc
    {
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
        client_assertion: clientAssertion
    }, { headers: { "Content-Type": "application/json" } });
    return {
        accessToken: resp.data.access_token,
        refreshToken: resp.data.refresh_token, // Rotation: server may send a new one
        expiresIn: resp.data.expires_in
    };
}
