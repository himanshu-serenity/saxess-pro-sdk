import jwt from "jsonwebtoken";
import crypto from "crypto";

export function buildClientAssertion(
  clientId: string,
  audience: string,
  privateKey: string
): string {
  return jwt.sign(
    {
      iss: clientId,
      sub: clientId,
      aud: audience,
      jti: crypto.randomBytes(16).toString("hex"),
      exp: Math.floor(Date.now() / 1000) + 60
    },
    privateKey,
    { algorithm: "RS256" }
  );
}

export function buildRequestObject(
  clientId: string,
  audience: string,
  email: string,
  authorizationDetails: any,
  privateKey: string
): string {
  return jwt.sign(
    {
      iss: clientId,
      aud: audience,
      client_id: clientId,
      login_hint: email,
      scope: "openid profile email",
      authorization_details: authorizationDetails,
      jti: crypto.randomBytes(16).toString("hex"),
      nbf: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60
    },
    privateKey,
    { algorithm: "RS256" }
  );
}
