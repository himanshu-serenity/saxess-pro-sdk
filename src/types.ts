export enum AuthorizationType {
  BIOMETRIC_ASSERTION = "biometric_assertion",
  NFC_BIO_AUTH = "nfc_bio_auth",
  SECURE_LOGIN = "secure_login",
  DEVICE_AUTHENTICATION = "device_authentication",
  CARD_AUTHENTICATION = "card_authentication",
  CARD_SIGNING = "card_signing",
  PAYMENT_INITIATION = "payment_initiation",
  ACCOUNT_INFORMATION = "account_information",
  TRANSFER = "transfer",
  RESOURCE_ACCESS = "resource_access",
  USER_PRESENCE = "user_presence",
  WEBAUTHN_ASSERTION = "webauthn_assertion",
  CRYPTO_WALLET_SIGN = "crypto_wallet_sign",
  IDENTITY_VERIFICATION = "identity_verification",
  DEVICE_AUTH = "device_auth",
  SESSION_START = "session_start",
}

export enum AuthorizationPurpose {
  SECURE_LOGIN = "secure_login",
  TRANSACTION_APPROVAL = "transaction_approval",
  HIGH_RISK_LOGIN = "high_risk_login",
  PASSWORD_RESET = "password_reset",
  DEVICE_BINDING = "device_binding",
  SENSITIVE_OPERATION = "sensitive_operation",
  SESSION_REACTIVATION = "session_reactivation",
  PRIVILEGED_ACCESS = "privileged_access",
  KEY_ATTESTATION = "key_attestation",
  CARD_UNLOCK = "card_unlock",
  WALLET_SIGNING = "wallet_signing",
}

export enum AuthorizationAction {
  AUTHENTICATE = "authenticate",
  SIGN_CHALLENGE = "sign_challenge",
  LOGIN = "login",
  UNLOCK_CARD = "unlock_card",
  VERIFY_BIOMETRIC = "verify_biometric",
  ATTEST_KEY = "attest_key",
}

export enum DeviceBinding {
  NFC_CARD = "nfc-card",
  WEBAUTHN = "webauthn",
  FINGERPRINT = "fingerprint",
  FACE_ID = "faceid",
  DEVICE_TRUSTED = "device-trusted",
  DEVICE_UNTRUSTED = "device-untrusted",
  MOBILE_APP = "mobile-app",
  HARDWARE_KEY = "hardware-key",
  BIO_CARD = "bio-card",
  SECURE_ELEMENT = "secure-element",
  TPM = "tpm",
  PASSKEY = "passkey",
}

export interface SaxessConfig {
  authServerUrl: string;
  clientId: string;
  clientName: string;
  privateKey: string;
}

export interface StartAuthInput {
  email: string;
  authorizationDetails?: {
    deviceBinding?: DeviceBinding; // Which hardware / authenticator must confirm
    type?: AuthorizationType; // Describes what kind of authorization is being requested
    purpose?: AuthorizationPurpose; // Describes the reason for the authorization request
    actions?: AuthorizationAction[]; // What operations are allowed once authorized
  };
}

export interface StartAuthResponse {
  authReqId: string;
  expiresIn: number;
  interval: number;
}

export type PollAuthResult =
  | { status: "PENDING" }
  | { status: "SLOW_DOWN" }
  | { status: "EXPIRED" }
  | {
      status: "AUTHENTICATED";
      tokens: {
        accessToken: string;
        idToken: string;
        refreshToken: string;
      };
    };

export interface VerifiedUser {
  email: string;
  subject: string;
  acr: string;
}
