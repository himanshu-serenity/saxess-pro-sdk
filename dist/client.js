"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaxessProAuth = void 0;
const types_1 = require("./types");
const ciba_1 = require("./ciba");
const paseto_1 = require("./paseto");
const ciba_2 = require("./ciba");
const health_1 = require("./health");
class SaxessProAuth {
    constructor(config) {
        this.config = config;
    }
    async healthCheck() {
        return (0, health_1.checkHealth)(this.config);
    }
    async startAuthentication(input) {
        const authorizationDetails = [
            {
                type: input.authorizationDetails?.type ??
                    types_1.AuthorizationType.BIOMETRIC_ASSERTION,
                purpose: input.authorizationDetails?.purpose ??
                    types_1.AuthorizationPurpose.SECURE_LOGIN,
                resource: this.config.clientId,
                actions: input.authorizationDetails?.actions ??
                    [types_1.AuthorizationAction.AUTHENTICATE],
                // RAR wire-format uses snake_case
                device_binding: input.authorizationDetails?.deviceBinding ??
                    types_1.DeviceBinding.NFC_CARD,
            }
        ];
        return (0, ciba_1.startCibaAuth)(this.config, input.email, authorizationDetails);
    }
    async pollAuthentication(authReqId) {
        return (0, ciba_1.pollCibaAuth)(this.config, authReqId);
    }
    async verifyIdToken(idToken) {
        const payload = await (0, paseto_1.verifyPaseto)(this.config.authServerUrl, this.config.clientName, idToken);
        return {
            email: payload.email,
            subject: payload.sub,
            acr: payload.acr ?? "urn:mfa:biometric"
        };
    }
    async refreshTokens(refreshToken) {
        return (0, ciba_2.refreshAccessToken)(this.config, refreshToken);
    }
}
exports.SaxessProAuth = SaxessProAuth;
