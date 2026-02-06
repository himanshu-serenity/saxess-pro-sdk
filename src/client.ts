import { SaxessConfig, StartAuthInput, AuthorizationType, AuthorizationPurpose, AuthorizationAction, DeviceBinding } from "./types";
import { startCibaAuth, pollCibaAuth } from "./ciba";
import { verifyPaseto } from "./paseto";
import { refreshAccessToken } from "./ciba";
import { checkHealth } from "./health";

export class SaxessProAuth {
  private config: SaxessConfig;

  constructor(config: SaxessConfig) {
    this.config = config;
  }

  async healthCheck() {
    return checkHealth(this.config);
  }

  async startAuthentication(input: StartAuthInput) {
    const authorizationDetails = [
      {
        type:
          input.authorizationDetails?.type ??
          AuthorizationType.BIOMETRIC_ASSERTION,

        purpose:
          input.authorizationDetails?.purpose ??
          AuthorizationPurpose.SECURE_LOGIN,

        resource: this.config.clientId,

        actions:
          input.authorizationDetails?.actions ??
          [AuthorizationAction.AUTHENTICATE],

        // RAR wire-format uses snake_case
        device_binding:
          input.authorizationDetails?.deviceBinding ??
          DeviceBinding.NFC_CARD,
      }
    ];

    return startCibaAuth(
      this.config,
      input.email,
      authorizationDetails
    );
  }

  async pollAuthentication(authReqId: string) {
    return pollCibaAuth(this.config, authReqId);
  }

  async verifyIdToken(idToken: string) {
    const payload = await verifyPaseto(
      this.config.authServerUrl,
      this.config.clientName,
      idToken
    );

    return {
      email: payload.email,
      subject: payload.sub,
      acr: payload.acr ?? "urn:mfa:biometric"
    };
  }

async refreshTokens(refreshToken: string) {
    return refreshAccessToken(this.config, refreshToken);
  }
}
